import "server-only";
import { cache } from "react";
import type { Prisma, ProfessionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { publicInclude, toPublicProfessional, toSummary } from "@/lib/services/mappers";
import type { ProfessionalSummary, PublicProfessional } from "@/lib/types";

export type CatalogFilters = {
  q?: string;
  city?: string;
  professionType?: string;
  specialization?: string;
};

function directoryWhere(filters: CatalogFilters): Prisma.ProfessionalWhereInput {
  const q = filters.q?.trim();
  const city = filters.city?.trim();
  const specialization = filters.specialization?.trim();

  return {
    status: "APPROVED",
    ...(filters.professionType ? { professionType: filters.professionType as ProfessionType } : {}),
    ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
    ...(specialization ? { specializations: { has: specialization } } : {}),
    ...(q
      ? {
          OR: [
            { headline: { contains: q, mode: "insensitive" } },
            { bio: { contains: q, mode: "insensitive" } },
            { firmName: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
            { specializations: { has: q } },
            { user: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };
}

export async function listProfessionals(filters: CatalogFilters = {}): Promise<ProfessionalSummary[]> {
  const records = await prisma.professional.findMany({
    where: directoryWhere(filters),
    include: {
      user: { select: { name: true } },
      services: { where: { active: true }, select: { price: true } },
    },
    orderBy: [{ ratingAverage: "desc" }, { experienceYears: "desc" }, { verifiedAt: "desc" }],
    take: 48,
  });

  return records.map(toSummary);
}

export async function listFeatured(): Promise<ProfessionalSummary[]> {
  const records = await prisma.professional.findMany({
    where: { status: "APPROVED" },
    include: {
      user: { select: { name: true } },
      services: { where: { active: true }, select: { price: true } },
    },
    orderBy: [{ ratingAverage: "desc" }, { reviewCount: "desc" }, { experienceYears: "desc" }],
    take: 4,
  });
  return records.map(toSummary);
}

// Wrapped in cache() so generateMetadata and the page share one query per request.
export const getPublicProfessional = cache(async (slug: string): Promise<PublicProfessional | null> => {
  const record = await prisma.professional.findFirst({
    where: { slug, status: "APPROVED" },
    include: publicInclude,
  });
  return record ? toPublicProfessional(record) : null;
});

export async function listApprovedSlugs() {
  return prisma.professional.findMany({
    where: { status: "APPROVED" },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function countApproved() {
  return prisma.professional.count({ where: { status: "APPROVED" } });
}
