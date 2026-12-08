import type { Metadata } from "next";
import { Suspense } from "react";
import { safeNextPath, firstParam } from "@/lib/format";
import { cardClass } from "@/lib/ui";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to KharchaWise Experts to manage bookings or your professional profile.",
  robots: { index: false, follow: false },
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-16">
      <section className="rounded-[2rem] bg-forest-deep p-8 text-paper">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brass-soft">KharchaWise Experts</p>
        <h1 className="mt-4 font-serif text-5xl">Sign in to your account</h1>
        <p className="mt-4 max-w-md leading-7 text-paper/75">
          Clients manage booking requests. Professionals update their practice and reply to new work. Admins review documents.
        </p>
        <p className="mt-8 max-w-md text-sm leading-6 text-paper/75">
          Sign in with the email and password you registered. The hosted directory starts empty, so create an account if you do not have one yet.
        </p>
      </section>
      <section className={`${cardClass} p-6 sm:p-8`}>
        <h2 className="font-serif text-3xl">Welcome back</h2>
        <div className="mt-6">
          <Suspense fallback={<p className="text-sm text-muted">Loading the form…</p>}>
            <LoginGate searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return <LoginForm nextPath={safeNextPath(firstParam(params.next))} />;
}
