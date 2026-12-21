import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { availabilityLabel, cityByName, professionByValue } from "@/lib/constants";
import { formatDuration, formatNpr, formatNptDate, formatRating } from "@/lib/format";
import { getPublicProfessional } from "@/lib/services/catalog.service";
import { readSession } from "@/lib/auth/session";
import { absoluteUrl } from "@/lib/seo";
import { cardClass } from "@/lib/ui";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/seo/json-ld";
import { BookingForm, RoleNotice, SignInToBook } from "@/components/professionals/booking-panel";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const professional = await getPublicProfessional(slug);
  if (!professional) return { title: "Professional not found", robots: { index: false } };

  const profession = professionByValue(professional.professionType)?.label ?? "Accounting professional";
  const title = `${professional.name}, ${profession} in ${professional.city}`;
  const description = `${professional.headline} ${professional.experienceYears} years of experience. ${professional.reviewCount ? `Rated ${formatRating(professional.ratingAverage)} from ${professional.reviewCount} reviews.` : "Profile reviewed by KharchaWise."}`;

  return {
    title,
    description,
    alternates: { canonical: `/professionals/${professional.slug}` },
    openGraph: {
      title,
      description,
      url: `/professionals/${professional.slug}`,
      type: "profile",
    },
  };
}

export default async function ProfessionalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const professional = await getPublicProfessional(slug);
  if (!professional) notFound();

  const profession = professionByValue(professional.professionType);
  const city = cityByName(professional.city);
  const session = await readSession();
  const url = absoluteUrl(`/professionals/${professional.slug}`);
  const bio = professional.bio?.trim();
  const hasAbout = Boolean(bio || professional.membershipNumber);

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: "Professionals", item: absoluteUrl("/professionals") },
                { "@type": "ListItem", position: 3, name: professional.name, item: url },
              ],
            },
            {
              "@type": "ProfessionalService",
              name: professional.name,
              description: professional.bio || professional.headline,
              url,
              areaServed: professional.city,
              address: {
                "@type": "PostalAddress",
                addressLocality: professional.city,
                addressRegion: professional.state,
                addressCountry: "NP",
              },
              ...(professional.startingPrice != null ? { priceRange: formatNpr(professional.startingPrice) } : {}),
              ...(professional.reviewCount > 0
                ? {
                    aggregateRating: {
                      "@type": "AggregateRating",
                      ratingValue: professional.ratingAverage.toFixed(1),
                      reviewCount: professional.reviewCount,
                      bestRating: 5,
                      worstRating: 1,
                    },
                  }
                : {}),
            },
          ],
        }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/professionals" className="hover:text-ink">Professionals</Link>
        <span aria-hidden> / </span>
        <span>{professional.name}</span>
      </nav>
      <header className="mt-4 flex flex-wrap items-start gap-4">
        <Avatar name={professional.name} size="lg" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="ok">Documents reviewed</Badge>
            <Badge>{profession?.label}</Badge>
          </div>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{professional.name}</h1>
          {professional.firmName ? <p className="mt-1 text-lg text-muted">{professional.firmName}</p> : null}
          <p className="mt-2 max-w-2xl text-lg">{professional.headline}</p>
          <p className="mt-2 text-sm text-muted">
            {professional.city}, {professional.state}
            {" · "}
            {professional.experienceYears} years
            {" · "}
            {availabilityLabel(professional.availability)}
            {professional.reviewCount > 0
              ? ` · ${formatRating(professional.ratingAverage)} from ${professional.reviewCount} review${professional.reviewCount === 1 ? "" : "s"}`
              : " · New on KharchaWise"}
          </p>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="order-2 grid gap-8 lg:order-1">
          {hasAbout ? (
            <section>
              <h2 className="font-serif text-3xl">About</h2>
              {bio ? <p className="mt-3 whitespace-pre-wrap leading-7 text-ink/90">{bio}</p> : null}
              {professional.membershipNumber ? (
                <p className="mt-3 text-sm text-muted">Membership number: {professional.membershipNumber}</p>
              ) : null}
            </section>
          ) : null}
          {professional.services.length > 0 ? (
            <section>
              <h2 className="font-serif text-3xl">Services and fees</h2>
              <ul className="mt-4 grid gap-3">
                {professional.services.map((service) => (
                  <li key={service.id} className={`${cardClass} p-4`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-semibold">{service.name}</h3>
                      <p className="font-semibold text-forest">{formatNpr(service.price)}</p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted">{service.description}</p>
                    <p className="mt-2 text-sm">{formatDuration(service.durationMinutes)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {professional.qualifications.length > 0 ? (
            <section>
              <h2 className="font-serif text-3xl">Qualifications</h2>
              <ul className="mt-4 grid gap-3">
                {professional.qualifications.map((item) => (
                  <li key={item.id} className="rounded-2xl border border-line bg-card px-4 py-3">
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted">
                      {item.institution} · {item.year}
                      {item.credentialId ? ` · ${item.credentialId}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {professional.languages.length > 0 || professional.specializations.length > 0 ? (
            <section>
              <h2 className="font-serif text-3xl">Languages and focus</h2>
              {professional.languages.length > 0 ? (
                <p className="mt-3 text-sm leading-6">Languages: {professional.languages.join(", ")}</p>
              ) : null}
              {professional.specializations.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {professional.specializations.map((item) => (
                    <li key={item} className="rounded-full bg-white px-3 py-1 text-sm">{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}
          {professional.reviews.length > 0 ? (
            <section>
              <h2 className="font-serif text-3xl">Reviews</h2>
              <ul className="mt-4 grid gap-3">
                {professional.reviews.map((review) => (
                  <li key={review.id} className={`${cardClass} p-4`}>
                    <p className="text-sm font-semibold">{review.rating} out of 5 · {review.author}</p>
                    <p className="mt-2 leading-6">{review.comment}</p>
                    <p className="mt-2 text-xs text-muted">{formatNptDate(review.createdAt)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <nav aria-label="Related" className="text-sm">
            <p className="font-semibold">More professionals</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {profession ? (
                <Link className="text-forest" href={`/professionals/practice/${profession.slug}`}>
                  More {profession.plural.toLowerCase()}
                </Link>
              ) : null}
              {city ? (
                <Link className="text-forest" href={`/professionals/city/${city.slug}`}>
                  Accountants in {city.name}
                </Link>
              ) : (
                <Link className="text-forest" href={`/professionals?city=${encodeURIComponent(professional.city)}`}>
                  More in {professional.city}
                </Link>
              )}
            </div>
          </nav>
        </div>
        <div className="order-1 lg:order-2 lg:sticky lg:top-24 lg:self-start">
          {!session ? (
            <SignInToBook slug={professional.slug} price={professional.startingPrice} />
          ) : session.role !== "CLIENT" ? (
            <RoleNotice />
          ) : (
            <BookingForm professionalId={professional.id} services={professional.services} />
          )}
        </div>
      </div>
    </article>
  );
}
