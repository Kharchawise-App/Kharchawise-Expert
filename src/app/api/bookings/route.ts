import { requireActor } from "@/lib/auth/current-user";
import { createBooking, listBookingsForActor } from "@/lib/services/booking.service";
import { readJson, route } from "@/lib/errors";
import { bookingSchema } from "@/lib/validators";

export const GET = route(async () => {
  const actor = await requireActor();
  return { bookings: await listBookingsForActor(actor) };
});

export const POST = route(async (request) => {
  const actor = await requireActor();
  return { booking: await createBooking(actor, bookingSchema.parse(await readJson(request))) };
});
