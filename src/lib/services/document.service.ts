import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import type { Actor } from "@/lib/auth/current-user";
import { documentTypeSchema } from "@/lib/validators";
import { deliverAll, opsAddress } from "@/lib/email/mailer";
import { documentTypeLabel } from "@/lib/constants";
import { getOwnPractice } from "@/lib/services/professional.service";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = new Map<string, string>([
  ["application/pdf", "pdf"],
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function storageRoot() {
  return path.join(process.cwd(), "storage", "uploads");
}

function safeFileName(name: string) {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return base.slice(0, 80) || "document";
}

export async function uploadDocument(actor: Actor, form: FormData) {
  if (actor.role !== "PROFESSIONAL") {
    throw new AppError("Only professional accounts can upload verification documents.", 403);
  }
  const professional = await prisma.professional.findUnique({
    where: { userId: actor.id },
    include: { _count: { select: { documents: true } } },
  });
  if (!professional) throw new AppError("We could not find your practice profile.", 404);
  if (professional.status === "SUSPENDED") {
    throw new AppError("This profile is paused. New documents cannot be uploaded.", 403);
  }
  if (professional._count.documents >= 8) {
    throw new AppError("You can upload up to 8 documents. Remove an older file first.");
  }

  const typeResult = documentTypeSchema.safeParse(form.get("type"));
  if (!typeResult.success) throw new AppError("Choose the kind of document you are uploading.");

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new AppError("Choose a PDF or image to upload.");
  }
  if (file.size > MAX_BYTES) throw new AppError("Upload a file smaller than 4 MB.");
  const extension = ALLOWED.get(file.type);
  if (!extension) throw new AppError("Upload a PDF, JPG, PNG, or WebP file.");

  const storageKey = path.posix.join("db", professional.id, `${randomUUID()}.${extension}`);
  const bytes = new Uint8Array(await file.arrayBuffer());

  await prisma.document.create({
    data: {
      professionalId: professional.id,
      type: typeResult.data,
      fileName: safeFileName(file.name),
      storageKey,
      content: bytes,
      mimeType: file.type,
      sizeBytes: file.size,
    },
  });

  await deliverAll([
    {
      to: opsAddress(),
      type: "document.uploaded",
      userId: actor.id,
      subject: `Document uploaded: ${actor.name}`,
      text: `${actor.name} uploaded a ${documentTypeLabel(typeResult.data).toLowerCase()} (${safeFileName(file.name)}). Review it with their application.\n`,
    },
  ]);

  return getOwnPractice(actor);
}

export async function removeDocument(actor: Actor, documentId: string) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: { professional: true },
  });
  if (!document || document.professional.userId !== actor.id) {
    throw new AppError("That document was not found.", 404);
  }
  if (document.status === "APPROVED") {
    throw new AppError("An accepted document stays on the file. Upload a new one if you need to add something.");
  }
  await prisma.document.delete({ where: { id: documentId } });
  return getOwnPractice(actor);
}

export async function readDocumentFile(actor: Actor, documentId: string) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: { professional: { select: { userId: true } } },
  });
  const allowed = document && (actor.role === "ADMIN" || document.professional.userId === actor.id);
  if (!document || !allowed) throw new AppError("That document was not found.", 404);

  if (document.content) {
    return {
      bytes: Buffer.from(document.content),
      mimeType: document.mimeType,
      fileName: document.fileName.replace(/["\r\n]/g, ""),
    };
  }

  const absolute = path.join(storageRoot(), ...document.storageKey.split("/"));
  const root = storageRoot();
  if (!absolute.startsWith(root)) throw new AppError("That document was not found.", 404);

  try {
    const bytes = await readFile(absolute);
    return {
      bytes,
      mimeType: document.mimeType,
      fileName: document.fileName.replace(/["\r\n]/g, ""),
    };
  } catch {
    throw new AppError("The file is no longer available.", 404);
  }
}
