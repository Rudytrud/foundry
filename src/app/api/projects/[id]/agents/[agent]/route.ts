import { NextResponse } from "next/server";
import { selectAiProvider } from "@/lib/ai";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { ownsProject, type AgentId } from "@/lib/projects/model";
import { rerunAgent } from "@/lib/projects/orchestrate";
import { getProjectStore } from "@/lib/projects";
import { requireActor } from "@/lib/session";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string; agent: string }> };

export async function POST(_request: Request, context: Context) {
  try {
    const { id, agent } = await context.params;
    const actor = await requireActor();
    const store = await getProjectStore();
    const project = await store.get(id);
    if (!project || !ownsProject(project, actor)) throw new IntegrationError("Project not found.", "not_found");
    const modelStep = (agent === "brand" || agent === "content") && Boolean(selectAiProvider(process.env).provider);
    if (modelStep && (await store.quotaRemaining(actor)) < 1) {
      throw new IntegrationError("The daily generation quota for this session is used.", "conflict", { status: 429 });
    }
    let result;
    try {
      result = await rerunAgent(project, agent as AgentId, process.env);
    } catch (error) {
      if (error instanceof IntegrationError) {
        return NextResponse.json(
          { error: error.message, code: error.code, missing: error.missing, project },
          { status: error.status },
        );
      }
      throw error;
    }
    if (result.usedModel) await store.consumeQuota(actor);
    const saved = await store.save(result.project, actor);
    return NextResponse.json({ project: saved });
  } catch (error) {
    return jsonError(error);
  }
}
