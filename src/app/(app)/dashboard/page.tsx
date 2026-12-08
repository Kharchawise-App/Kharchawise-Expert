import Link from "next/link";
import { requirePageUser } from "@/lib/auth/current-user";
import { listBookingsForActor } from "@/lib/services/booking.service";
import { getOwnPractice } from "@/lib/services/professional.service";
import { adminOverview } from "@/lib/services/admin.service";
import { BOOKING_LABELS, professionByValue, VERIFICATION_LABELS } from "@/lib/constants";
import { formatNpt } from "@/lib/format";
import { cardClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { Badge, statusTone } from "@/components/ui/badge";

export const instant = false;

export default async function DashboardPage() {
  const user = await requirePageUser();

  if (user.role === "ADMIN") {
    const overview = await adminOverview();
    return (
      <div className="grid gap-6">
        <header>
          <h1 className="font-serif text-4xl">Admin overview</h1>
          <p className="mt-2 text-muted">Review new professionals, documents, clients, and bookings.</p>
        </header>
        <dl className="grid gap-3 sm:grid-cols-4">
          {[
            ["Professionals", overview.professionals],
            ["Waiting for review", overview.pending],
            ["Clients", overview.clients],
            ["Bookings", overview.bookings],
          ].map(([label, value]) => (
            <div key={String(label)} className={`${cardClass} p-4`}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-serif text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">Waiting for review</h2>
            <Link href="/dashboard/admin/verifications" className="text-sm font-semibold text-forest">Open queue</Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {overview.recentPending.length === 0 ? <li className="py-3 text-sm text-muted">No profiles are waiting.</li> : null}
            {overview.recentPending.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted">{item.city} · {item.pendingDocuments} file{item.pendingDocuments === 1 ? "" : "s"} waiting</p>
                </div>
                <Link href={`/dashboard/admin/verifications/${item.id}`} className={secondaryButtonClass}>Review</Link>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${cardClass} p-5`}>
          <h2 className="font-serif text-2xl">Notification log</h2>
          <p className="mt-1 text-sm text-muted">Booking and registration emails are sent from Kharchawise and routed to {process.env.EMAIL_ROUTE_ADDRESS || "support@kharchawise.com"}. If delivery fails, the message stays in this log.</p>
          <ul className="mt-4 grid gap-3">
            {overview.notifications.map((item) => (
              <li key={item.id} className="rounded-2xl border border-line px-3 py-3 text-sm">
                <p className="font-semibold">{item.subject}</p>
                <p className="text-muted">{item.toEmail} · {item.sent ? "Sent" : "Saved, not emailed"}</p>
                {item.error ? <p className="text-warn">{item.error}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  if (user.role === "PROFESSIONAL") {
    const practice = await getOwnPractice(user);
    const bookings = await listBookingsForActor(user);
    const waiting = bookings.filter((booking) => booking.status === "REQUESTED");
    return (
      <div className="grid gap-6">
        <header>
          <h1 className="font-serif text-4xl">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-muted">{professionByValue(practice.professionType)?.label} · {practice.city}</p>
        </header>
        <section className={`${cardClass} p-5`}>
          <Badge tone={statusTone(practice.status)}>{VERIFICATION_LABELS[practice.status]}</Badge>
          <p className="mt-3 leading-7">
            {practice.status === "APPROVED"
              ? "Your profile is visible in the directory."
              : "Finish your practice details and submit them before clients can find you."}
          </p>
          <Link href="/dashboard/practice" className={`${primaryButtonClass} mt-4`}>Open my practice</Link>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Requests waiting for you</h2>
          <ul className="mt-3 grid gap-3">
            {waiting.length === 0 ? <li className="text-sm text-muted">No new requests.</li> : null}
            {waiting.slice(0, 3).map((booking) => (
              <li key={booking.id} className={`${cardClass} p-4`}>
                <p className="font-semibold">{booking.reference} · {booking.counterpartName}</p>
                <p className="text-sm text-muted">{formatNpt(booking.scheduledAt)} NPT</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  const bookings = await listBookingsForActor(user);
  return (
    <div className="grid gap-6">
      <header>
        <h1 className="font-serif text-4xl">Hello, {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-muted">Track requests and find another professional when you need one.</p>
      </header>
      <Link href="/professionals" className={primaryButtonClass}>Find a professional</Link>
      <section>
        <h2 className="font-serif text-2xl">Recent bookings</h2>
        <ul className="mt-3 grid gap-3">
          {bookings.length === 0 ? <li className="text-sm text-muted">You have not sent a request yet.</li> : null}
          {bookings.slice(0, 4).map((booking) => (
            <li key={booking.id} className={`${cardClass} p-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{booking.counterpartName}</p>
                <Badge tone={statusTone(booking.status)}>{BOOKING_LABELS[booking.status]}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted">{booking.reference} · {formatNpt(booking.scheduledAt)} NPT</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
