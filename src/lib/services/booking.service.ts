import "server-only";
import type { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import type { Actor } from "@/lib/auth/current-user";
import { toBookingView } from "@/lib/services/mappers";
import { deliverAll, opsAddress } from "@/lib/email/mailer";
import { formatNpr, formatNpt } from "@/lib/format";
import type { z } from "zod";
import type { bookingActionSchema, bookingSchema, reviewSchema } from "@/lib/validators";

const bookingInclude = {
  service: true,
  review: true,
  client: { select: { id: true, name: true, email: true, phone: true } },
  professional: {
    include: { user: { select: { id: true, name: true, email: true, phone: true } } },
  },
} as const;

function parseNpt(value: string) {
  const date = new Date(`${value}:00+05:45`);
  if (Number.isNaN(date.getTime())) {
    throw new AppError("Choose a valid date and time.");
  }
  if (date.getTime() < Date.now() + 60 * 60 * 1000) {
    throw new AppError("Choose a time at least one hour from now.");
  }
  return date;
}

async function nextReference() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = `KW-${Math.floor(100000 + Math.random() * 900000)}`;
    const existing = await prisma.booking.findUnique({ where: { reference }, select: { id: true } });
    if (!existing) return reference;
  }
  throw new AppError("We could not create a booking reference. Please try again.", 500);
}

export async function createBooking(actor: Actor, input: z.infer<typeof bookingSchema>) {
  if (actor.role !== "CLIENT") {
    throw new AppError("Bookings are placed from a client account.", 403);
  }

  const professional = await prisma.professional.findUnique({
    where: { id: input.professionalId },
    include: {
      user: { select: { id: true, name: true, email: true } },
      services: { where: { active: true } },
    },
  });
  if (!professional || professional.status !== "APPROVED") {
    throw new AppError("That professional is not available for booking.", 404);
  }
  if (professional.userId === actor.id) {
    throw new AppError("You cannot book your own profile.", 400);
  }

  const service = input.serviceId
    ? professional.services.find((item) => item.id === input.serviceId)
    : null;
  if (input.serviceId && !service) {
    throw new AppError("Choose one of the listed services.", 400);
  }

  const scheduledAt = parseNpt(input.scheduledAt);
  const reference = await nextReference();
  const booking = await prisma.booking.create({
    data: {
      reference,
      clientId: actor.id,
      professionalId: professional.id,
      serviceId: service?.id,
      scheduledAt,
      message: input.message,
    },
    include: bookingInclude,
  });

  const when = formatNpt(booking.scheduledAt.toISOString());
  const serviceName = service?.name ?? "General consultation";
  const fee = service ? formatNpr(service.price) : "Fee to be confirmed";

  await deliverAll([
    {
      to: opsAddress(),
      type: "booking.created",
      userId: actor.id,
      subject: `New booking ${reference}`,
      text: [
        `${actor.name} requested ${serviceName} with ${professional.user.name}.`,
        `When: ${when} NPT`,
        `Fee shown: ${fee}`,
        `Client email: ${actor.email}`,
        `Client phone: ${actor.phone ?? "Not provided"}`,
        `Professional email: ${professional.user.email}`,
        "",
        `Message:\n${input.message}`,
      ].join("\n"),
    },
    {
      to: actor.email,
      type: "booking.client-confirmation",
      userId: actor.id,
      subject: `Booking request ${reference} sent`,
      text: `Hello ${actor.name},\n\nYour request for ${serviceName} with ${professional.user.name} on ${when} NPT was sent. The reference is ${reference}. You will see it under Bookings until they reply.\n`,
    },
    {
      to: professional.user.email,
      type: "booking.professional-alert",
      userId: professional.userId,
      subject: `New booking request ${reference}`,
      text: `Hello ${professional.user.name},\n\n${actor.name} requested ${serviceName} on ${when} NPT.\n\nMessage:\n${input.message}\n\nReference: ${reference}\nAccept or decline it from your bookings page.\n`,
    },
  ]);

  return toBookingView(booking, actor.id, actor.role);
}

