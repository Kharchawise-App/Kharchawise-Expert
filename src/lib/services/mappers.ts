import "server-only";
import type { Prisma } from "@prisma/client";
import { startingPrice } from "@/lib/format";
import type {
  AdminProfessionalRow,
  BookingView,
  PracticeData,
  ProfessionalSummary,
  PublicProfessional,
} from "@/lib/types";

export const publicInclude = {
  user: { select: { name: true } },
  services: {
    where: { active: true },
    orderBy: { price: "asc" as const },
    select: { id: true, name: true, description: true, price: true, durationMinutes: true },
  },
  qualifications: { orderBy: { year: "desc" as const } },
  reviews: {
    orderBy: { createdAt: "desc" as const },
    take: 12,
    include: { client: { select: { name: true } } },
  },
} satisfies Prisma.ProfessionalInclude;

export type PublicRecord = Prisma.ProfessionalGetPayload<{ include: typeof publicInclude }>;

export function toSummary(record: {
  id: string;
  slug: string;
  professionType: string;
  firmName: string | null;
  headline: string;
  city: string;
  state: string;
  experienceYears: number;
  consultationFee: number | null;
  availability: string;
  languages: string[];
  specializations: string[];
  ratingAverage: number;
  reviewCount: number;
  user: { name: string };
  services: { price: number }[];
}): ProfessionalSummary {
  return {
    id: record.id,
    slug: record.slug,
    name: record.user.name,
    professionType: record.professionType,
    firmName: record.firmName,
    headline: record.headline,
    city: record.city,
    state: record.state,
    experienceYears: record.experienceYears,
    consultationFee: record.consultationFee,
    availability: record.availability,
    languages: record.languages,
    specializations: record.specializations,
    ratingAverage: record.ratingAverage,
    reviewCount: record.reviewCount,
    startingPrice: startingPrice(record),
  };
}

export function toPublicProfessional(record: PublicRecord): PublicProfessional {
  return {
    ...toSummary(record),
    bio: record.bio,
    membershipNumber: record.membershipNumber,
    hourlyRate: record.hourlyRate,
    services: record.services,
    qualifications: record.qualifications.map((item) => ({
      id: item.id,
      title: item.title,
      institution: item.institution,
      year: item.year,
      credentialId: item.credentialId,
    })),
    reviews: record.reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      author: review.client.name,
      createdAt: review.createdAt.toISOString(),
    })),
  };
}

const practiceInclude = {
  qualifications: { orderBy: { year: "desc" as const } },
  services: { where: { active: true }, orderBy: { createdAt: "asc" as const } },
  documents: {
    orderBy: { createdAt: "desc" as const },
    select: {
      id: true,
      type: true,
      fileName: true,
      status: true,
      reviewNote: true,
      createdAt: true,
    },
  },
} satisfies Prisma.ProfessionalInclude;

export type PracticeRecord = Prisma.ProfessionalGetPayload<{ include: typeof practiceInclude }>;

export function toPractice(record: PracticeRecord): PracticeData {
  return {
    id: record.id,
    slug: record.slug,
    status: record.status,
    rejectionReason: record.rejectionReason,
    professionType: record.professionType,
    firmName: record.firmName ?? "",
    membershipNumber: record.membershipNumber ?? "",
    headline: record.headline,
    bio: record.bio,
    experienceYears: record.experienceYears,
    city: record.city,
    state: record.state,
    consultationFee: record.consultationFee?.toString() ?? "",
    hourlyRate: record.hourlyRate?.toString() ?? "",
    availability: record.availability,
    languages: record.languages,
    specializations: record.specializations,
    qualifications: record.qualifications.map((item) => ({
      id: item.id,
      title: item.title,
      institution: item.institution,
      year: String(item.year),
      credentialId: item.credentialId ?? "",
    })),
    services: record.services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      price: service.price,
      durationMinutes: service.durationMinutes,
    })),
    documents: record.documents.map((document) => ({
      id: document.id,
      type: document.type,
      fileName: document.fileName,
      status: document.status,
      reviewNote: document.reviewNote,
      createdAt: document.createdAt.toISOString(),
    })),
  };
}

export function toAdminRow(record: {
  id: string;
  slug: string;
  city: string;
  state: string;
  professionType: string;
  status: string;
  submittedAt: Date | null;
  user: { name: string; email: string; phone: string | null };
  documents: { status: string }[];
}): AdminProfessionalRow {
  return {
    id: record.id,
    name: record.user.name,
    email: record.user.email,
    phone: record.user.phone,
    slug: record.slug,
    city: record.city,
    state: record.state,
    professionType: record.professionType,
    status: record.status,
    submittedAt: record.submittedAt?.toISOString() ?? null,
    documentCount: record.documents.length,
    pendingDocuments: record.documents.filter((document) => document.status === "PENDING").length,
  };
}

type BookingRecord = Prisma.BookingGetPayload<{
  include: {
    service: true;
    review: true;
    client: { select: { id: true; name: true } };
    professional: { include: { user: { select: { id: true; name: true } } } };
  };
}>;

export function toBookingView(record: BookingRecord, viewerId: string, viewerRole: string): BookingView {
  const isClient = record.clientId === viewerId;
  const isProfessional = record.professional.userId === viewerId;
  const isAdmin = viewerRole === "ADMIN";
  const actions: BookingView["actions"] = [];

  if (isProfessional && record.status === "REQUESTED") actions.push("accept", "decline");
  if ((isProfessional || isAdmin) && record.status === "ACCEPTED") actions.push("complete");
  if ((isClient || isProfessional || isAdmin) && (record.status === "REQUESTED" || record.status === "ACCEPTED")) {
    actions.push("cancel");
  }
  if (isClient && record.status === "COMPLETED" && !record.review) actions.push("review");

  const counterpartName = isClient || isAdmin ? record.professional.user.name : record.client.name;
  const counterpartSlug = isClient || isAdmin ? record.professional.slug : null;
  const counterpartMeta = isClient || isAdmin
    ? `${record.professional.city}, ${record.professional.state}`
    : "Client";

  return {
    id: record.id,
    reference: record.reference,
    status: record.status,
    scheduledAt: record.scheduledAt.toISOString(),
    message: record.message,
    statusNote: record.statusNote,
    serviceName: record.service?.name ?? "General consultation",
    price: record.service?.price ?? record.professional.consultationFee,
    counterpartName,
    counterpartSlug: record.professional.status === "APPROVED" ? counterpartSlug : null,
    counterpartMeta,
    review: record.review ? { rating: record.review.rating, comment: record.review.comment } : null,
    actions,
  };
}

export { practiceInclude };
