import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import type { Actor } from "@/lib/auth/current-user";
import { toAdminRow, toPractice } from "@/lib/services/mappers";
import { practiceInclude } from "@/lib/services/mappers";
import { deliverAll, opsAddress } from "@/lib/email/mailer";
import { professionByValue } from "@/lib/constants";
import type { z } from "zod";
import type { decisionSchema, documentDecisionSchema } from "@/lib/validators";

function assertAdmin(actor: Actor) {
  if (actor.role !== "ADMIN") throw new AppError("Admin access is required.", 403);
}

export async function adminOverview() {
  const [professionals, pending, clients, bookings, notifications] = await Promise.all([
    prisma.professional.count(),
    prisma.professional.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.booking.count(),
    prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const recentPending = await prisma.professional.findMany({
    where: { status: "PENDING" },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      documents: { select: { status: true } },
    },
    orderBy: { submittedAt: "asc" },
    take: 5,
  });

  return {
    professionals,
    pending,
    clients,
    bookings,
    notifications: notifications.map((item) => ({
      id: item.id,
      type: item.type,
      subject: item.subject,
      toEmail: item.toEmail,
      sent: item.sent,
      error: item.error,
      createdAt: item.createdAt.toISOString(),
    })),
    recentPending: recentPending.map(toAdminRow),
  };
}

export async function listProfessionalsForAdmin(status?: string) {
  assertAdmin({ role: "ADMIN" } as Actor);
  const records = await prisma.professional.findMany({
    where: status ? { status: status as never } : undefined,
    include: {
      user: { select: { name: true, email: true, phone: true } },
      documents: { select: { status: true } },
    },
    orderBy: [{ status: "asc" }, { submittedAt: "desc" }],
  });
  return records.map(toAdminRow);
}

export async function getProfessionalForAdmin(actor: Actor, id: string) {
  assertAdmin(actor);
  const record = await prisma.professional.findUnique({
    where: { id },
    include: {
      ...practiceInclude,
      user: { select: { name: true, email: true, phone: true } },
    },
  });
  if (!record) throw new AppError("That professional was not found.", 404);
  return {
    practice: toPractice(record),
    name: record.user.name,
    email: record.user.email,
    phone: record.user.phone,
    submittedAt: record.submittedAt?.toISOString() ?? null,
  };
}

export async function decideProfessional(
  actor: Actor,
  id: string,
  input: z.infer<typeof decisionSchema>,
) {
  assertAdmin(actor);
  if (input.decision === "REJECTED" && !input.note) {
    throw new AppError("Explain what needs to change.", 400, { note: "Add a note for the professional." });
  }

  const professional = await prisma.professional.findUnique({
    where: { id },
    include: {
      user: true,
      documents: { select: { status: true } },
    },
  });
  if (!professional) throw new AppError("That professional was not found.", 404);

  if (input.decision === "APPROVED") {
    const approvedDocs = professional.documents.filter((document) => document.status === "APPROVED");
    const pendingDocs = professional.documents.filter((document) => document.status === "PENDING");
    if (approvedDocs.length === 0 || pendingDocs.length > 0) {
      throw new AppError("Accept every uploaded document before approving the profile.");
    }
  }

  await prisma.professional.update({
    where: { id },
    data: {
      status: input.decision,
      rejectionReason: input.decision === "APPROVED" ? null : input.note || null,
      verifiedAt: input.decision === "APPROVED" ? new Date() : professional.verifiedAt,
    },
  });

  const profession = professionByValue(professional.professionType)?.label ?? "Professional";
  const subjects = {
    APPROVED: `Profile approved: ${professional.user.name}`,
    REJECTED: `Profile needs changes: ${professional.user.name}`,
    SUSPENDED: `Profile paused: ${professional.user.name}`,
  };
  const userCopy = {
    APPROVED: `Hello ${professional.user.name},\n\nYour ${profession} profile is approved and can now be found by clients.\n`,
    REJECTED: `Hello ${professional.user.name},\n\nYour profile needs a change before it can go live.\n\n${input.note}\n\nUpdate the profile and submit it again.\n`,
    SUSPENDED: `Hello ${professional.user.name},\n\nYour profile has been paused and is hidden from the directory.\n\n${input.note ?? ""}\n`,
  };

  await deliverAll([
    {
      to: opsAddress(),
      type: `verification.${input.decision.toLowerCase()}`,
      userId: professional.userId,
      subject: subjects[input.decision],
      text: `${actor.name} set ${professional.user.name} to ${input.decision}.${input.note ? `\n\nNote: ${input.note}` : ""}`,
    },
    {
      to: professional.user.email,
      userId: professional.userId,
      type: `verification.${input.decision.toLowerCase()}.user`,
      subject: subjects[input.decision],
      text: userCopy[input.decision],
    },
  ]);

  return { ok: true };
}

export async function decideDocument(
  actor: Actor,
  documentId: string,
  input: z.infer<typeof documentDecisionSchema>,
) {
  assertAdmin(actor);
  if (input.decision === "REJECTED" && !input.note) {
    throw new AppError("Tell the professional what is wrong with the file.", 400, {
      note: "Add a note.",
    });
  }
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: { professional: { include: { user: true } } },
  });
  if (!document) throw new AppError("That document was not found.", 404);

  await prisma.document.update({
    where: { id: documentId },
    data: {
      status: input.decision,
      reviewNote: input.note || null,
      reviewedById: actor.id,
      reviewedAt: new Date(),
    },
  });

  await deliverAll([
    {
      to: opsAddress(),
      type: "document.reviewed",
      subject: `Document ${input.decision.toLowerCase()}: ${document.professional.user.name}`,
      text: `${document.fileName} was marked ${input.decision}.${input.note ? ` Note: ${input.note}` : ""}`,
    },
    {
      to: document.professional.user.email,
      userId: document.professional.userId,
      type: "document.reviewed.user",
      subject: `Update on your uploaded document`,
      text: `Hello ${document.professional.user.name},\n\nYour file “${document.fileName}” was ${input.decision === "APPROVED" ? "accepted" : "not accepted"}.${input.note ? `\n\n${input.note}` : ""}\n`,
    },
  ]);

  return { ok: true };
}

export async function listClients() {
  const clients = await prisma.user.findMany({
    where: { role: "CLIENT" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      _count: { select: { clientBookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return clients.map((client) => ({
    id: client.id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    createdAt: client.createdAt.toISOString(),
    bookings: client._count.clientBookings,
  }));
}

export async function listAdminProfessionals(actor: Actor, status?: string) {
  assertAdmin(actor);
  return listProfessionalsForAdmin(status);
}
