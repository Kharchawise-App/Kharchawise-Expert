import { loginSchema } from "@/lib/validators";
import { loginUser } from "@/lib/services/auth.service";
import { assertRateLimit, readJson, route } from "@/lib/errors";
import { safeNextPath } from "@/lib/format";

export const POST = route(async (request) => {
  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  assertRateLimit(`login:${key}`);
  const input = loginSchema.parse(await readJson(request));
  return loginUser({ ...input, next: safeNextPath(input.next) });
});
