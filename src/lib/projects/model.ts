import type { Actor, Cluster } from "@/lib/types";
import { U64_MAX, humanToBaseUnits } from "@/lib/validate";

export type UtilityKind = "analytics" | "meme" | "arcade";

export type AgentId = "brand" | "design" | "build" | "content" | "validation" | "launch";

export const AGENT_ORDER: AgentId[] = [
  "brand",
  "design",
  "build",
  "content",
  "validation",
  "launch",
];

export type AgentStatus = "pending" | "running" | "completed" | "failed" | "blocked";

export type AgentStep = {
  agent: AgentId;
  status: AgentStatus;
  detail: string;
  error: string | null;
  startedAt: string | null;
  finishedAt: string | null;
};

export type Palette = {
  background: string;
  foreground: string;
  accent: string;
  muted: string;
};

export type BrandOutput = {
  source: "model" | "user";
  name: string;
  ticker: string;
  tagline: string;
  description: string;
  palette: Palette;
  logoSvg: string;
  artwork: "geometric" | "model";
  artworkNote: string;
  imageUrl: string | null;
};

export type DesignOutput = {
  source: "system";
  layout: "split";
  type: "geist";
  radius: "2px";
};

export type SitePlan = {
  source: "system";
  utility: UtilityKind;
  sections: Array<"hero" | "story" | "utility" | "contract" | "links">;
};

export type ContentOutput = {
  source: "model" | "user";
  bio: string;
  introPost: string;
  announcement: string;
};

export type ValidationCheck = { id: string; ok: boolean; detail: string };

export type ValidationOutput = {
  source: "system";
  ok: boolean;
  checks: ValidationCheck[];
};

export type LaunchPrep = {
  source: "system";
  metadataUri: string | null;
  ready: boolean;
  blockers: string[];
  mint: string | null;
  signature: string | null;
  creatorWallet: string | null;
  error: string | null;
};

export type ProjectInput = {
  prompt: string;
  preferredName: string;
  preferredTicker: string;
  utility: UtilityKind;
  visualNotes: string;
  website: string;
  twitter: string;
  telegram: string;
  decimals: number;
  supplyBaseUnits: string;
  cluster: Cluster;
};

