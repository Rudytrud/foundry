import { IntegrationError } from "@/lib/errors";
import { runAgent } from "@/lib/projects/agents";
import { AGENT_ORDER, type AgentId, type AgentStep, type Project } from "@/lib/projects/model";

type Env = Record<string, string | undefined>;

function stamp(step: AgentStep, status: AgentStep["status"], detail: string, error: string | null): AgentStep {
  const now = new Date().toISOString();
  return {
    ...step,
    status,
    detail,
    error,
    startedAt: step.startedAt ?? now,
    finishedAt: status === "running" ? null : now,
  };
}

export async function advanceProject(
  project: Project,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ project: Project; done: boolean; usedModel: boolean }> {
  const index = project.steps.findIndex(
    (step) => step.status === "pending" || step.status === "failed" || step.status === "blocked",
  );
  if (index === -1) return { project, done: true, usedModel: false };
  const current = project.steps[index];
  if (!current) return { project, done: true, usedModel: false };
  const steps = project.steps.map((step, position) =>
    position === index ? { ...step, status: "running" as const, startedAt: new Date().toISOString() } : step,
  );
  try {
    const result = await runAgent(current.agent, { ...project, steps }, env, fetchImpl);
    const nextSteps = result.project.steps.map((step, position) =>
      position === index ? stamp(step, "completed", result.detail, null) : step,
    );
    return {
      project: { ...result.project, steps: nextSteps, updatedAt: new Date().toISOString() },
      done: nextSteps.every((step) => step.status === "completed"),
      usedModel: result.usedModel,
    };
  } catch (error) {
    const blocked = error instanceof IntegrationError && error.code === "integration_unconfigured";
    const message = error instanceof Error ? error.message : "The agent failed.";
    const nextSteps = steps.map((step, position) =>
      position === index ? stamp(step, blocked ? "blocked" : "failed", message, message) : step,
    );
    const failed: Project = { ...project, steps: nextSteps, updatedAt: new Date().toISOString() };
    if (error instanceof IntegrationError) {
      throw new IntegrationError(message, error.code, {
        missing: error.missing,
        status: error.status,
        retry: true,
      });
    }
    void failed;
    throw error;
  }
}

export async function advanceAndKeepFailure(
  project: Project,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ project: Project; done: boolean; usedModel: boolean; error: IntegrationError | null }> {
  const index = project.steps.findIndex(
    (step) => step.status === "pending" || step.status === "failed" || step.status === "blocked",
  );
  if (index === -1) return { project, done: true, usedModel: false, error: null };
  try {
    const result = await advanceProject(project, env, fetchImpl);
    return { ...result, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The agent failed.";
    const blocked = error instanceof IntegrationError && error.code === "integration_unconfigured";
    const steps = project.steps.map((step, position) => {
      if (position !== index) return step;
      const now = new Date().toISOString();
      return {
        ...step,
        status: blocked ? ("blocked" as const) : ("failed" as const),
        detail: message,
        error: message,
        startedAt: step.startedAt ?? now,
        finishedAt: now,
      };
    });
    const integration =
      error instanceof IntegrationError
        ? error
        : new IntegrationError(message, "integration_failed", { status: 502 });
    return {
      project: { ...project, steps, updatedAt: new Date().toISOString() },
      done: false,
      usedModel: false,
      error: integration,
    };
  }
}

export async function rerunAgent(
  project: Project,
  agent: AgentId,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ project: Project; usedModel: boolean }> {
  if (!AGENT_ORDER.includes(agent)) {
    throw new IntegrationError("Unknown agent.", "invalid");
  }
  const result = await runAgent(agent, project, env, fetchImpl);
  const steps = result.project.steps.map((step) =>
    step.agent === agent
      ? {
          ...step,
          status: "completed" as const,
          detail: result.detail,
          error: null,
          startedAt: new Date().toISOString(),
          finishedAt: new Date().toISOString(),
        }
      : step,
  );
  return {
    project: { ...result.project, steps, updatedAt: new Date().toISOString() },
    usedModel: result.usedModel,
  };
}
