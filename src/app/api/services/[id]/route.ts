import { requireActor } from "@/lib/auth/current-user";
import { removeService, updateService } from "@/lib/services/professional.service";
import { readJson, route } from "@/lib/errors";
import { serviceSchema } from "@/lib/validators";

export const PATCH = route(async (request, context) => {
  const actor = await requireActor();
  const { id } = await context.params;
  const input = serviceSchema.parse(await readJson(request));
  return { practice: await updateService(actor, id, input) };
});

export const DELETE = route(async (_request, context) => {
  const actor = await requireActor();
  const { id } = await context.params;
  return { practice: await removeService(actor, id) };
});
