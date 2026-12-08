import { requireActor } from "@/lib/auth/current-user";
import { decideDocument } from "@/lib/services/admin.service";
import { readJson, route } from "@/lib/errors";
import { documentDecisionSchema } from "@/lib/validators";

export const PATCH = route(async (request, context) => {
  const actor = await requireActor();
  const { id } = await context.params;
  return decideDocument(actor, id, documentDecisionSchema.parse(await readJson(request)));
});
