import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { readSession } from "@/lib/auth/session";

export type Actor = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
};

export const loadActor = cache(async (): Promise<Actor | null> => {
  const session = await readSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, email: true, name: true, phone: true, role: true },
  });

  return user;
});

export async function requireActor() {
  const actor = await loadActor();
  if (!actor) {
    throw new AppError("Please sign in to continue.", 401);
  }
  return actor;
}

export async function requireActorRole(roles: Role[]) {
  const actor = await requireActor();
  if (!roles.includes(actor.role)) {
    throw new AppError("You do not have access to that action.", 403);
  }
  return actor;
}

export async function requirePageUser() {
  const session = await readSession();
  if (!session) redirect("/login");
  const actor = await loadActor();
  if (!actor) redirect("/api/auth/logout");
  return actor;
}

export async function requirePageRole(roles: Role[]) {
  const actor = await requirePageUser();
  if (!roles.includes(actor.role)) redirect("/dashboard");
  return actor;
}
