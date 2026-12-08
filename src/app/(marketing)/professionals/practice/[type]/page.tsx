import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { professionBySlug } from "@/lib/constants";
import { ProfessionalResults } from "@/components/professionals/professional-results";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/lib/seo";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const profession = professionBySlug(type);
  if (!profession) return { title: "Practice not found", robots: { index: false } };
  const title = `Book ${profession.plural}`;
  const description = `${profession.description} Compare approved ${profession.plural.toLowerCase()} on KharchaWise Experts and request a consultation.`;
  return {
    title,
    description,
    alternates: { canonical: `/professionals/practice/${profession.slug}` },
    openGraph: { title, description, url: `/professionals/practice/${profession.slug}` },
  };
}

export default async function PracticePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const profession = professionBySlug(type);
  if (!profession) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Professionals", item: absoluteUrl("/professionals") },
            {
              "@type": "ListItem",
              position: 3,
              name: profession.plural,
              item: absoluteUrl(`/professionals/practice/${profession.slug}`),
            },
          ],
        }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/professionals">Professionals</Link> / {profession.plural}
      </nav>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{profession.plural}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{profession.description}</p>
      <div className="mt-8">
        <ProfessionalResults
          filters={{ professionType: profession.value }}
          empty={`No approved ${profession.plural.toLowerCase()} are listed yet.`}
        />
      </div>
    </div>
  );
}
