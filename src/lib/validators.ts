import { z } from "zod";
import {
  AVAILABILITY_VALUES,
  DOCUMENT_VALUES,
  LANGUAGES,
  PROFESSION_VALUES,
  SPECIALIZATIONS,
} from "@/lib/constants";

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use 72 characters or fewer.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const clientRegisterSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a phone number.")
    .max(20, "That phone number is too long."),
  password,
  role: z.literal("CLIENT"),
});

export const professionalRegisterSchema = clientRegisterSchema.extend({
  role: z.literal("PROFESSIONAL"),
  professionType: z.enum(PROFESSION_VALUES, { message: "Choose your profession." }),
  city: z.string().trim().min(2, "Enter your city.").max(60),
  state: z.string().trim().min(2, "Choose your province.").max(60),
  headline: z
    .string()
    .trim()
    .min(12, "Add a short headline, at least 12 characters.")
    .max(140, "Keep the headline under 140 characters."),
});

export const registerSchema = z.discriminatedUnion("role", [
  clientRegisterSchema,
  professionalRegisterSchema,
]);

export const loginSchema = z.object({
  email: z.string().trim().email("Enter the email you registered with."),
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

const qualificationSchema = z.object({
  title: z.string().trim().min(2, "Enter the qualification.").max(120),
  institution: z.string().trim().min(2, "Enter the institution.").max(160),
  year: z.coerce
    .number({ message: "Enter the year." })
    .int()
    .min(1950, "Enter a valid year.")
    .max(new Date().getFullYear() + 1, "Enter a valid year."),
  credentialId: z.string().trim().max(80).optional().or(z.literal("")),
});

export const profileSchema = z.object({
  professionType: z.enum(PROFESSION_VALUES),
  firmName: z.string().trim().max(120).optional().or(z.literal("")),
  membershipNumber: z.string().trim().max(40).optional().or(z.literal("")),
  headline: z.string().trim().min(12, "Add a headline clients can understand.").max(140),
  bio: z.string().trim().max(2000, "Keep the introduction under 2,000 characters."),
  experienceYears: z.coerce.number().int().min(0).max(60),
  city: z.string().trim().min(2, "Enter your city.").max(60),
  state: z.string().trim().min(2, "Choose your province.").max(60),
  consultationFee: z.string().trim().optional().or(z.literal("")),
  hourlyRate: z.string().trim().optional().or(z.literal("")),
  availability: z.enum(AVAILABILITY_VALUES),
  languages: z.array(z.enum(LANGUAGES)).max(8),
  specializations: z.array(z.enum(SPECIALIZATIONS)).max(8),
  qualifications: z.array(qualificationSchema).max(8),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(3, "Name the service.").max(80),
  description: z.string().trim().min(10, "Describe what is included.").max(400),
  price: z.coerce.number().int().min(0, "Enter a fee in rupees.").max(1000000),
  durationMinutes: z.coerce.number().int().min(15, "Use at least 15 minutes.").max(480),
});

export const bookingSchema = z.object({
  professionalId: z.string().min(1),
  serviceId: z.string().optional().or(z.literal("")),
  scheduledAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time."),
  message: z
    .string()
    .trim()
    .min(10, "Tell the professional what you need, in at least a sentence.")
    .max(1000),
});

export const bookingActionSchema = z.object({
  action: z.enum(["accept", "decline", "cancel", "complete"]),
  note: z.string().trim().max(400).optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
  comment: z.string().trim().min(8, "Add a short comment.").max(800),
});

export const decisionSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});

export const documentDecisionSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().trim().max(400).optional().or(z.literal("")),
});

export const documentTypeSchema = z.enum(DOCUMENT_VALUES);

export function optionalFee(value: string | undefined) {
  if (!value) return null;
  const amount = Number(value);
  if (!Number.isInteger(amount) || amount < 0 || amount > 1000000) {
    return { error: "Enter a whole amount in rupees, or leave it blank." } as const;
  }
  return { amount } as const;
}