export type Project = ProjectInput & {
  id: string;
  slug: string;
  ownerId: string | null;
  guestKey: string | null;
  visibility: "draft" | "published";
  brand: BrandOutput | null;
  design: DesignOutput | null;
  site: SitePlan | null;
  content: ContentOutput | null;
  validation: ValidationOutput | null;
  launch: LaunchPrep;
  steps: AgentStep[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type ScoreEntry = {
  projectId: string;
  nonce: string;
  name: string;
  score: number;
  createdAt: string;
};

export const UTILITIES: { id: UtilityKind; label: string; summary: string }[] = [
  {
    id: "analytics",
    label: "Token analytics",
    summary: "A dashboard for price, liquidity, and volume from a public market API.",
  },
  {
    id: "meme",
    label: "Meme generator",
    summary: "A browser tool for original layouts, uploaded images, and PNG export.",
  },
  {
    id: "arcade",
    label: "Community arcade",
    summary: "A short score game with touch controls and a checked leaderboard.",
  },
];

export function cleanText(value: string, max: number): string {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
  return base || "project";
}

const HEX = /^#[0-9a-fA-F]{6}$/;

export function paletteFrom(ticker: string, accent?: string): Palette {
  const safeAccent = accent && HEX.test(accent) ? accent : "#FF5A1F";
  let hash = 0;
  for (const char of ticker) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  const tone = 20 + (hash % 30);
  return {
    background: "#F5F4F0",
    foreground: "#171717",
    accent: safeAccent === "#FF5A1F" ? `oklch(0.68 0.19 ${tone})` : safeAccent,
    muted: "#73736F",
  };
}

export function geometricLogo(ticker: string, accent = "#FF5A1F"): string {
  const label = (ticker || "FD").replace(/[^A-Za-z0-9]/g, "").slice(0, 4).toUpperCase() || "FD";
  const safeAccent = accent.startsWith("oklch") || HEX.test(accent) ? accent : "#FF5A1F";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img">
  <rect width="256" height="256" fill="#F5F4F0"/>
  <rect x="36" y="36" width="78" height="14" fill="#171717"/>
  <rect x="142" y="36" width="78" height="14" fill="#171717"/>
  <rect x="36" y="206" width="78" height="14" fill="#171717"/>
  <rect x="142" y="206" width="78" height="14" fill="${safeAccent}"/>
  <rect x="36" y="64" width="14" height="128" fill="#171717"/>
  <rect x="206" y="64" width="14" height="128" fill="#171717"/>
  <rect x="108" y="108" width="40" height="40" fill="${safeAccent}"/>
  <text x="128" y="168" text-anchor="middle" fill="#171717" font-family="Geist, ui-sans-serif, sans-serif" font-size="28" font-weight="600">${label}</text>
</svg>`;
}

export function bannerSvg(kind: "profile" | "x" | "dex", brand: BrandOutput): string {
  const width = kind === "profile" ? 256 : kind === "dex" ? 600 : 1500;
  const height = kind === "profile" ? 256 : kind === "dex" ? 200 : 500;
  if (kind === "profile") return brand.logoSvg;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img">
  <rect width="${width}" height="${height}" fill="#F5F4F0"/>
  <rect x="0" y="${height - 12}" width="${width}" height="12" fill="${brand.palette.accent}"/>
  <text x="48" y="${height * 0.48}" fill="#171717" font-family="Geist, ui-sans-serif, sans-serif" font-size="${kind === "dex" ? 42 : 92}" font-weight="600">${escapeXml(brand.name)}</text>
  <text x="48" y="${height * 0.68}" fill="#73736F" font-family="Geist, ui-sans-serif, sans-serif" font-size="${kind === "dex" ? 22 : 36}">${escapeXml(brand.ticker)} · ${escapeXml(brand.tagline).slice(0, 80)}</text>
</svg>`;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function freshSteps(): AgentStep[] {
  return AGENT_ORDER.map((agent) => ({
    agent,
    status: "pending",
    detail: "",
    error: null,
    startedAt: null,
    finishedAt: null,
  }));
}

export function emptyLaunch(): LaunchPrep {
  return {
    source: "system",
    metadataUri: null,
    ready: false,
    blockers: [],
    mint: null,
    signature: null,
    creatorWallet: null,
    error: null,
  };
}

export function createProject(id: string, input: ProjectInput, actor: Actor): Project {
  const stamp = new Date().toISOString();
  return {
    ...input,
    prompt: cleanText(input.prompt, 1000),
    preferredName: cleanText(input.preferredName, 32),
    preferredTicker: cleanText(input.preferredTicker, 10).toUpperCase(),
    visualNotes: cleanText(input.visualNotes, 300),
    website: cleanText(input.website, 120),
    twitter: cleanText(input.twitter, 120),
    telegram: cleanText(input.telegram, 120),
    id,
    slug: `draft-${id}`,
    ownerId: actor.kind === "user" ? actor.userId : null,
    guestKey: actor.kind === "guest" ? actor.guestKey : null,
    visibility: "draft",
    brand: null,
    design: null,
    site: null,
    content: null,
    validation: null,
    launch: emptyLaunch(),
    steps: freshSteps(),
    createdAt: stamp,
    updatedAt: stamp,
    publishedAt: null,
  };
}

export function parseUtility(value: unknown): UtilityKind {
  return value === "meme" || value === "arcade" || value === "analytics" ? value : "analytics";
}

export function parseProjectInput(body: Record<string, unknown>): ProjectInput {
  const decimals = Number(body.decimals ?? 6);
  const supplyHuman = String(body.supplyHuman ?? "1000000000").trim();
  const safeDecimals = Number.isInteger(decimals) && decimals >= 0 && decimals <= 9 ? decimals : 6;
  let supplyBaseUnits = "1000000000000000";
  try {
    supplyBaseUnits = humanToBaseUnits(supplyHuman, safeDecimals).toString();
  } catch {
    supplyBaseUnits = humanToBaseUnits("1000000000", 6).toString();
  }
  return {
    prompt: String(body.prompt ?? ""),
    preferredName: String(body.preferredName ?? ""),
    preferredTicker: String(body.preferredTicker ?? ""),
    utility: parseUtility(body.utility),
    visualNotes: String(body.visualNotes ?? ""),
    website: String(body.website ?? ""),
    twitter: String(body.twitter ?? ""),
    telegram: String(body.telegram ?? ""),
    decimals: safeDecimals,
    supplyBaseUnits,
    cluster: body.cluster === "mainnet-beta" ? "mainnet-beta" : "devnet",
  };
}

export function readContent(body: Record<string, unknown>): ContentOutput | null {
  const content = body.content;
  if (!content || typeof content !== "object") return null;
  const record = content as Record<string, unknown>;
  const bio = cleanText(String(record.bio ?? ""), 160);
  const introPost = cleanText(String(record.introPost ?? ""), 500);
  const announcement = cleanText(String(record.announcement ?? ""), 800);
  if (!bio && !introPost && !announcement) return null;
  return { source: "user", bio, introPost, announcement };
}

export function ownsProject(project: Project, actor: Actor): boolean {
  if (actor.kind === "user") return project.ownerId === actor.userId;
  return project.guestKey === actor.guestKey;
}

export function validateProject(project: Project): ValidationOutput {
  const checks: ValidationCheck[] = [];
  const brand = project.brand;
  checks.push({
    id: "identity",
    ok: Boolean(brand && brand.name.length >= 1 && brand.name.length <= 32 && /^[A-Z0-9]{2,10}$/.test(brand.ticker)),
    detail: brand ? `${brand.name} · ${brand.ticker}` : "Brand agent has not produced a name and ticker.",
  });
  checks.push({
    id: "description",
    ok: Boolean(brand && brand.description.length >= 8),
    detail: brand?.description ? "Description is present." : "Description is missing.",
  });
  checks.push({
    id: "logo",
    ok: Boolean(brand?.logoSvg.includes("<svg")),
    detail: brand?.artwork === "model" ? "Artwork URL is from the image provider." : "Geometric mark is ready.",
  });
  checks.push({
    id: "utility",
    ok: UTILITIES.some((item) => item.id === project.utility) && project.site?.utility === project.utility,
    detail: `Utility template: ${project.utility}.`,
  });
  const websiteOk = !project.website || /^https?:\/\/\S+$/.test(project.website);
  checks.push({
    id: "links",
    ok: websiteOk,
    detail: websiteOk ? "Links are empty or use http(s)." : "Website must start with http:// or https://.",
  });
  checks.push({
    id: "content",
    ok: Boolean(project.content && project.content.announcement.length >= 8 && project.content.bio.length >= 4),
    detail: project.content ? `Copy source: ${project.content.source}.` : "Launch copy has not been written.",
  });
  const supplyOk = (() => {
    try {
      const value = BigInt(project.supplyBaseUnits);
      return value > 0n && value <= U64_MAX;
    } catch {
      return false;
    }
  })();
  checks.push({
    id: "supply",
    ok: supplyOk,
    detail: supplyOk ? "Supply fits a Solana token amount." : "Supply is not a valid token amount.",
  });
  return { source: "system", ok: checks.every((check) => check.ok), checks };
}

export function agentLabel(agent: AgentId): string {
  switch (agent) {
    case "brand":
      return "Brand Agent";
    case "design":
      return "Design Agent";
    case "build":
      return "Build Agent";
    case "content":
      return "Content Agent";
    case "validation":
      return "Validation Agent";
    case "launch":
      return "Launch Agent";
  }
}
