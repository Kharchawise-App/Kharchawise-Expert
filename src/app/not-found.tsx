import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { primaryButtonClass } from "@/lib/ui";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brass">404</p>
        <h1 className="mt-3 font-serif text-5xl">That page is not on the books.</h1>
        <p className="mt-4 text-lg text-muted">The link may be old, or the professional is not listed yet.</p>
        <Link href="/professionals" className={`${primaryButtonClass} mt-8`}>
          Browse professionals
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
