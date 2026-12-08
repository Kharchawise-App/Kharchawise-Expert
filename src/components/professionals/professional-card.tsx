import Link from "next/link";
import { availabilityLabel, professionByValue } from "@/lib/constants";
import { formatNpr, formatRating } from "@/lib/format";
import type { ProfessionalSummary } from "@/lib/types";
import { cardClass } from "@/lib/ui";
import { Avatar } from "@/components/ui/avatar";

export function ProfessionalCard({ professional }: { professional: ProfessionalSummary }) {
  const profession = professionByValue(professional.professionType)?.label ?? "Professional";

  return (
    <Link
      href={`/professionals/${professional.slug}`}
      className={`${cardClass} group flex h-full flex-col p-5 transition hover:border-forest/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}
    >
      <div className="flex items-start gap-3">
        <Avatar name={professional.name} />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold tracking-tight group-hover:text-forest">
            {professional.name}
          </h2>
          <p className="text-sm text-muted">
            {profession} · {professional.city}
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-ink">{professional.headline}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {professional.specializations.slice(0, 3).map((item) => (
          <li key={item} className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-forest">
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4 text-sm">
        <div>
          <p className="font-semibold">
            {professional.reviewCount > 0
              ? `${formatRating(professional.ratingAverage)} · ${professional.reviewCount} review${professional.reviewCount === 1 ? "" : "s"}`
              : "New on KharchaWise"}
          </p>
          <p className="text-muted">
            {professional.experienceYears} years · {availabilityLabel(professional.availability)}
          </p>
        </div>
        <p className="text-right font-semibold text-forest">
          {professional.startingPrice != null ? `From ${formatNpr(professional.startingPrice)}` : "Fee on request"}
        </p>
      </div>
    </Link>
  );
}
