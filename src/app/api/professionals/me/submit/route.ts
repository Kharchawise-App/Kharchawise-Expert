import { requireActor } from "@/lib/auth/current-user";
import { submitForReview } from "@/lib/services/professional.service";
import { route } from "@/lib/errors";

export const POST = route(async () => {
  const actor = await requireActor();
  return { practice: await submitForReview(actor) };
});
