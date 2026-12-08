import { requireActor } from "@/lib/auth/current-user";
import { decideProfessional } from "@/lib/services/admin.service";
import { readJson, route } from "@/lib/errors";
import { decisionSchema } from "@/lib/validators";

export const PATCH = route(async (request, context) => {
  const actor = await requireActor();
  const { id } = await context.params;
  return decideProfessional(actor, id, decisionSchema.parse(await readJson(request)));
});
