import Link from "next/link";
import { requirePageRole } from "@/lib/auth/current-user";
import { listAdminProfessionals } from "@/lib/services/admin.service";
import { professionByValue, VERIFICATION_LABELS } from "@/lib/constants";
import { firstParam, formatNptDate } from "@/lib/format";
import { cardClass, secondaryButtonClass } from "@/lib/ui";
import { Badge, statusTone } from "@/components/ui/badge";

export const instant = false;

const filters = ["PENDING", "APPROVED", "REJECTED", "DRAFT", "SUSPENDED", ""];

export default async function VerificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requirePageRole(["ADMIN"]);
  const status = firstParam((await searchParams).status);
  const rows = await listAdminProfessionals(admin, filters.includes(status) ? status : undefined);

  return (
    <div>
      <h1 className="font-serif text-4xl">Verification</h1>
      <p className="mt-2 text-muted">Open a profile to read the documents and approve or send it back.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((item) => (
          <Link
            key={item || "all"}
            href={item ? `/dashboard/admin/verifications?status=${item}` : "/dashboard/admin/verifications"}
            className={`rounded-full px-3 py-2 text-sm font-semibold ${status === item ? "bg-forest text-paper" : "bg-white text-ink"}`}
          >
            {item ? VERIFICATION_LABELS[item] : "All"}
          </Link>
        ))}
      </div>
      <ul className="mt-5 grid gap-3">
        {rows.length === 0 ? <li className="text-sm text-muted">No profiles in this view.</li> : null}
        {rows.map((row) => (
          <li key={row.id} className={`${cardClass} flex flex-wrap items-center justify-between gap-3 p-4`}>
            <div>
              <p className="font-semibold">{row.name}</p>
              <p className="text-sm text-muted">
                {professionByValue(row.professionType)?.label} · {row.city}
                {row.submittedAt ? ` · Submitted ${formatNptDate(row.submittedAt)}` : ""}
              </p>
              <p className="text-sm text-muted">{row.email} · {row.phone ?? "No phone"} · {row.pendingDocuments} file{row.pendingDocuments === 1 ? "" : "s"} waiting</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={statusTone(row.status)}>{VERIFICATION_LABELS[row.status]}</Badge>
              <Link href={`/dashboard/admin/verifications/${row.id}`} className={secondaryButtonClass}>Open</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
