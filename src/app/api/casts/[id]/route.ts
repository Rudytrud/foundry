import { NextResponse } from "next/server";
import { IntegrationError } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import { readActor, requireActor } from "@/lib/session";
import { getStore } from "@/lib/store";
import { formToInput, readForm } from "@/lib/validate";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

function visible(cast: Awaited<ReturnType<Awaited<ReturnType<typeof getStore>>["get"]>>, actor: Awaited<ReturnType<typeof readActor>>["actor"]) {
  if (!cast) return null;
  if (cast.status === "published") return cast;
  if (!actor) return null;
  const owns =
    actor.kind === "user" ? cast.ownerId === actor.userId : cast.guestKey === actor.guestKey;
  return owns ? cast : null;
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const store = await getStore();
    const { actor } = await readActor();
    const cast = visible(await store.get(id), actor);
    if (!cast) throw new IntegrationError("Cast not found.", "not_found");
    return NextResponse.json({ cast, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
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
    const cast = await store.update(id, input, actor);
    return NextResponse.json({ cast, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const actor = await requireActor();
    const store = await getStore();
    await store.remove(id, actor);
    return NextResponse.json({ ok: true, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}
