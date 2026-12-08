import { requireActor } from "@/lib/auth/current-user";
import { addReview } from "@/lib/services/booking.service";
import { readJson, route } from "@/lib/errors";
import { reviewSchema } from "@/lib/validators";

export const POST = route(async (request) => {
  const actor = await requireActor();
  return addReview(actor, reviewSchema.parse(await readJson(request)));
});
