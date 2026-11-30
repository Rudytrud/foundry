import { NextResponse } from "next/server";
import { draftWithModel } from "@/lib/ai";
import { IntegrationError } from "@/lib/errors";
import { jsonError } from "@/lib/http";

export const dynamic = "force-dynamic";

const hits = new Map<string, { count: number; reset: number }>();

function limited(ip: string): boolean {
  const now = Date.now();
  const current = hits.get(ip);
  if (!current || current.reset < now) {
    hits.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 8;
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (limited(ip)) {
      throw new IntegrationError("Too many draft requests. Wait a minute and try again.", "conflict", {
        status: 429,
      });
    }
    const body = (await request.json().catch(() => null)) as { prompt?: string } | null;
    if (!body?.prompt) throw new IntegrationError("Send a prompt.", "invalid");
    const result = await draftWithModel(body.prompt);
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