export async function listBookingsForActor(actor: Actor) {
  const where =
    actor.role === "ADMIN"
      ? {}
      : actor.role === "PROFESSIONAL"
        ? { professional: { userId: actor.id } }
        : { clientId: actor.id };

  const records = await prisma.booking.findMany({
    where,
    include: bookingInclude,
    orderBy: { scheduledAt: "desc" },
    take: 100,
  });
  return records.map((record) => toBookingView(record, actor.id, actor.role));
}

const actionStatus: Record<z.infer<typeof bookingActionSchema>["action"], BookingStatus> = {
  accept: "ACCEPTED",
  decline: "DECLINED",
  cancel: "CANCELLED",
  complete: "COMPLETED",
};

export async function updateBooking(
  actor: Actor,
  bookingId: string,
  input: z.infer<typeof bookingActionSchema>,
) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: bookingInclude,
  });
  if (!booking) throw new AppError("That booking was not found.", 404);

  const view = toBookingView(booking, actor.id, actor.role);
  if (!view.actions.includes(input.action)) {
    throw new AppError("That update is not available for this booking.", 403);
  }
  if ((input.action === "decline" || input.action === "cancel") && !input.note) {
    throw new AppError("Add a short note so the other person knows why.", 400, {
      note: "Add a short note.",
    });
  }

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: {
      status: actionStatus[input.action],
      statusNote: input.note || booking.statusNote,
    },
    include: bookingInclude,
  });

  const labels = {
    accept: "accepted",
    decline: "declined",
    cancel: "cancelled",
    complete: "marked complete",
  };
  const when = formatNpt(updated.scheduledAt.toISOString());
  await deliverAll([
    {
      to: opsAddress(),
      type: `booking.${input.action}`,
      subject: `Booking ${updated.reference} ${labels[input.action]}`,
      text: [
        `${actor.name} ${labels[input.action]} booking ${updated.reference}.`,
        `Client: ${updated.client.name} (${updated.client.email})`,
        `Professional: ${updated.professional.user.name} (${updated.professional.user.email})`,
        `When: ${when} NPT`,
        input.note ? `Note: ${input.note}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    },
    {
      to: updated.client.email,
      userId: updated.clientId,
      type: `booking.${input.action}.client`,
      subject: `Booking ${updated.reference} was ${labels[input.action]}`,
      text: `Hello ${updated.client.name},\n\nBooking ${updated.reference} with ${updated.professional.user.name} on ${when} NPT was ${labels[input.action]}.${input.note ? `\n\nNote: ${input.note}` : ""}\n`,
    },
    {
      to: updated.professional.user.email,
      userId: updated.professional.userId,
      type: `booking.${input.action}.professional`,
      subject: `Booking ${updated.reference} was ${labels[input.action]}`,
      text: `Hello ${updated.professional.user.name},\n\nBooking ${updated.reference} with ${updated.client.name} on ${when} NPT was ${labels[input.action]}.${input.note ? `\n\nNote: ${input.note}` : ""}\n`,
    },
  ]);

  return toBookingView(updated, actor.id, actor.role);
}

export async function addReview(actor: Actor, input: z.infer<typeof reviewSchema>) {
  if (actor.role !== "CLIENT") throw new AppError("Only the client can review a completed booking.", 403);

  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { review: true, professional: true },
  });
  if (!booking || booking.clientId !== actor.id) throw new AppError("That booking was not found.", 404);
  if (booking.status !== "COMPLETED") throw new AppError("You can review a booking after it is completed.");
  if (booking.review) throw new AppError("A review is already saved for this booking.");

  await prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        bookingId: booking.id,
        clientId: actor.id,
        professionalId: booking.professionalId,
        rating: input.rating,
        comment: input.comment,
      },
    });
    const aggregate = await tx.review.aggregate({
      where: { professionalId: booking.professionalId },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await tx.professional.update({
      where: { id: booking.professionalId },
      data: {
        ratingAverage: aggregate._avg.rating ?? 0,
        reviewCount: aggregate._count.rating,
      },
    });
  });

  await deliverAll([
    {
      to: opsAddress(),
      type: "review.created",
      userId: actor.id,
      subject: `New review for booking ${booking.reference}`,
      text: `${actor.name} left ${input.rating}/5 for booking ${booking.reference}.\n\n${input.comment}\n`,
    },
  ]);

  return { ok: true };
}
