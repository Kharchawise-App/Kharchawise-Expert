"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/client-api";
import { formatDuration, formatNpr, nptInputValue } from "@/lib/format";
import type { PublicService } from "@/lib/types";
import { cardClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export function SignInToBook({ slug, price }: { slug: string; price: number | null }) {
  const next = `/professionals/${slug}`;
  return (
    <section className={`${cardClass} p-5`}>
      <p className="text-sm font-semibold text-brass">Request a booking</p>
      <p className="mt-2 font-serif text-3xl">{price != null ? formatNpr(price) : "Fee on request"}</p>
      <p className="mt-2 text-sm leading-6 text-muted">Sign in with a client account to choose a service and send a time.</p>
      <div className="mt-4 grid gap-2">
        <Link href={`/login?next=${encodeURIComponent(next)}`} className={primaryButtonClass}>Sign in to book</Link>
        <Link href={`/register?next=${encodeURIComponent(next)}`} className={secondaryButtonClass}>Create a client account</Link>
      </div>
    </section>
  );
}

export function RoleNotice() {
  return (
    <section className={`${cardClass} p-5 text-sm leading-6 text-muted`}>
      Booking requests are sent from a client account. Sign out and use a client login if you want to book someone else.
    </section>
  );
}

export function BookingForm({
  professionalId,
  services,
}: {
  professionalId: string;
  services: PublicService[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await api("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          professionalId,
          serviceId: form.get("serviceId"),
          scheduledAt: form.get("scheduledAt"),
          message: form.get("message"),
        }),
      });
      router.push("/dashboard/bookings?notice=requested");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Please try again.");
      setPending(false);
    }
  }

  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="font-serif text-2xl">Request a time</h2>
      <p className="mt-1 text-sm leading-6 text-muted">Times are in Nepal Time. The professional confirms before it is booked.</p>
      <form onSubmit={onSubmit} className="mt-4 grid gap-3">
        {error ? <p role="alert" className="rounded-2xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        <div>
          <label htmlFor="serviceId" className="mb-1.5 block text-sm font-medium">Service</label>
          <select id="serviceId" name="serviceId" className={inputClass} defaultValue={services[0]?.id ?? ""}>
            {services.length === 0 ? <option value="">General consultation</option> : null}
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} · {formatNpr(service.price)} · {formatDuration(service.durationMinutes)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="scheduledAt" className="mb-1.5 block text-sm font-medium">Date and time (Nepal Time)</label>
          <input
            id="scheduledAt"
            name="scheduledAt"
            type="datetime-local"
            required
            className={inputClass}
            onFocus={(event) => {
              event.currentTarget.min = nptInputValue(new Date(Date.now() + 60 * 60 * 1000));
            }}
          />
        </div>
        <div>
          <label htmlFor="message" className="mb-1.5 block text-sm font-medium">What do you need help with?</label>
          <textarea id="message" name="message" required minLength={10} rows={4} className={inputClass} placeholder="Example: I need last quarter's VAT return checked for a trading firm in Kathmandu." />
        </div>
        <button className={primaryButtonClass} type="submit" disabled={pending}>
          {pending ? "Sending request…" : "Send booking request"}
        </button>
      </form>
    </section>
  );
}
