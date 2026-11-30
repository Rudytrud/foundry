import { NextResponse } from "next/server";
import { publishCast } from "@/lib/casts/publish";
import { IntegrationError } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import { requireActor } from "@/lib/session";
import { getStore } from "@/lib/store";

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
    const store = await getStore();
    const actor = await requireActor();
    const cast = await publishCast({
      store,
      actor,
      id,
      signature: body.signature,
      mint: body.mint,
      creator: body.creator,
    });
    return NextResponse.json({ cast, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}
