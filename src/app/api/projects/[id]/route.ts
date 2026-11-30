import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { ownsProject, parseProjectInput, readContent } from "@/lib/projects/model";
import { getProjectStore } from "@/lib/projects";
import { readActor, requireActor } from "@/lib/session";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const store = await getProjectStore();
    const project = await store.get(id);
    if (!project) throw new IntegrationError("Project not found.", "not_found");
    const { actor } = await readActor();
    if (project.visibility !== "published" && (!actor || !ownsProject(project, actor))) {
      throw new IntegrationError("Project not found.", "not_found");
    }
    return NextResponse.json({
      project,
      persistence: store.mode,
      quota: actor ? await store.quotaRemaining(actor) : null,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) throw new IntegrationError("Send a JSON project.", "invalid");
    const actor = await requireActor();
    const store = await getProjectStore();
    const project = await store.update(id, parseProjectInput(body), actor, readContent(body));
    return NextResponse.json({ project, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}
