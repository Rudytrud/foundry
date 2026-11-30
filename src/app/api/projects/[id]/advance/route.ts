import { NextResponse } from "next/server";
import { selectAiProvider } from "@/lib/ai";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { ownsProject } from "@/lib/projects/model";
import { advanceAndKeepFailure } from "@/lib/projects/orchestrate";
import { getProjectStore } from "@/lib/projects";
import { requireActor } from "@/lib/session";

export const dynamic = "force-dynamic";

const hits = new Map<string, { count: number; reset: number }>();

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const bucket = hits.get(ip);
    if (!bucket || bucket.reset < now) hits.set(ip, { count: 1, reset: now + 60_000 });
    else if (bucket.count >= 20) {
      throw new IntegrationError("Too many agent steps. Wait a minute.", "conflict", { status: 429 });
    } else bucket.count += 1;

    const { id } = await context.params;
    const actor = await requireActor();
    const store = await getProjectStore();
    const project = await store.get(id);
    if (!project || !ownsProject(project, actor)) throw new IntegrationError("Project not found.", "not_found");
    const next = project.steps.find(
      (step) => step.status === "pending" || step.status === "failed" || step.status === "blocked",
    );
    const modelStep = next && (next.agent === "brand" || next.agent === "content") && selectAiProvider(process.env).provider;
    if (modelStep && (await store.quotaRemaining(actor)) < 1) {
      throw new IntegrationError("The daily generation quota for this session is used.", "conflict", { status: 429 });
    }
    const result = await advanceAndKeepFailure(project, process.env);
    if (result.usedModel) await store.consumeQuota(actor);
    const saved = await store.save(result.project, actor);
    if (result.error) {
      return NextResponse.json(
        {
          error: result.error.message,
          code: result.error.code,
          missing: result.error.missing,
          retry: true,
          project: saved,
          done: false,
        },
        { status: result.error.status },
      );
    }
    return NextResponse.json({ project: saved, done: result.done, persistence: store.mode });
  } catch (error) {
    return jsonError(error);
  }
}
