import { completeJson, selectAiProvider } from "@/lib/ai";
import { IntegrationError } from "@/lib/errors";
import { metadataUri, mainnetBlockers, resolveSiteUrl, rpcForCluster } from "@/lib/integrations";
import {
  agentLabel,
  cleanText,
  geometricLogo,
  paletteFrom,
  type AgentId,
  type BrandOutput,
  type ContentOutput,
  type DesignOutput,
  type LaunchPrep,
  type Project,
  type SitePlan,
  validateProject,
} from "@/lib/projects/model";

type Env = Record<string, string | undefined>;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export async function maybeArtwork(
  prompt: string,
  env: Env,
  fetchImpl: typeof fetch,
): Promise<{ artwork: BrandOutput["artwork"]; imageUrl: string | null; note: string }> {
  if ((env.IMAGE_PROVIDER || "").toLowerCase() !== "openai") {
    return {
      artwork: "geometric",
      imageUrl: null,
      note: "No image model is configured. The mark is a geometric construction, not generated artwork.",
    };
  }
  const key = env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new IntegrationError("IMAGE_PROVIDER is openai, but OPENAI_API_KEY is missing.", "integration_unconfigured", {
      missing: ["OPENAI_API_KEY"],
    });
  }
  const response = await fetchImpl("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.OPENAI_IMAGE_MODEL?.trim() || "dall-e-3",
      prompt: `Square geometric token mark, flat print, no text, no coins, no letters. ${prompt}`.slice(0, 900),
      size: "1024x1024",
      response_format: "url",
    }),
  });
  const body = await response.text();
  if (!response.ok) {
    return {
      artwork: "geometric",
      imageUrl: null,
      note: `The image provider returned ${response.status}. A geometric mark was used instead. ${body.slice(0, 160)}`,
    };
  }
  try {
    const parsed = JSON.parse(body) as { data?: { url?: string }[] };
    const url = parsed.data?.[0]?.url;
    if (!url) throw new Error("empty");
    return { artwork: "model", imageUrl: url, note: "Artwork URL returned by the image provider." };
  } catch {
    return {
      artwork: "geometric",
      imageUrl: null,
      note: "The image provider response had no URL. A geometric mark was used instead.",
    };
  }
}

export async function runBrand(
  project: Project,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ brand: BrandOutput; detail: string; usedModel: boolean }> {
  const selected = selectAiProvider(env);
  const ticker = project.preferredTicker.trim().toUpperCase();
  const name = project.preferredName.trim();
  const manual = name.length >= 1 && /^[A-Z0-9]{2,10}$/.test(ticker) && project.prompt.trim().length >= 8;

  if (selected.provider) {
    const result = await completeJson(
      `You name Solana launch projects for Foundry. Return JSON with keys name, ticker, tagline, description, accent.
name is 1-32 characters. ticker is 2-10 uppercase letters or numbers. tagline is one sentence under 140 characters.
description is 40-500 characters and makes no price promises. accent is a hex color.`,
      JSON.stringify({
        prompt: project.prompt,
        preferredName: name,
        preferredTicker: ticker,
        utility: project.utility,
        visualNotes: project.visualNotes,
      }),
      env,
      fetchImpl,
    );
    const record = asRecord(result.json);
    const nextName = cleanText(String(record.name || name), 32);
    const nextTicker = cleanText(String(record.ticker || ticker), 10).replace(/\$/g, "").toUpperCase();
    if (!nextName || !/^[A-Z0-9]{2,10}$/.test(nextTicker)) {
      throw new IntegrationError("The model returned a name or ticker that failed validation.", "integration_failed", {
        status: 502,
      });
    }
    const accent = String(record.accent || "");
    const palette = paletteFrom(nextTicker, /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : undefined);
    const art = await maybeArtwork(`${nextName}. ${project.visualNotes}`, env, fetchImpl);
    const brand: BrandOutput = {
      source: "model",
      name: nextName,
      ticker: nextTicker,
      tagline: cleanText(String(record.tagline || ""), 140),
      description: cleanText(String(record.description || project.prompt), 500),
      palette,
      logoSvg: geometricLogo(nextTicker, palette.accent),
      artwork: art.artwork,
      artworkNote: art.note,
      imageUrl: art.imageUrl,
    };
    return { brand, detail: `${agentLabel("brand")} returned ${nextName} from ${result.provider}.`, usedModel: true };
  }

  if (!manual) {
    throw new IntegrationError(
      "No AI provider is configured. Add a name and ticker to assemble the identity by hand, or set a model key.",
      "integration_unconfigured",
      { missing: selected.missing },
    );
  }
  const palette = paletteFrom(ticker);
  const brand: BrandOutput = {
    source: "user",
    name,
    ticker,
    tagline: "",
    description: cleanText(project.prompt, 500),
    palette,
    logoSvg: geometricLogo(ticker, palette.accent),
    artwork: "geometric",
    artworkNote: "The model was not called. This identity uses the name and ticker you entered, and a geometric mark.",
    imageUrl: null,
  };
  return {
    brand,
    detail: `${agentLabel("brand")} assembled ${name} from your fields. The model was not called.`,
    usedModel: false,
  };
}

