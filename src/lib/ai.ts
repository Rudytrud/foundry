import { IntegrationError } from "@/lib/errors";

export type AiProvider = {
  id: "openai" | "gateway" | "groq";
  url: string;
  key: string;
  model: string;
};

export type AiDraft = {
  name: string;
  ticker: string;
  tagline: string;
  description: string;
  lore: string;
};

type Env = Record<string, string | undefined>;

function openai(env: Env): AiProvider | null {
  const key = env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  return {
    id: "openai",
    url: "https://api.openai.com/v1/chat/completions",
    key,
    model: env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
  };
}

function gateway(env: Env): AiProvider | null {
  const key = env.AI_GATEWAY_API_KEY?.trim();
  if (!key) return null;
  const base = (env.AI_GATEWAY_BASE_URL?.trim() || "https://ai-gateway.vercel.sh/v1").replace(
    /\/$/,
    "",
  );
  return {
    id: "gateway",
    url: `${base}/chat/completions`,
    key,
    model: env.AI_GATEWAY_MODEL?.trim() || "openai/gpt-4o-mini",
  };
}

function groq(env: Env): AiProvider | null {
  const key = env.GROQ_API_KEY?.trim();
  if (!key) return null;
  return {
    id: "groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key,
    model: env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
  };
}

export function selectAiProvider(env: Env): { provider: AiProvider | null; missing: string[] } {
  const choice = env.AI_PROVIDER?.trim().toLowerCase();
  const options = { openai: openai(env), gateway: gateway(env), groq: groq(env) };
  if (choice === "openai" || choice === "gateway" || choice === "groq") {
    const provider = options[choice];
    if (!provider) {
      const key =
        choice === "openai"
          ? "OPENAI_API_KEY"
          : choice === "gateway"
            ? "AI_GATEWAY_API_KEY"
            : "GROQ_API_KEY";
      return { provider: null, missing: [key] };
    }
    return { provider, missing: [] };
  }
  if (choice) {
    return { provider: null, missing: ["AI_PROVIDER must be openai, gateway, or groq"] };
  }
  const provider = options.openai || options.gateway || options.groq;
  if (provider) return { provider, missing: [] };
  return {
    provider: null,
    missing: ["OPENAI_API_KEY or AI_GATEWAY_API_KEY or GROQ_API_KEY"],
  };
}

export function parseModelDraft(raw: string): AiDraft {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  let data: unknown;
  try {
    data = JSON.parse(cleaned);
  } catch {
    throw new IntegrationError("The model response was not JSON.", "integration_failed", {
      status: 502,
    });
  }
  if (!data || typeof data !== "object") {
    throw new IntegrationError("The model response was not an object.", "integration_failed", {
      status: 502,
    });
  }
  const record = data as Record<string, unknown>;
  const ticker = String(record.ticker ?? "")
    .replace(/\$/g, "")
    .trim()
    .toUpperCase();
  const draft: AiDraft = {
    name: String(record.name ?? "").trim(),
    ticker,
    tagline: String(record.tagline ?? "").trim(),
    description: String(record.description ?? "").trim(),
    lore: String(record.lore ?? "").trim(),
  };
  const problems: string[] = [];
  if (draft.name.length < 1 || draft.name.length > 32) problems.push("name");
  if (!/^[A-Z0-9]{2,10}$/.test(draft.ticker)) problems.push("ticker");
  if (draft.tagline.length > 140) problems.push("tagline");
  if (draft.description.length < 1 || draft.description.length > 500) problems.push("description");
  if (draft.lore.length > 2000) problems.push("lore");
  if (problems.length) {
    throw new IntegrationError(
      `The model returned a draft that failed validation (${problems.join(", ")}).`,
      "integration_failed",
      { status: 502 },
    );
  }
  return draft;
}

const SYSTEM = `You draft Solana token identities for Foundry, a launch tool.
Return one JSON object with the keys name, ticker, tagline, description, and lore.
Rules:
- name is 1-32 characters and is not just the ticker.
- ticker is 2-10 uppercase letters or numbers.
- tagline is one sentence, at most 140 characters.
- description is 40-500 characters, specific, and makes no price promises.
- lore is at most 400 characters.
Do not wrap the JSON in markdown.`;

export async function draftWithModel(
  prompt: string,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ draft: AiDraft; provider: string; model: string }> {
  const trimmed = prompt.trim();
  if (trimmed.length < 8) {
    throw new IntegrationError("Describe the token in at least a short sentence.", "invalid");
  }
  if (trimmed.length > 1000) {
    throw new IntegrationError("Keep the prompt under 1,000 characters.", "invalid");
  }
  const selected = selectAiProvider(env);
  if (!selected.provider) {
    throw new IntegrationError(
      "No AI provider is configured. Foundry will not invent a draft.",
      "integration_unconfigured",
      { missing: selected.missing },
    );
  }
  const response = await fetchImpl(selected.provider.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${selected.provider.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: selected.provider.model,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: trimmed },
      ],
    }),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new IntegrationError(
      `The ${selected.provider.id} provider returned ${response.status}. ${body.slice(0, 280)}`,
      "integration_failed",
      { status: 502 },
    );
  }
  let content = "";
  try {
    const parsed = JSON.parse(body) as {
      choices?: { message?: { content?: string } }[];
    };
    content = parsed.choices?.[0]?.message?.content ?? "";
  } catch {
    throw new IntegrationError("The provider response could not be read.", "integration_failed", {
      status: 502,
    });
  }
  if (!content) {
    throw new IntegrationError("The provider returned an empty draft.", "integration_failed", {
      status: 502,
    });
  }
  return {
    draft: parseModelDraft(content),
    provider: selected.provider.id,
    model: selected.provider.model,
  };
}

export async function completeJson(
  system: string,
  user: string,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ json: unknown; provider: string; model: string }> {
  const selected = selectAiProvider(env);
  if (!selected.provider) {
    throw new IntegrationError(
      "No AI provider is configured. Foundry will not invent this output.",
      "integration_unconfigured",
      { missing: selected.missing },
    );
  }
  const response = await fetchImpl(selected.provider.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${selected.provider.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: selected.provider.model,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new IntegrationError(
      `The ${selected.provider.id} provider returned ${response.status}. ${body.slice(0, 280)}`,
      "integration_failed",
      { status: 502 },
    );
  }
  let content = "";
  try {
    const parsed = JSON.parse(body) as { choices?: { message?: { content?: string } }[] };
    content = parsed.choices?.[0]?.message?.content ?? "";
  } catch {
    throw new IntegrationError("The provider response could not be read.", "integration_failed", {
      status: 502,
    });
  }
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return { json: JSON.parse(cleaned), provider: selected.provider.id, model: selected.provider.model };
  } catch {
    throw new IntegrationError("The model response was not JSON.", "integration_failed", { status: 502 });
  }
}
