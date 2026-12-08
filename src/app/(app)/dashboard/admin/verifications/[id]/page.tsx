import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageRole } from "@/lib/auth/current-user";
import { getProfessionalForAdmin } from "@/lib/services/admin.service";
import { AppError } from "@/lib/errors";
import { DOCUMENT_TYPES, professionByValue, VERIFICATION_LABELS } from "@/lib/constants";
import { formatNptDate } from "@/lib/format";
import { cardClass, secondaryButtonClass } from "@/lib/ui";
import { Badge, statusTone } from "@/components/ui/badge";
import { DocumentDecision, ProfileDecision } from "@/components/dashboard/admin-review";

export const instant = false;

export default async function VerificationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePageRole(["ADMIN"]);
  const { id } = await params;
  let detail;
  try {
    detail = await getProfessionalForAdmin(admin, id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
  const practice = detail.practice;
  return (
      <div className="grid gap-6">
        <Link href="/dashboard/admin/verifications" className="text-sm font-semibold text-forest">Back to verification</Link>
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusTone(practice.status)}>{VERIFICATION_LABELS[practice.status]}</Badge>
            <Badge>{professionByValue(practice.professionType)?.label}</Badge>
          </div>
          <h1 className="mt-3 font-serif text-4xl">{detail.name}</h1>
          <p className="mt-2 text-muted">{detail.email} · {detail.phone ?? "No phone"} · {practice.city}, {practice.state}</p>
          {detail.submittedAt ? <p className="text-sm text-muted">Submitted {formatNptDate(detail.submittedAt)}</p> : null}
        </header>
        <section className={`${cardClass} p-5`}>
          <h2 className="font-serif text-2xl">{practice.headline}</h2>
          <p className="mt-3 whitespace-pre-wrap leading-7">{practice.bio || "No introduction yet."}</p>
          <p className="mt-3 text-sm text-muted">Membership: {practice.membershipNumber || "Not provided"} · Firm: {practice.firmName || "Not provided"}</p>
        </section>
        <section className="grid gap-3">
          <h2 className="font-serif text-2xl">Documents</h2>
          {practice.documents.length === 0 ? <p className="text-sm text-muted">No files uploaded.</p> : null}
          {practice.documents.map((document) => (
            <article key={document.id} className={`${cardClass} grid gap-3 p-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{document.fileName}</p>
                  <p className="text-sm text-muted">{DOCUMENT_TYPES.find((item) => item.value === document.type)?.label} · {formatNptDate(document.createdAt)}</p>
                </div>
                <Badge tone={statusTone(document.status)}>{document.status}</Badge>
              </div>
              <a className={secondaryButtonClass} href={`/api/documents/${document.id}`} target="_blank" rel="noreferrer">Open file</a>
              <DocumentDecision document={document} />
            </article>
          ))}
        </section>
        <ProfileDecision professionalId={practice.id} />
      </div>
  );
}
