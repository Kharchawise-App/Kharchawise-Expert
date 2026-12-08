import { requireActor } from "@/lib/auth/current-user";
import { addService } from "@/lib/services/professional.service";
import { readJson, route } from "@/lib/errors";
import { serviceSchema } from "@/lib/validators";

export const POST = route(async (request) => {
  const actor = await requireActor();
  return { practice: await addService(actor, serviceSchema.parse(await readJson(request))) };
});
