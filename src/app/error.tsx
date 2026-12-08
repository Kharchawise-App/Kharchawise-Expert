"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl">Something went wrong</h1>
      <p className="mt-3 text-muted">Please try again. If it keeps happening, come back in a few minutes.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-paper">
        Try again
      </button>
    </main>
  );
}
