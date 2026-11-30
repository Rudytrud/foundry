import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { IntegrationError } from "@/lib/errors";
import { cleanText } from "@/lib/projects/model";
import { scoreFromSession } from "@/lib/projects/scores";
import { getProjectStore } from "@/lib/projects";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

function secret(): string {
  return process.env.FOUNDRY_SCORE_SECRET || "foundry-dev-score-secret";
}

function sign(projectId: string, exp: number): string {
  const payload = `${projectId}.${exp}`;
  const mac = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${mac}`;
}

function validToken(token: string, projectId: string): boolean {
  const [id, exp, mac] = token.split(".");
  if (!id || !exp || !mac || id !== projectId) return false;
  if (Number(exp) < Date.now()) return false;
  const expected = createHmac("sha256", secret()).update(`${id}.${exp}`).digest("hex");
  return expected.length === mac.length && expected === mac;
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const store = await getProjectStore();
    const project = await store.get(id);
    if (!project || project.visibility !== "published" || project.utility !== "arcade") {
      throw new IntegrationError("This project does not have a public arcade.", "not_found");
    }
    const exp = Date.now() + 15 * 60 * 1000;
    return NextResponse.json({ token: sign(id, exp), rounds: 8, expiresAt: exp });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as {
      token?: string;
      hits?: number;
      durationMs?: number;
      name?: string;
    } | null;
    if (!body?.token) throw new IntegrationError("Missing game session.", "invalid");
    if (!validToken(body.token, id)) throw new IntegrationError("That game session is not valid.", "invalid");
    const store = await getProjectStore();
    const project = await store.get(id);
    if (!project || project.visibility !== "published") throw new IntegrationError("Project not found.", "not_found");
    const score = scoreFromSession({
      hits: Number(body.hits),
      durationMs: Number(body.durationMs),
      rounds: 8,
    });
    await store.addScore({
      projectId: id,
      nonce: body.token,
      name: cleanText(body.name || "Player", 16) || "Player",
      score,
      createdAt: new Date().toISOString(),
    });
    const scores = await store.listScores(id);
    return NextResponse.json({ score, scores });
  } catch (error) {
    return jsonError(error);
  }
}
