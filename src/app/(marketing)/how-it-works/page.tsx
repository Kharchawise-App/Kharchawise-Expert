import type { Metadata } from "next";
import Link from "next/link";
import { STEPS } from "@/lib/content";
import { primaryButtonClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "How booking an accountant works",
  description:
    "See how KharchaWise Experts checks professional documents, shows fees, and tracks a booking from request to completion.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brass">For clients</p>
      <h1 className="mt-3 font-serif text-5xl">How a booking works</h1>
      <p className="mt-4 text-lg leading-8 text-muted">
        You can browse without an account. Sending a request needs a free client login so the professional knows who to reply to.
      </p>
      <ol className="mt-8 grid gap-4">
        {STEPS.map((step) => (
          <li key={step.number} className="rounded-3xl border border-line bg-card p-5">
            <p className="font-serif text-2xl text-brass">{step.number}</p>
            <h2 className="mt-2 text-2xl font-semibold">{step.title}</h2>
            <p className="mt-2 leading-7 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
      <section className="mt-8">
        <h2 className="font-serif text-3xl">What “documents reviewed” means</h2>
        <p className="mt-3 leading-7 text-muted">
          Before a profile is public, the professional uploads a licence, certificate, or membership document. A KharchaWise admin opens the file and accepts it, asks for a replacement, or holds the profile. Clients do not see the file itself.
        </p>
      </section>
      <Link href="/professionals" className={`${primaryButtonClass} mt-8`}>
        Browse professionals
      </Link>
    </div>
  );
}
