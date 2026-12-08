import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { slugify } from "@/lib/format";
import { professionByValue } from "@/lib/constants";
import { deliverAll, opsAddress } from "@/lib/email/mailer";
import type { z } from "zod";
import type { loginSchema, registerSchema } from "@/lib/validators";

async function uniqueSlug(name: string, city: string) {
  const root = slugify(`${name} ${city}`) || "professional";
  let slug = root;
  let attempt = 2;
  while (await prisma.professional.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${root}-${attempt}`;
    attempt += 1;
  }
  return slug;
}

export async function registerUser(input: z.infer<typeof registerSchema>) {
  const passwordHash = await hashPassword(input.password);
  const email = input.email.toLowerCase();

  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: input.name,
          email,
          phone: input.phone,
          passwordHash,
          role: input.role,
        },
      });

      if (input.role === "PROFESSIONAL") {
        await tx.professional.create({
          data: {
            userId: created.id,
            slug: await uniqueSlug(input.name, input.city),
            professionType: input.professionType,
            headline: input.headline,
            city: input.city,
            state: input.state,
            bio: "",
            languages: ["English"],
          },
        });
      }

      return created;
    });

    await createSession({ id: user.id, name: user.name, role: user.role });

    const profession = input.role === "PROFESSIONAL" ? professionByValue(input.professionType)?.label : null;
    await deliverAll([
      {
        to: opsAddress(),
        type: "registration.created",
        subject: `New ${input.role === "PROFESSIONAL" ? "professional" : "client"} registration: ${user.name}`,
        userId: user.id,
        text: [
          `${user.name} created a ${input.role === "PROFESSIONAL" ? "professional" : "client"} account.`,
          `Email: ${user.email}`,
          `Phone: ${user.phone ?? "Not provided"}`,
          profession ? `Profession: ${profession}` : null,
          input.role === "PROFESSIONAL" ? `City: ${input.city}, ${input.state}` : null,
          input.role === "PROFESSIONAL" ? `Headline: ${input.headline}` : null,
          "",
          "This notice was sent to the KharchaWise notifications inbox.",
        ]
          .filter(Boolean)
          .join("\n"),
      },
      {
        to: user.email,
        type: "registration.welcome",
        userId: user.id,
        subject: "Your KharchaWise Experts account is ready",
        text:
          input.role === "PROFESSIONAL"
            ? `Hello ${user.name},\n\nYour professional account is ready. Complete your profile, add a service, upload your licence or certificate, and submit it for review.\n\nYou can sign in with this email address.\n`
            : `Hello ${user.name},\n\nYour client account is ready. You can browse verified professionals and request a booking.\n`,
      },
    ]);

    return { redirectTo: input.role === "PROFESSIONAL" ? "/dashboard/practice" : "/dashboard" };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("An account with this email already exists. Sign in instead.", 409);
    }
    throw error;
  }
}

export async function loginUser(input: z.infer<typeof loginSchema>) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new AppError("That email and password do not match.", 401);
  }

  await createSession({ id: user.id, name: user.name, role: user.role });
  return { redirectTo: input.next || "/dashboard" };
}
