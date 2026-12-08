import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityBySlug } from "@/lib/constants";
import { ProfessionalResults } from "@/components/professionals/professional-results";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/lib/seo";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = cityBySlug(slug);
  if (!city) return { title: "City not found", robots: { index: false } };
  const title = `Accountants and CAs in ${city.name}`;
  const description = `Book a document-reviewed accountant or Chartered Accountant in ${city.name}, ${city.state}, Nepal. ${city.blurb}`;
  return {
    title,
    description,
    alternates: { canonical: `/professionals/city/${city.slug}` },
    openGraph: { title, description, url: `/professionals/city/${city.slug}` },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = cityBySlug(slug);
  if (!city) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Professionals", item: absoluteUrl("/professionals") },
            { "@type": "ListItem", position: 3, name: city.name, item: absoluteUrl(`/professionals/city/${city.slug}`) },
          ],
        }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/professionals">Professionals</Link> / {city.name}
      </nav>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl sm:text-5xl">Accountants and CAs in {city.name}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{city.blurb}</p>
      <div className="mt-8">
        <ProfessionalResults
          filters={{ city: city.name }}
          empty={`No approved professionals are listed in ${city.name} yet. You can still search nearby cities.`}
        />
      </div>
      <p className="mt-6 text-sm">
        <Link className="font-semibold text-forest" href={`/professionals?city=${encodeURIComponent(city.name)}`}>
          Adjust this search
        </Link>
      </p>
    </div>
  );
}
