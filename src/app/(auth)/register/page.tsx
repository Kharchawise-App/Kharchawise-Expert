import type { Metadata } from "next";
import { Suspense } from "react";
import { firstParam } from "@/lib/format";
import { cardClass } from "@/lib/ui";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Register as a client or as an accounting professional on KharchaWise Experts.",
  robots: { index: false, follow: false },
};

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:py-12">
      <section className="lg:sticky lg:top-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brass">Get started</p>
        <h1 className="mt-3 font-serif text-5xl">Create your KharchaWise account</h1>
        <p className="mt-4 leading-7 text-muted">
          Choose a client account to book someone, or a professional account to build a profile and upload your documents.
        </p>
      </section>
      <section className={`${cardClass} p-6 sm:p-8`}>
        <Suspense fallback={<p className="text-sm text-muted">Loading the form…</p>}>
          <RegisterGate searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}

async function RegisterGate({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const role = firstParam(params.role) === "professional" ? "PROFESSIONAL" : "CLIENT";
  return <RegisterForm initialRole={role} />;
}
