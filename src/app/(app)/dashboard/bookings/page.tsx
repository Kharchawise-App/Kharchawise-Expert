import Link from "next/link";
import { requirePageUser } from "@/lib/auth/current-user";
import { listBookingsForActor } from "@/lib/services/booking.service";
import { BOOKING_LABELS } from "@/lib/constants";
import { firstParam, formatNpr, formatNpt } from "@/lib/format";
import { cardClass } from "@/lib/ui";
import { Badge, statusTone } from "@/components/ui/badge";
import { Banner } from "@/components/ui/banner";
import { BookingActions } from "@/components/dashboard/booking-actions";

export const instant = false;

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePageUser();
  const params = await searchParams;
  const notice = firstParam(params.notice);
  const bookings = await listBookingsForActor(user);

  return (
    <div className="grid gap-4">
      <header>
        <h1 className="font-serif text-4xl">{user.role === "CLIENT" ? "Your bookings" : "Booking requests"}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          {user.role === "CLIENT"
            ? "A request is confirmed only after the professional accepts it."
            : "Accept a request when you can take the work, or decline it with a short note."}
        </p>
      </header>
      {notice === "requested" ? <Banner tone="success">Your booking request was sent. The professional can now accept or decline it.</Banner> : null}
      {bookings.length === 0 ? (
        <p className={`${cardClass} px-5 py-10 text-center text-muted`}>
          Nothing here yet. {user.role === "CLIENT" ? <Link className="font-semibold text-forest" href="/professionals">Find a professional</Link> : "New client requests will show up in this list."}
        </p>
      ) : null}
      <ul className="grid gap-4">
        {bookings.map((booking) => (
          <li key={booking.id} className={`${cardClass} p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-brass">{booking.reference}</p>
                <h2 className="mt-1 text-xl font-semibold">
                  {booking.counterpartSlug ? (
                    <Link href={`/professionals/${booking.counterpartSlug}`}>{booking.counterpartName}</Link>
                  ) : (
                    booking.counterpartName
                  )}
                </h2>
                <p className="text-sm text-muted">{booking.counterpartMeta}</p>
              </div>
              <Badge tone={statusTone(booking.status)}>{BOOKING_LABELS[booking.status]}</Badge>
            </div>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted">When</dt>
                <dd className="font-medium">{formatNpt(booking.scheduledAt)} NPT</dd>
              </div>
              <div>
                <dt className="text-muted">Service</dt>
                <dd className="font-medium">{booking.serviceName}</dd>
              </div>
              <div>
                <dt className="text-muted">Fee shown</dt>
                <dd className="font-medium">{booking.price != null ? formatNpr(booking.price) : "To be confirmed"}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm leading-6">{booking.message}</p>
            {booking.statusNote ? <p className="mt-2 text-sm text-muted">Note: {booking.statusNote}</p> : null}
            {booking.review ? (
              <p className="mt-3 rounded-2xl bg-paper px-3 py-2 text-sm">Review: {booking.review.rating}/5 — {booking.review.comment}</p>
            ) : null}
            <BookingActions booking={booking} />
          </li>
        ))}
      </ul>
    </div>
  );
}
