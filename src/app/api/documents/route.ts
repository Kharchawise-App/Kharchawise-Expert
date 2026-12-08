import { NextResponse } from "next/server";
import { requireActor } from "@/lib/auth/current-user";
import { uploadDocument } from "@/lib/services/document.service";
import { assertSameOrigin, toErrorResponse } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireActor();
    const practice = await uploadDocument(actor, await request.formData());
    return NextResponse.json({ practice });
  } catch (error) {
    return toErrorResponse(error);
  }
}
