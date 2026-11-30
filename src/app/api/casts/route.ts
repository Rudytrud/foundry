import { NextResponse } from "next/server";
import { IntegrationError } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import { requireActor } from "@/lib/session";
import { getStore } from "@/lib/store";
import { formToInput, readForm } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const store = await getStore();
    const scope = new URL(request.url).searchParams.get("scope");
    if (scope === "mine") {
      const { readActor } = await import("@/lib/session");
      const { actor } = await readActor();
      if (!actor) return NextResponse.json({ casts: [], persistence: store.mode });
      const casts = await store.listForActor(actor);
      return NextResponse.json({ casts, persistence: store.mode });
    }
    const cluster = new URL(request.url).searchParams.get("cluster");
    const casts = await store.listPublished(
      cluster === "devnet" || cluster === "mainnet-beta" ? cluster : undefined,
    );
    return NextResponse.json({ casts, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) throw new IntegrationError("Send a JSON cast.", "invalid");
    let input;
    try {
      input = formToInput(readForm(body), Boolean(body.aiUsed));
    } catch (error) {
      throw new IntegrationError(error instanceof Error ? error.message : "Invalid cast.", "invalid");
    }
    const actor = await requireActor();
    const store = await getStore();
    const cast = await store.create(input, actor);
    return NextResponse.json({ cast, persistence: store.mode }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
