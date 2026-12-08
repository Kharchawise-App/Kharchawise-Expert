import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth/session";
import { assertSameOrigin, toErrorResponse } from "@/lib/errors";

function allowedNavigation(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return !site || site === "same-origin" || site === "none";
}

export async function GET(request: Request) {
  if (!allowedNavigation(request)) {
    return NextResponse.json({ error: "This request was blocked." }, { status: 403 });
  }
  await clearSession();
  return NextResponse.redirect(new URL("/login", request.url));
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await clearSession();
    return NextResponse.redirect(new URL("/", request.url), 303);
  } catch (error) {
    return toErrorResponse(error);
  }
}
