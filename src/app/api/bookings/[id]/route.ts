import { requireActor } from "@/lib/auth/current-user";
import { updateBooking } from "@/lib/services/booking.service";
import { readJson, route } from "@/lib/errors";
import { bookingActionSchema } from "@/lib/validators";

export const PATCH = route(async (request, context) => {
  const actor = await requireActor();
  const { id } = await context.params;
  const booking = await updateBooking(actor, id, bookingActionSchema.parse(await readJson(request)));
  return { booking };
});
