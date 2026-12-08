import Link from "next/link";

export function Logo({ tone = "ink" }: { tone?: "ink" | "paper" }) {
  const text = tone === "paper" ? "text-paper" : "text-ink";
  const mark = tone === "paper" ? "bg-brass text-forest-deep" : "bg-forest text-paper";

  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${text}`}>
      <span className={`grid size-9 place-items-center rounded-xl text-sm font-semibold ${mark}`} aria-hidden>
        K
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">KharchaWise</span>
        <span className={`block text-xs ${tone === "paper" ? "text-paper/75" : "text-muted"}`}>Experts</span>
      </span>
    </Link>
  );
}
