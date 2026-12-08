import { NextResponse } from "next/server";
import { requireActor } from "@/lib/auth/current-user";
import { readDocumentFile, removeDocument } from "@/lib/services/document.service";
import { assertSameOrigin, toErrorResponse } from "@/lib/errors";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireActor();
    const { id } = await context.params;
    const file = await readDocumentFile(actor, id);
    return new NextResponse(new Uint8Array(file.bytes), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `${file.mimeType === "application/pdf" || file.mimeType.startsWith("image/") ? "inline" : "attachment"}; filename="${file.fileName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    return NextResponse.json({ practice: await removeDocument(actor, id) });
  } catch (error) {
    return toErrorResponse(error);
  }
}
