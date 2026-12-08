"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/client-api";
import { dangerButtonClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import type { BookingView } from "@/lib/types";

export function BookingActions({ booking }: { booking: BookingView }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  async function act(action: "accept" | "decline" | "cancel" | "complete") {
    setPending(action);
    setError(null);
    try {
      await api(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        body: JSON.stringify({ action, note }),
      });
      setNote("");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Please try again.");
    } finally {
      setPending(null);
    }
  }

  async function review(event: React.FormEvent) {
    event.preventDefault();
    setPending("review");
    setError(null);
    try {
      await api("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.id, rating, comment }),
      });
      router.refresh();
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Please try again.");
    } finally {
      setPending(null);
    }
  }

  if (booking.actions.length === 0) return null;

  return (
    <div className="mt-4 grid gap-3">
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      {booking.actions.some((action) => action === "decline" || action === "cancel") ? (
        <label className="text-sm">
          <span className="mb-1.5 block font-medium">Note for a decline or cancellation</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} placeholder="A short reason helps the other person." />
        </label>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {booking.actions.includes("accept") ? (
          <button type="button" className={primaryButtonClass} disabled={pending !== null} onClick={() => act("accept")}>
            {pending === "accept" ? "Saving…" : "Accept"}
          </button>
        ) : null}
        {booking.actions.includes("decline") ? (
          <button type="button" className={dangerButtonClass} disabled={pending !== null} onClick={() => act("decline")}>
            {pending === "decline" ? "Saving…" : "Decline"}
          </button>
        ) : null}
        {booking.actions.includes("complete") ? (
          <button type="button" className={primaryButtonClass} disabled={pending !== null} onClick={() => act("complete")}>
            {pending === "complete" ? "Saving…" : "Mark complete"}
          </button>
        ) : null}
        {booking.actions.includes("cancel") ? (
          <button type="button" className={secondaryButtonClass} disabled={pending !== null} onClick={() => act("cancel")}>
            {pending === "cancel" ? "Saving…" : "Cancel request"}
          </button>
        ) : null}
      </div>
      {booking.actions.includes("review") ? (
        <form onSubmit={review} className="grid gap-2 rounded-2xl bg-paper p-3">
          <label className="text-sm font-medium" htmlFor={`rating-${booking.id}`}>Rating</label>
          <select id={`rating-${booking.id}`} value={rating} onChange={(event) => setRating(event.target.value)} className={inputClass}>
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} out of 5</option>)}
          </select>
          <label className="text-sm font-medium" htmlFor={`comment-${booking.id}`}>Comment</label>
          <textarea id={`comment-${booking.id}`} required minLength={8} value={comment} onChange={(event) => setComment(event.target.value)} className={inputClass} rows={3} />
          <button className={primaryButtonClass} disabled={pending !== null} type="submit">
            {pending === "review" ? "Saving…" : "Publish review"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
