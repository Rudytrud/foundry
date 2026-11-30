import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { confirmProjectMint } from "@/lib/projects/confirm";
import { getProjectStore } from "@/lib/projects";
import { requireActor } from "@/lib/session";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as {
      signature?: string;
      mint?: string;
      creator?: string;
    } | null;
    if (!body?.signature || !body.mint || !body.creator) {
      throw new IntegrationError("signature, mint, and creator are required.", "invalid");
    }
    const store = await getProjectStore();
    const actor = await requireActor();
    const project = await confirmProjectMint({
      store,
      actor,
      id,
      signature: body.signature,
      mint: body.mint,
      creator: body.creator,
    });
    return NextResponse.json({ project, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}
