import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { parseProjectInput } from "@/lib/projects/model";
import { getProjectStore } from "@/lib/projects";
import { readActor, requireActor } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const store = await getProjectStore();
    const scope = new URL(request.url).searchParams.get("scope");
    if (scope === "mine") {
      const { actor } = await readActor();
      const projects = actor ? await store.listForActor(actor) : [];
      const quota = actor ? await store.quotaRemaining(actor) : null;
      return NextResponse.json({ projects, persistence: store.mode, quota });
    }
    const projects = await store.listPublished();
    return NextResponse.json({ projects, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) throw new IntegrationError("Send a JSON project.", "invalid");
    const actor = await requireActor();
    const store = await getProjectStore();
    const project = await store.create(parseProjectInput(body), actor);
    return NextResponse.json({ project, persistence: store.mode }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
