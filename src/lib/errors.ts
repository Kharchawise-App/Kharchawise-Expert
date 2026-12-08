import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(message: string, status = 400, fields?: Record<string, string>) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.fields = fields;
  }
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new AppError("We could not read that form. Please try again.");
  }
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("host");
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new AppError("This request was blocked.", 403);
  }
  if (!host || originHost !== host) {
    throw new AppError("This request was blocked.", 403);
  }
}

const attempts = new Map<string, { count: number; reset: number }>();

export function assertRateLimit(key: string, limit = 8, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.reset < now) {
    attempts.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  current.count += 1;
  if (current.count > limit) {
    throw new AppError("Too many attempts. Please wait a few minutes and try again.", 429);
  }
}

export function toErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, fields: error.fields ?? null },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fields[key]) fields[key] = issue.message;
    }
    const first = Object.values(fields)[0];
    return NextResponse.json(
      { error: first || "Please check the form and try again.", fields },
      { status: 400 },
    );
  }

  console.error(error);
  return NextResponse.json(
    { error: "Something went wrong. Please try again.", fields: null },
    { status: 500 },
  );
}

type RouteContext = { params: Promise<Record<string, string>> };

export function route(
  handler: (request: Request, context: RouteContext) => Promise<Response | unknown>,
) {
  return async (request: Request, context: RouteContext) => {
    try {
      if (request.method !== "GET" && request.method !== "HEAD") {
        assertSameOrigin(request);
      }
      const result = await handler(request, context);
      if (result instanceof Response) return result;
      return NextResponse.json(result);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