export function runDesign(project: Project): { design: DesignOutput; detail: string } {
  if (!project.brand) {
    throw new IntegrationError("Design Agent needs a brand before it can set type and layout.", "invalid");
  }
  return {
    design: { source: "system", layout: "split", type: "geist", radius: "2px" },
    detail: "Design Agent set the editorial layout from the brand palette. No model was required.",
  };
}

export function runBuild(project: Project): { site: SitePlan; detail: string } {
  if (!project.brand || !project.design) {
    throw new IntegrationError("Build Agent needs a brand and a design system.", "invalid");
  }
  return {
    site: {
      source: "system",
      utility: project.utility,
      sections: ["hero", "story", "utility", "contract", "links"],
    },
    detail: `Build Agent configured the ${project.utility} template. No arbitrary code was generated.`,
  };
}

export async function runContent(
  project: Project,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ content: ContentOutput; detail: string; usedModel: boolean }> {
  if (!project.brand) {
    throw new IntegrationError("Content Agent needs a brand.", "invalid");
  }
  if (project.content?.source === "user" && project.content.bio && project.content.announcement) {
    return {
      content: project.content,
      detail: "Content Agent kept the copy you wrote. The model was not called.",
      usedModel: false,
    };
  }
  const selected = selectAiProvider(env);
  if (!selected.provider) {
    throw new IntegrationError(
      "No AI provider is configured, so launch copy was not written. You can enter the bio and announcement yourself.",
      "integration_unconfigured",
      { missing: selected.missing },
    );
  }
  const result = await completeJson(
    `Write launch copy for a Solana project. Return JSON with keys bio, introPost, announcement.
bio is under 160 characters. introPost and announcement make no price promises and do not claim a live market.`,
    JSON.stringify({
      name: project.brand.name,
      ticker: project.brand.ticker,
      description: project.brand.description,
      utility: project.utility,
    }),
    env,
    fetchImpl,
  );
  const record = asRecord(result.json);
  const content: ContentOutput = {
    source: "model",
    bio: cleanText(String(record.bio || ""), 160),
    introPost: cleanText(String(record.introPost || ""), 500),
    announcement: cleanText(String(record.announcement || ""), 800),
  };
  if (content.bio.length < 4 || content.announcement.length < 8) {
    throw new IntegrationError("The model returned launch copy that failed validation.", "integration_failed", {
      status: 502,
    });
  }
  return {
    content,
    detail: `Content Agent wrote the launch copy with ${result.provider}.`,
    usedModel: true,
  };
}

export function runValidation(project: Project): { validation: ReturnType<typeof validateProject>; detail: string } {
  const validation = validateProject(project);
  return {
    validation,
    detail: validation.ok
      ? "Validation Agent passed every check."
      : `Validation Agent found ${validation.checks.filter((check) => !check.ok).length} issue(s).`,
  };
}

export function runLaunchPrep(project: Project, env: Env = process.env): { launch: LaunchPrep; detail: string } {
  const site = resolveSiteUrl(env);
  const rpc = rpcForCluster(project.cluster, env);
  const blockers: string[] = [];
  if (!project.brand) blockers.push("Brand is missing.");
  if (!project.validation?.ok) blockers.push("Validation has not passed.");
  if (!site.url) blockers.push(site.warning || "Set NEXT_PUBLIC_SITE_URL.");
  const uri = site.url && project.brand ? metadataUri(site.url, project.id) : null;
  if (uri && uri.length > 200) blockers.push("Metadata URI is longer than 200 characters.");
  if (project.cluster === "mainnet-beta") blockers.push(...mainnetBlockers(site));
  blockers.push(...rpc.missingForBrowser.map((item) => `Browser RPC missing ${item}.`));
  const launch: LaunchPrep = {
    source: "system",
    metadataUri: uri,
    ready: blockers.length === 0,
    blockers,
    mint: project.launch.mint,
    signature: project.launch.signature,
    creatorWallet: project.launch.creatorWallet,
    error: project.launch.error,
  };
  return {
    launch,
    detail: launch.ready
      ? "Launch Agent prepared metadata and the unsigned Token-2022 transaction inputs."
      : `Launch Agent recorded ${blockers.length} blocker(s). Nothing was sent to the cluster.`,
  };
}

export async function runAgent(
  agent: AgentId,
  project: Project,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ project: Project; detail: string; usedModel: boolean }> {
  const next = { ...project };
  if (agent === "brand") {
    const result = await runBrand(project, env, fetchImpl);
    next.brand = result.brand;
    if (next.visibility !== "published") {
      next.slug = next.slug.startsWith("draft-") ? result.brand.ticker.toLowerCase() : next.slug;
    }
    return { project: next, detail: result.detail, usedModel: result.usedModel };
  }
  if (agent === "design") {
    const result = runDesign(project);
    next.design = result.design;
    return { project: next, detail: result.detail, usedModel: false };
  }
  if (agent === "build") {
    const result = runBuild(project);
    next.site = result.site;
    return { project: next, detail: result.detail, usedModel: false };
  }
  if (agent === "content") {
    const result = await runContent(project, env, fetchImpl);
    next.content = result.content;
    return { project: next, detail: result.detail, usedModel: result.usedModel };
  }
  if (agent === "validation") {
    const result = runValidation(project);
    next.validation = result.validation;
    return { project: next, detail: result.detail, usedModel: false };
  }
  const result = runLaunchPrep(project, env);
  next.launch = result.launch;
  return { project: next, detail: result.detail, usedModel: false };
}
