"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CITIES, PROFESSION_TYPES, STATES } from "@/lib/constants";
import { ApiError, api } from "@/lib/client-api";
import { inputClass, primaryButtonClass } from "@/lib/ui";

export function RegisterForm({ initialRole }: { initialRole: "CLIENT" | "PROFESSIONAL" }) {
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [city, setCity] = useState("");
  const [state, setState] = useState("");

  const knownCity = useMemo(
    () => CITIES.find((item) => item.name.toLowerCase() === city.trim().toLowerCase()),
    [city],
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFields({});
    const form = new FormData(event.currentTarget);
    const payload: Record<string, string> = {
      role,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    if (role === "PROFESSIONAL") {
      payload.professionType = String(form.get("professionType") ?? "");
      payload.city = String(form.get("city") ?? "");
      payload.state = String(form.get("state") ?? "");
      payload.headline = String(form.get("headline") ?? "");
    }

    try {
      const result = await api<{ redirectTo: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      window.location.href = result.redirectTo;
    } catch (reason) {
      if (reason instanceof ApiError) {
        setError(reason.message);
        setFields(reason.fields ?? {});
      } else {
        setError("Please try again.");
      }
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">I am joining as</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            ["CLIENT", "A client"],
            ["PROFESSIONAL", "A professional"],
          ].map(([value, label]) => (
            <label key={value} className={`cursor-pointer rounded-2xl border px-3 py-3 text-sm font-semibold ${role === value ? "border-forest bg-forest/5 text-forest" : "border-line bg-white"}`}>
              <input
                className="sr-only"
                type="radio"
                name="role-choice"
                checked={role === value}
                onChange={() => setRole(value as "CLIENT" | "PROFESSIONAL")}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {error ? <p role="alert" className="rounded-2xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}

      <Field label="Full name" name="name" error={fields.name}>
        <input id="name" name="name" autoComplete="name" required className={inputClass} />
      </Field>
      <Field label="Email" name="email" error={fields.email}>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Phone" name="phone" error={fields.phone} hint="Used for booking updates. It is not shown on your public profile.">
        <input id="phone" name="phone" type="tel" autoComplete="tel" required className={inputClass} placeholder="98XXXXXXXX" />
      </Field>
      <Field label="Password" name="password" error={fields.password} hint="At least 8 characters, with a letter and a number.">
        <input id="password" name="password" type="password" autoComplete="new-password" required className={inputClass} />
      </Field>

      {role === "PROFESSIONAL" ? (
        <>
          <Field label="Profession" name="professionType" error={fields.professionType}>
            <select id="professionType" name="professionType" className={inputClass} defaultValue="CHARTERED_ACCOUNTANT">
              {PROFESSION_TYPES.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" name="city" error={fields.city}>
              <input
                id="city"
                name="city"
                list="register-cities"
                required
                className={inputClass}
                value={city}
                onChange={(event) => {
                  const next = event.target.value;
                  setCity(next);
                  const match = CITIES.find((item) => item.name.toLowerCase() === next.trim().toLowerCase());
                  if (match) setState(match.state);
                }}
              />
              <datalist id="register-cities">
                {CITIES.map((item) => <option key={item.slug} value={item.name} />)}
              </datalist>
            </Field>
            <Field label="Province" name="state" error={fields.state}>
              <select
                id="state"
                name="state"
                required
                className={inputClass}
                value={state || knownCity?.state || ""}
                onChange={(event) => setState(event.target.value)}
              >
                <option value="">Choose a province</option>
                {STATES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Headline" name="headline" error={fields.headline} hint="One line clients will see first. Example: VAT and income-tax support for firms in Kathmandu.">
            <input id="headline" name="headline" required className={inputClass} maxLength={140} />
          </Field>
        </>
      ) : null}

      <button className={primaryButtonClass} disabled={pending} type="submit">
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="text-sm text-muted">
        Already registered? <Link className="font-semibold text-forest" href="/login">Sign in</Link>
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {hint ? <p className="mt-1.5 text-sm text-muted">{hint}</p> : null}
      {error ? <p className="mt-1.5 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
