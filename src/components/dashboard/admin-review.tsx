"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/client-api";
import { dangerButtonClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import type { PracticeDocument } from "@/lib/types";

export function DocumentDecision({ document }: { document: PracticeDocument }) {
  const router = useRouter();
  const [note, setNote] = useState(document.reviewNote ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: "APPROVED" | "REJECTED") {
    setPending(true);
    setError(null);
    try {
      await api(`/api/admin/documents/${document.id}`, {
        method: "PATCH",
        body: JSON.stringify({ decision, note }),
      });
      router.refresh();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <label className="text-sm font-medium" htmlFor={`note-${document.id}`}>Note</label>
      <input id={`note-${document.id}`} value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} placeholder="Required if you ask for a new file" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButtonClass} disabled={pending} onClick={() => decide("APPROVED")}>Accept file</button>
        <button type="button" className={dangerButtonClass} disabled={pending} onClick={() => decide("REJECTED")}>Ask for a new file</button>
      </div>
    </div>
  );
}

export function ProfileDecision({ professionalId }: { professionalId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: "APPROVED" | "REJECTED" | "SUSPENDED") {
    setPending(true);
    setError(null);
    try {
      await api(`/api/admin/professionals/${professionalId}`, {
        method: "PATCH",
        body: JSON.stringify({ decision, note }),
      });
      router.refresh();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="grid gap-3 rounded-3xl border border-line bg-card p-5">
      <h2 className="font-serif text-2xl">Profile decision</h2>
      <p className="text-sm leading-6 text-muted">Accept every document before approving the profile. A rejection note is shown to the professional.</p>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      <label htmlFor="decision-note" className="text-sm font-medium">Note</label>
      <textarea id="decision-note" value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} rows={3} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButtonClass} disabled={pending} onClick={() => decide("APPROVED")}>Approve profile</button>
        <button type="button" className={secondaryButtonClass} disabled={pending} onClick={() => decide("REJECTED")}>Ask for changes</button>
        <button type="button" className={dangerButtonClass} disabled={pending} onClick={() => decide("SUSPENDED")}>Pause profile</button>
      </div>
    </section>
  );
}
