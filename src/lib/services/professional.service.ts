import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { optionalFee, type profileSchema, type serviceSchema } from "@/lib/validators";
import type { z } from "zod";
import type { Actor } from "@/lib/auth/current-user";
import { practiceInclude, toPractice } from "@/lib/services/mappers";
import { deliverAll, opsAddress } from "@/lib/email/mailer";
import { professionByValue } from "@/lib/constants";

async function ownProfessional(actor: Actor) {
  if (actor.role !== "PROFESSIONAL") {
    throw new AppError("This page is for professional accounts.", 403);
  }
  const professional = await prisma.professional.findUnique({
    where: { userId: actor.id },
    include: practiceInclude,
  });
  if (!professional) throw new AppError("We could not find your practice profile.", 404);
  return professional;
}

export async function getOwnPractice(actor: Actor) {
  return toPractice(await ownProfessional(actor));
}

export async function getOwnPracticeSummary(userId: string) {
  return prisma.professional.findUnique({
    where: { userId },
    select: { status: true, slug: true, city: true },
  });
}

function feeOrThrow(value: string | undefined, label: string) {
  const parsed = optionalFee(value);
  if (parsed && "error" in parsed) {
    throw new AppError(`${label}: ${parsed.error}`);
  }
  return parsed && "amount" in parsed ? parsed.amount : null;
}

export async function updatePractice(actor: Actor, input: z.infer<typeof profileSchema>) {
  const current = await ownProfessional(actor);
  if (current.status === "SUSPENDED") {
    throw new AppError("This profile is paused. Contact KharchaWise before editing it.", 403);
  }

  const consultationFee = feeOrThrow(input.consultationFee, "Consultation fee");
  const hourlyRate = feeOrThrow(input.hourlyRate, "Hourly rate");

  const data: Prisma.ProfessionalUpdateInput = {
    professionType: input.professionType,
    firmName: input.firmName || null,
    membershipNumber: input.membershipNumber || null,
    headline: input.headline,
    bio: input.bio,
    experienceYears: input.experienceYears,
    city: input.city,
    state: input.state,
    consultationFee,
    hourlyRate,
    availability: input.availability,
    languages: input.languages,
    specializations: input.specializations,
  };

  await prisma.$transaction([
    prisma.professional.update({ where: { id: current.id }, data }),
    prisma.qualification.deleteMany({ where: { professionalId: current.id } }),
    prisma.qualification.createMany({
      data: input.qualifications.map((item) => ({
        professionalId: current.id,
        title: item.title,
        institution: item.institution,
        year: item.year,
        credentialId: item.credentialId || null,
      })),
    }),
  ]);

  return getOwnPractice(actor);
}

export async function addService(actor: Actor, input: z.infer<typeof serviceSchema>) {
  const current = await ownProfessional(actor);
  if (current.services.length >= 12) {
    throw new AppError("You can list up to 12 services.");
  }
  await prisma.service.create({
    data: {
      professionalId: current.id,
      name: input.name,
      description: input.description,
      price: input.price,
      durationMinutes: input.durationMinutes,
    },
  });
  return getOwnPractice(actor);
}

export async function updateService(
  actor: Actor,
  serviceId: string,
  input: z.infer<typeof serviceSchema>,
) {
  const current = await ownProfessional(actor);
  const service = current.services.find((item) => item.id === serviceId);
  if (!service) throw new AppError("That service was not found.", 404);
  await prisma.service.update({
    where: { id: serviceId },
    data: input,
  });
  return getOwnPractice(actor);
}

export async function removeService(actor: Actor, serviceId: string) {
  const current = await ownProfessional(actor);
  const service = await prisma.service.findFirst({
    where: { id: serviceId, professionalId: current.id },
    include: { _count: { select: { bookings: true } } },
  });
  if (!service) throw new AppError("That service was not found.", 404);
  if (service._count.bookings > 0) {
    await prisma.service.update({ where: { id: serviceId }, data: { active: false } });
  } else {
    await prisma.service.delete({ where: { id: serviceId } });
  }
  return getOwnPractice(actor);
}

export async function submitForReview(actor: Actor) {
  const current = await ownProfessional(actor);
  if (current.status === "SUSPENDED") {
    throw new AppError("This profile is paused and cannot be submitted.", 403);
  }
  if (current.status === "PENDING") {
    throw new AppError("Your profile is already waiting for review.");
  }

  const problems: string[] = [];
  if (current.bio.trim().length < 80) problems.push("Write a short introduction of at least 80 characters.");
  if (current.languages.length === 0) problems.push("Choose at least one language.");
  if (current.specializations.length === 0) problems.push("Choose at least one specialisation.");
  if (current.qualifications.length === 0) problems.push("Add at least one qualification.");
  if (current.services.length === 0) problems.push("Add at least one service and fee.");
  if (current.documents.length === 0) problems.push("Upload a licence, certificate, or membership document.");
  if (problems.length) {
    throw new AppError(problems[0], 400, { form: problems.join(" ") });
  }

  await prisma.professional.update({
    where: { id: current.id },
    data: { status: "PENDING", submittedAt: new Date(), rejectionReason: null },
  });

  const profession = professionByValue(current.professionType)?.label ?? current.professionType;
  await deliverAll([
    {
      to: opsAddress(),
      type: "verification.submitted",
      userId: actor.id,
      subject: `Verification submitted: ${actor.name}`,
      text: [
        `${actor.name} submitted a professional profile for review.`,
        `Profession: ${profession}`,
        `City: ${current.city}, ${current.state}`,
        `Email: ${actor.email}`,
        `Phone: ${actor.phone ?? "Not provided"}`,
        `Documents uploaded: ${current.documents.length}`,
        "",
        "Review it from the admin dashboard.",
      ].join("\n"),
    },
    {
      to: actor.email,
      type: "verification.received",
      userId: actor.id,
      subject: "We received your KharchaWise profile for review",
      text: `Hello ${actor.name},\n\nWe have your profile and documents. An admin will approve the listing or write back if something needs to change. You can follow the status from your dashboard.\n`,
    },
  ]);

  return getOwnPractice(actor);
}
