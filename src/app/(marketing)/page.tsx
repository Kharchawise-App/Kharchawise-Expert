import { Suspense } from "react";
import Link from "next/link";
import { CITIES, PROFESSION_TYPES } from "@/lib/constants";
import { FAQS, STEPS } from "@/lib/content";
import { countApproved, listFeatured } from "@/lib/services/catalog.service";
import { absoluteUrl } from "@/lib/seo";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { JsonLd } from "@/components/seo/json-ld";
import { ProfessionalCard } from "@/components/professionals/professional-card";
import { Banner } from "@/components/ui/banner";

export default function HomePage() {
  const site = absoluteUrl("/");
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "KharchaWise Experts",
              url: site,
              email: "support@kharchawise.com",
              description: "Marketplace in Nepal for booking accountants and Chartered Accountants.",
              areaServed: "Nepal",
            },
            {
              "@type": "WebSite",
              name: "KharchaWise Experts",
              url: site,
              potentialAction: {
                "@type": "SearchAction",
                target: `${absoluteUrl("/professionals")}?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQS.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ],
        }}
      />
      <section className="mx-auto grid max-w-6xl items-end gap-10 px-4 pb-8 pt-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brass">Document-reviewed professionals</p>
          <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[1.05] text-ink sm:text-6xl">
            Book a Chartered Accountant who has already been checked.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            Compare CAs, accountants, tax consultants, and auditors. See what they handle, what they charge, and request a time that works for you.
          </p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["Reviewed files", "A licence or certificate is checked before a profile is listed."],
              ["Fees up front", "Service prices are on the profile before you send a request."],
              ["Clear status", "Both sides can see if a booking is waiting, confirmed, or done."],
            ].map(([title, text]) => (
              <div key={title}>
                <dt className="font-semibold">{title}</dt>
                <dd className="mt-1 text-sm leading-6 text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <form action="/professionals" method="get" className="rounded-[2rem] border border-line bg-card p-5 shadow-[0_24px_70px_-36px_rgba(23,33,28,0.6)] sm:p-6">
          <div className="mb-5 h-1.5 w-16 rounded-full bg-brass" />
          <h2 className="font-serif text-3xl">Find someone for the job</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Search stays on this site. No account is needed to browse.</p>
          <div className="mt-5 grid gap-3">
            <label className="text-sm font-medium" htmlFor="home-q">Work you need</label>
            <input id="home-q" name="q" placeholder="VAT notice, income tax, payroll" className={inputClass} />
            <label className="text-sm font-medium" htmlFor="home-city">City</label>
            <select id="home-city" name="city" className={inputClass} defaultValue="">
              <option value="">Any city</option>
              {CITIES.map((city) => (
                <option key={city.slug} value={city.name}>{city.name}</option>
              ))}
            </select>
            <button className={primaryButtonClass} type="submit">Search professionals</button>
          </div>
        </form>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-labelledby="practices-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="practices-heading" className="font-serif text-3xl">Choose a practice</h2>
          <Suspense fallback={<p className="text-sm text-muted">Loading the directory…</p>}>
            <ApprovedCount />
          </Suspense>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PROFESSION_TYPES.filter((item) => item.value !== "OTHER").map((item) => (
            <li key={item.slug}>
              <Link href={`/professionals/practice/${item.slug}`} className="block h-full rounded-3xl border border-line bg-card p-5 transition hover:border-forest/30">
                <h3 className="text-lg font-semibold">{item.plural}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-labelledby="featured-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="font-serif text-3xl">Professionals ready to take a request</h2>
            <p className="mt-2 text-muted">Approved profiles, with ratings from completed bookings.</p>
          </div>
          <Link href="/professionals" className="hidden text-sm font-semibold text-forest sm:inline">View all</Link>
        </div>
        <Suspense fallback={<div className="mt-5 h-48 animate-pulse rounded-3xl bg-line/70" />}>
          <Featured />
        </Suspense>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="font-serif text-3xl">How a booking works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.number} className="rounded-3xl bg-forest-deep p-5 text-paper">
              <p className="font-serif text-3xl text-brass-soft">{step.number}</p>
              <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-paper/75">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]" aria-labelledby="faq-heading">
        <div>
          <h2 id="faq-heading" className="font-serif text-3xl">Questions people ask first</h2>
          <div className="mt-4 divide-y divide-line rounded-3xl border border-line bg-card">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group px-5 py-4">
                <summary className="flex items-center justify-between gap-4 font-semibold">
                  {faq.question}
                  <span aria-hidden className="text-brass group-open:rotate-45">+</span>
                </summary>
                <p className="pt-3 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
        <aside className="rounded-[2rem] bg-forest p-6 text-paper sm:p-8">
          <h2 className="font-serif text-4xl">Practising as a CA or accountant?</h2>
          <p className="mt-3 leading-7 text-paper/80">
            Create a profile, upload your certificate, and submit it for review. Clients only see you after an admin accepts the file.
          </p>
          <Link href="/for-professionals" className={`${secondaryButtonClass} mt-6 bg-paper`}>
            See how to join
          </Link>
        </aside>
      </section>
    </>
  );
}

async function ApprovedCount() {
  let count = 0;
  let failed = false;
  try {
    count = await countApproved();
  } catch {
    failed = true;
  }
  if (failed) return null;
  return <p className="text-sm text-muted">{count} approved {count === 1 ? "profile" : "profiles"}</p>;
}

async function Featured() {
  let professionals: Awaited<ReturnType<typeof listFeatured>> = [];
  let failed = false;
  try {
    professionals = await listFeatured();
  } catch (error) {
    console.error(error);
    failed = true;
  }
  if (failed) {
    return <div className="mt-5"><Banner tone="warning">Profiles could not be loaded just now.</Banner></div>;
  }
  if (professionals.length === 0) {
    return <p className="mt-5 text-muted">Approved professionals will appear here.</p>;
  }
  return (
    <ul className="mt-5 grid gap-4 md:grid-cols-2">
      {professionals.map((professional) => (
        <li key={professional.id}>
          <ProfessionalCard professional={professional} />
        </li>
      ))}
    </ul>
  );
}
