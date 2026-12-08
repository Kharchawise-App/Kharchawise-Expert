import type { Metadata } from "next";
import Link from "next/link";
import { primaryButtonClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Join as a CA, accountant, or tax consultant",
  description:
    "Create a KharchaWise Experts profile, upload your licence or certificate, and receive booking requests after an admin review.",
  alternates: { canonical: "/for-professionals" },
};

const points = [
  {
    title: "Create the practice profile",
    text: "Add your profession, city, languages, qualifications, and a short introduction clients can understand.",
  },
  {
    title: "List services with fees",
    text: "Name the work, say what is included, and set a rupee fee and duration. Clients see this before they write to you.",
  },
  {
    title: "Upload proof and submit",
    text: "Add a licence, certificate, or membership file. An admin reviews it. Your profile stays hidden until it is approved.",
  },
  {
    title: "Reply to requests",
    text: "Accept, decline, or complete bookings from your dashboard. Clients get a status they can follow.",
  },
];

export default function ForProfessionalsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brass">For professionals</p>
      <h1 className="mt-3 font-serif text-5xl">List your practice after a document check.</h1>
      <p className="mt-4 text-lg leading-8 text-muted">
        KharchaWise Experts is for Chartered Accountants, accountants, tax consultants, auditors, company secretaries, and VAT practitioners in Nepal who want a clear way to take client requests.
      </p>
      <ol className="mt-8 grid gap-4">
        {points.map((point, index) => (
          <li key={point.title} className="rounded-3xl border border-line bg-card p-5">
            <p className="text-sm font-semibold text-brass">Step {index + 1}</p>
            <h2 className="mt-1 text-2xl font-semibold">{point.title}</h2>
            <p className="mt-2 leading-7 text-muted">{point.text}</p>
          </li>
        ))}
      </ol>
      <Link href="/register?role=professional" className={`${primaryButtonClass} mt-8`}>
        Create a professional account
      </Link>
    </div>
  );
}
