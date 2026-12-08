import { registerSchema } from "@/lib/validators";
import { registerUser } from "@/lib/services/auth.service";
import { assertRateLimit, readJson, route } from "@/lib/errors";

export const POST = route(async (request) => {
  assertRateLimit(`register:${request.headers.get("x-forwarded-for") ?? "local"}`, 6);
  const input = registerSchema.parse(await readJson(request));
  return registerUser(input);
});
