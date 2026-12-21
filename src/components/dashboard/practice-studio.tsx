"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AVAILABILITY_OPTIONS,
  DOCUMENT_TYPES,
  LANGUAGES,
  PROFESSION_TYPES,
  SPECIALIZATIONS,
  STATES,
  VERIFICATION_LABELS,
} from "@/lib/constants";
import { ApiError, api } from "@/lib/client-api";
import { formatDuration, formatNpr, formatNptDate } from "@/lib/format";
import type { PracticeData, PracticeQualification } from "@/lib/types";
import { cardClass, dangerButtonClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { Banner } from "@/components/ui/banner";
import { Badge, statusTone } from "@/components/ui/badge";

export function PracticeStudio({ initial }: { initial: PracticeData }) {
  const [practice, setPractice] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const checks = [
    { ok: practice.bio.trim().length >= 80, label: "Introduction of at least a short paragraph" },
    { ok: practice.specializations.length > 0, label: "At least one specialisation" },
    { ok: practice.qualifications.some((item) => item.title && item.institution && item.year), label: "At least one qualification" },
    { ok: practice.services.length > 0, label: "At least one service with a fee" },
    { ok: practice.documents.length > 0, label: "A licence, certificate, or membership file (optional)", optional: true },
  ];

  async function run(label: string, task: () => Promise<{ practice: PracticeData }>, success: string) {
    setPending(label);
    setError(null);
    setMessage(null);
    try {
      const result = await task();
      setPractice(result.practice);
      setMessage(success);
      return true;
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Please try again.");
      return false;
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="grid gap-6">
      <section className={`${cardClass} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-brass">Profile status</p>
            <h1 className="mt-1 font-serif text-4xl">My practice</h1>
          </div>
          <Badge tone={statusTone(practice.status)}>{VERIFICATION_LABELS[practice.status] ?? practice.status}</Badge>
        </div>
        <div className="mt-4">
          {practice.status === "APPROVED" ? (
            <Banner tone="success">
              Your profile is live. <Link className="font-semibold underline" href={`/professionals/${practice.slug}`}>View public profile</Link>
            </Banner>
          ) : null}
          {practice.status === "PENDING" ? (
            <Banner tone="warning">An admin is reviewing your profile and documents. You can still update details.</Banner>
          ) : null}
          {practice.status === "REJECTED" ? (
            <Banner tone="danger">Needs a change before it can go live. {practice.rejectionReason}</Banner>
          ) : null}
          {practice.status === "SUSPENDED" ? (
            <Banner tone="danger">This profile is paused. {practice.rejectionReason}</Banner>
          ) : null}
          {practice.status === "DRAFT" ? (
            <Banner>Finish the checklist, then submit the profile for review.</Banner>
          ) : null}
        </div>
        <ul className="mt-4 grid gap-2 text-sm">
          {checks.map((check) => (
            <li key={check.label} className={check.ok ? "text-ok" : "text-muted"}>
              {check.ok ? "Done" : "optional" in check ? "Optional" : "Still needed"} · {check.label}
            </li>
          ))}
        </ul>
      </section>

      {message ? <Banner tone="success">{message}</Banner> : null}
      {error ? <Banner tone="danger">{error}</Banner> : null}

      <ProfileForm
        practice={practice}
        pending={pending === "profile"}
        onSave={(body) => run("profile", () => api("/api/professionals/me", { method: "PATCH", body: JSON.stringify(body) }), "Profile saved.")}
      />
      <ServiceManager
        practice={practice}
        pending={pending}
        onChange={(task, success) => run("service", task, success)}
      />
      <DocumentManager
        practice={practice}
        pending={pending === "document"}
        onChange={(task, success) => run("document", task, success)}
      />

      {practice.status !== "APPROVED" && practice.status !== "SUSPENDED" ? (
        <section className={`${cardClass} p-5`}>
          <h2 className="font-serif text-2xl">Submit for review</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            An admin reviews the profile, and any uploaded documents, before it appears in search.
          </p>
          <button
            type="button"
            className={`${primaryButtonClass} mt-4`}
            disabled={pending !== null || practice.status === "PENDING"}
            onClick={() => run("submit", () => api("/api/professionals/me/submit", { method: "POST" }), "Submitted for review.")}
          >
            {practice.status === "PENDING" ? "Already submitted" : pending === "submit" ? "Submitting…" : "Submit for review"}
          </button>
        </section>
      ) : null}
    </div>
  );
}

function ProfileForm({
  practice,
  pending,
  onSave,
}: {
  practice: PracticeData;
  pending: boolean;
  onSave: (body: Record<string, unknown>) => void;
}) {
  const [qualifications, setQualifications] = useState<PracticeQualification[]>(
    practice.qualifications.length
      ? practice.qualifications
      : [{ id: "new", title: "", institution: "", year: "", credentialId: "" }],
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const selected = (name: string) => form.getAll(name).map(String);
    onSave({
      professionType: form.get("professionType"),
      firmName: form.get("firmName"),
      membershipNumber: form.get("membershipNumber"),
      headline: form.get("headline"),
      bio: form.get("bio"),
      experienceYears: form.get("experienceYears"),
      city: form.get("city"),
      state: form.get("state"),
      consultationFee: form.get("consultationFee"),
      hourlyRate: form.get("hourlyRate"),
      availability: form.get("availability"),
      languages: selected("languages"),
      specializations: selected("specializations"),
      qualifications: qualifications.filter((item) => item.title || item.institution || item.year),
    });
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} grid gap-4 p-5 sm:p-6`}>
      <h2 className="font-serif text-2xl">Profile</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Labeled label="Profession" name="professionType">
          <select id="professionType" name="professionType" defaultValue={practice.professionType} className={inputClass}>
            {PROFESSION_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </Labeled>
        <Labeled label="Years of experience" name="experienceYears">
          <input id="experienceYears" name="experienceYears" type="number" min={0} max={60} defaultValue={practice.experienceYears} className={inputClass} />
        </Labeled>
        <Labeled label="Firm name" name="firmName">
          <input id="firmName" name="firmName" defaultValue={practice.firmName} className={inputClass} />
        </Labeled>
        <Labeled label="Membership number" name="membershipNumber">
          <input id="membershipNumber" name="membershipNumber" defaultValue={practice.membershipNumber} className={inputClass} />
        </Labeled>
      </div>
      <Labeled label="Headline" name="headline">
        <input id="headline" name="headline" required defaultValue={practice.headline} maxLength={140} className={inputClass} />
      </Labeled>
      <Labeled label="Introduction" name="bio" hint="Say who you help and what a first meeting covers.">
        <textarea id="bio" name="bio" rows={5} defaultValue={practice.bio} maxLength={2000} className={inputClass} />
      </Labeled>
      <div className="grid gap-4 sm:grid-cols-2">
        <Labeled label="City" name="city">
          <input id="city" name="city" required defaultValue={practice.city} className={inputClass} />
        </Labeled>
        <Labeled label="Province" name="state">
          <select id="state" name="state" defaultValue={practice.state} className={inputClass}>
            {STATES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Labeled>
        <Labeled label="Consultation fee (NPR)" name="consultationFee" hint="Leave blank if you only price individual services.">
          <input id="consultationFee" name="consultationFee" inputMode="numeric" defaultValue={practice.consultationFee} className={inputClass} />
        </Labeled>
        <Labeled label="Hourly rate (NPR)" name="hourlyRate">
          <input id="hourlyRate" name="hourlyRate" inputMode="numeric" defaultValue={practice.hourlyRate} className={inputClass} />
        </Labeled>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Availability</legend>
        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_OPTIONS.map((item) => (
            <label key={item.value} className="rounded-full border border-line bg-white px-3 py-2 text-sm">
              <input className="mr-2" type="radio" name="availability" value={item.value} defaultChecked={practice.availability === item.value} />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>
      <CheckGroup legend="Languages" name="languages" options={LANGUAGES} selected={practice.languages} />
      <CheckGroup legend="Specialisations" name="specializations" options={SPECIALIZATIONS} selected={practice.specializations} />
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium">Qualifications</legend>
        {qualifications.map((item, index) => (
          <div key={`${item.id}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3 sm:grid-cols-4">
            <input aria-label="Qualification" placeholder="CA, B.Com, CS" className={inputClass} value={item.title} onChange={(event) => updateRow(setQualifications, index, { title: event.target.value })} />
            <input aria-label="Institution" placeholder="Institution" className={inputClass} value={item.institution} onChange={(event) => updateRow(setQualifications, index, { institution: event.target.value })} />
            <input aria-label="Year" placeholder="Year" inputMode="numeric" className={inputClass} value={item.year} onChange={(event) => updateRow(setQualifications, index, { year: event.target.value })} />
            <input aria-label="Credential ID" placeholder="Membership no." className={inputClass} value={item.credentialId} onChange={(event) => updateRow(setQualifications, index, { credentialId: event.target.value })} />
          </div>
        ))}
        <button
          type="button"
          className={secondaryButtonClass}
          onClick={() => setQualifications((rows) => [...rows, { id: `new-${rows.length}`, title: "", institution: "", year: "", credentialId: "" }])}
        >
          Add qualification
        </button>
      </fieldset>
      <button className={primaryButtonClass} disabled={pending} type="submit">
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

function ServiceManager({
  practice,
  pending,
  onChange,
}: {
  practice: PracticeData;
  pending: string | null;
  onChange: (task: () => Promise<{ practice: PracticeData }>, success: string) => Promise<boolean>;
}) {
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void onChange(
      () => api("/api/services", {
        method: "POST",
        body: JSON.stringify({
          name: data.get("name"),
          description: data.get("description"),
          price: data.get("price"),
          durationMinutes: data.get("durationMinutes"),
        }),
      }),
      "Service added.",
    ).then((saved) => {
      if (saved) form.reset();
    });
  }

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="font-serif text-2xl">Services and fees</h2>
      <ul className="mt-4 grid gap-3">
        {practice.services.length === 0 ? <li className="text-sm text-muted">No services yet.</li> : null}
        {practice.services.map((service) => (
          <li key={service.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-line p-3">
            <div>
              <p className="font-semibold">{service.name}</p>
              <p className="text-sm text-muted">{service.description}</p>
              <p className="mt-1 text-sm font-semibold text-forest">{formatNpr(service.price)} · {formatDuration(service.durationMinutes)}</p>
            </div>
            <button
              type="button"
              className={dangerButtonClass}
              disabled={pending !== null}
              onClick={() => onChange(() => api(`/api/services/${service.id}`, { method: "DELETE" }), "Service removed.")}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} className="mt-4 grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="name" required placeholder="Service name" className={inputClass} aria-label="Service name" />
          <input name="price" required inputMode="numeric" placeholder="Fee in NPR" className={inputClass} aria-label="Fee" />
        </div>
        <textarea name="description" required minLength={10} rows={3} placeholder="What is included?" className={inputClass} aria-label="Service description" />
        <label className="text-sm font-medium" htmlFor="durationMinutes">Duration</label>
        <select id="durationMinutes" name="durationMinutes" className={inputClass} defaultValue="60">
          {[30, 45, 60, 90, 120].map((minutes) => <option key={minutes} value={minutes}>{formatDuration(minutes)}</option>)}
        </select>
        <button className={secondaryButtonClass} type="submit" disabled={pending !== null}>Add service</button>
      </form>
    </section>
  );
}

function DocumentManager({
  practice,
  pending,
  onChange,
}: {
  practice: PracticeData;
  pending: boolean;
  onChange: (task: () => Promise<{ practice: PracticeData }>, success: string) => Promise<boolean>;
}) {
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void onChange(() => api("/api/documents", { method: "POST", body: data }), "Document uploaded.").then((saved) => {
      if (saved) form.reset();
    });
  }

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="font-serif text-2xl">Licences and certificates</h2>
      <p className="mt-2 text-sm leading-6 text-muted">PDF, JPG, PNG, or WebP. Up to 4 MB. These files are visible to you and to admins, not to the public.</p>
      <ul className="mt-4 grid gap-3">
        {practice.documents.length === 0 ? <li className="text-sm text-muted">No documents uploaded yet.</li> : null}
        {practice.documents.map((document) => (
          <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-3">
            <div>
              <p className="font-semibold">{document.fileName}</p>
              <p className="text-sm text-muted">{DOCUMENT_TYPES.find((item) => item.value === document.type)?.label} · {formatNptDate(document.createdAt)}</p>
              {document.reviewNote ? <p className="text-sm text-danger">{document.reviewNote}</p> : null}
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={statusTone(document.status)}>{document.status === "PENDING" ? "In review" : document.status === "APPROVED" ? "Accepted" : "Needs a new file"}</Badge>
              <a className={secondaryButtonClass} href={`/api/documents/${document.id}`}>Open</a>
              {document.status !== "APPROVED" ? (
                <button type="button" className={dangerButtonClass} disabled={pending} onClick={() => onChange(() => api(`/api/documents/${document.id}`, { method: "DELETE" }), "Document removed.")}>
                  Remove
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="sr-only" htmlFor="document-type">Document type</label>
        <select id="document-type" name="type" className={inputClass} defaultValue="LICENSE">
          {DOCUMENT_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <input name="file" type="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className={inputClass} aria-label="Document file" />
        <button className={primaryButtonClass} disabled={pending} type="submit">{pending ? "Uploading…" : "Upload"}</button>
      </form>
    </section>
  );
}

function Labeled({ label, name, hint, children }: { label: string; name: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {hint ? <p className="mt-1.5 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

function CheckGroup({
  legend,
  name,
  options,
  selected,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  selected: string[];
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className="rounded-full border border-line bg-white px-3 py-2 text-sm">
            <input className="mr-2" type="checkbox" name={name} value={option} defaultChecked={selected.includes(option)} />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function updateRow(
  setRows: React.Dispatch<React.SetStateAction<PracticeQualification[]>>,
  index: number,
  patch: Partial<PracticeQualification>,
) {
  setRows((rows) => rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
}
