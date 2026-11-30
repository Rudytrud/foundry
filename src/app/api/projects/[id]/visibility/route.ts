import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { getProjectStore } from "@/lib/projects";
import { requireActor } from "@/lib/session";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as { visibility?: string } | null;
    if (body?.visibility !== "published" && body?.visibility !== "draft") {
      throw new IntegrationError("visibility must be published or draft.", "invalid");
    }
    const actor = await requireActor();
    const store = await getProjectStore();
    const project = await store.setVisibility(id, body.visibility, actor);
    return NextResponse.json({ project, url: project.visibility === "published" ? `/p/${project.slug}` : null });
  } catch (error) {
    return jsonError(error);
  }
}
