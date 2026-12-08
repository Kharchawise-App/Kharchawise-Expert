import type { Metadata } from "next";
import { Suspense } from "react";
import { professionByValue } from "@/lib/constants";
import { firstParam } from "@/lib/format";
import { DirectoryFilters } from "@/components/professionals/filters";
import { ProfessionalResults } from "@/components/professionals/professional-results";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/lib/seo";

export const instant = false;

type Search = Record<string, string | string[] | undefined>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Search>;
}): Promise<Metadata> {
  const params = await searchParams;
  const q = firstParam(params.q).trim();
  const title = q
    ? `Results for “${q}”`
    : "Browse accountants and Chartered Accountants";
  return {
    title,
    description:
      "Search KharchaWise Experts by city, profession, and specialisation. Every listed profile has been through document review.",
    alternates: { canonical: "/professionals" },
    robots: q ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default function ProfessionalsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Professionals", item: absoluteUrl("/professionals") },
          ],
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brass">Directory</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl sm:text-5xl">Find an accountant, CA, or tax consultant</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
        Filter by the work you need, the city, and the kind of professional. Open a profile to see qualifications, fees, and reviews.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-3xl bg-line/70" />}>
          <Directory searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Directory({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const q = firstParam(params.q);
  const city = firstParam(params.city);
  const type = firstParam(params.type);
  const specialization = firstParam(params.specialization);
  const profession = professionByValue(type);

  return (
    <div className="grid gap-6">
      <DirectoryFilters q={q} city={city} type={type} specialization={specialization} />
      <ProfessionalResults
        filters={{
          q,
          city,
          professionType: profession?.value,
          specialization,
        }}
        empty="No approved professionals match that search. Try another city or clear the filters."
      />
    </div>
  );
}
