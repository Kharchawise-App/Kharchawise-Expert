import { profileSchema } from "@/lib/validators";
import { getOwnPractice, updatePractice } from "@/lib/services/professional.service";
import { requireActor } from "@/lib/auth/current-user";
import { readJson, route } from "@/lib/errors";

export const GET = route(async () => {
  const actor = await requireActor();
  return { practice: await getOwnPractice(actor) };
});

export const PATCH = route(async (request) => {
  const actor = await requireActor();
  const input = profileSchema.parse(await readJson(request));
  return { practice: await updatePractice(actor, input) };
});
