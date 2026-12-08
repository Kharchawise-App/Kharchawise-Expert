import type { MetadataRoute } from "next";
import { CITIES, PROFESSION_TYPES } from "@/lib/constants";
import { listApprovedSlugs } from "@/lib/services/catalog.service";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/professionals"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/how-it-works"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/for-professionals"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...PROFESSION_TYPES.map((item) => ({
      url: absoluteUrl(`/professionals/practice/${item.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...CITIES.map((city) => ({
      url: absoluteUrl(`/professionals/city/${city.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];

  try {
    const profiles = await listApprovedSlugs();
    return [
      ...staticRoutes,
      ...profiles.map((profile) => ({
        url: absoluteUrl(`/professionals/${profile.slug}`),
        lastModified: profile.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  } catch (error) {
    console.error(error);
    return staticRoutes;
  }
}
