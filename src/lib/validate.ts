import type { CastForm, CastInput, Cluster } from "@/lib/types";

export const U64_MAX = 18446744073709551615n;

const CLUSTERS = new Set<Cluster>(["devnet", "mainnet-beta"]);

export function humanToBaseUnits(human: string, decimals: number): bigint {
  const trimmed = human.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error("Supply must be a whole number of tokens.");
  }
  if (decimals < 0 || decimals > 9 || !Number.isInteger(decimals)) {
    throw new Error("Decimals must be a whole number from 0 to 9.");
  }
  const value = BigInt(trimmed) * 10n ** BigInt(decimals);
  if (value <= 0n) throw new Error("Supply must be at least 1.");
  if (value > U64_MAX) throw new Error("Supply does not fit in a Solana token amount.");
  return value;
}

export function baseUnitsToHuman(baseUnits: string, decimals: number): string {
  const value = BigInt(baseUnits);
  const scale = 10n ** BigInt(decimals);
  if (value % scale !== 0n) {
    return formatFractional(value, decimals);
  }
  return (value / scale).toString();
}

function formatFractional(value: bigint, decimals: number): string {
  const scale = 10n ** BigInt(decimals);
  const fraction = (value % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${value / scale}.${fraction}`;
}

function asRecord(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== "object") return {};
  return input as Record<string, unknown>;
}

export function readForm(input: unknown): CastForm {
  const record = asRecord(input);
  const decimals = Number(record.decimals ?? 6);
  const cluster = record.cluster === "mainnet-beta" ? "mainnet-beta" : "devnet";
  return {
    name: String(record.name ?? "").trim(),
    ticker: String(record.ticker ?? "")
      .trim()
      .replace(/^\$/, "")
      .toUpperCase(),
    tagline: String(record.tagline ?? "").trim(),
    description: String(record.description ?? "").trim(),
    lore: String(record.lore ?? "").trim(),
    website: String(record.website ?? "").trim(),
    twitter: String(record.twitter ?? "").trim(),
    telegram: String(record.telegram ?? "").trim(),
    decimals: Number.isInteger(decimals) ? decimals : 6,
    supplyHuman: String(record.supplyHuman ?? "").trim(),
    cluster,
  };
}

export function formIssues(form: CastForm, mode: "save" | "launch"): string[] {
  const issues: string[] = [];
  if (form.name.length < 1 || form.name.length > 32) {
    issues.push("Name must be 1–32 characters.");
  }
  if (!/^[A-Z0-9]{2,10}$/.test(form.ticker)) {
    issues.push("Ticker must be 2–10 letters or numbers.");
  }
  if (form.tagline.length > 140) issues.push("Tagline must be 140 characters or fewer.");
  if (form.description.length > 500) issues.push("Description must be 500 characters or fewer.");
  if (mode === "launch" && form.description.length < 1) {
    issues.push("Add a description before launching.");
  }
  if (form.lore.length > 2000) issues.push("Lore must be 2,000 characters or fewer.");
  if (form.website && !/^https?:\/\/\S+$/.test(form.website)) {
    issues.push("Website must start with http:// or https://.");
  }
  for (const [label, value] of [
    ["Twitter", form.twitter],
    ["Telegram", form.telegram],
    ["Website", form.website],
  ] as const) {
    if (value.length > 120) issues.push(`${label} must be 120 characters or fewer.`);
  }
  if (!CLUSTERS.has(form.cluster)) issues.push("Cluster must be devnet or mainnet-beta.");
  if (form.decimals < 0 || form.decimals > 9) issues.push("Decimals must be from 0 to 9.");
  try {
    humanToBaseUnits(form.supplyHuman, form.decimals);
  } catch (error) {
    issues.push(error instanceof Error ? error.message : "Supply is invalid.");
  }
  return issues;
}

export function formToInput(form: CastForm, aiUsed = false): CastInput {
  const issues = formIssues(form, "save");
  if (issues.length) {
    throw new Error(issues.join(" "));
  }
  return {
    name: form.name,
    ticker: form.ticker,
    tagline: form.tagline,
    description: form.description,
    lore: form.lore,
    website: form.website,
    twitter: form.twitter,
    telegram: form.telegram,
    decimals: form.decimals,
    supplyBaseUnits: humanToBaseUnits(form.supplyHuman, form.decimals).toString(),
    cluster: form.cluster,
    aiUsed,
  };
}

export function castToForm(cast: {
  name: string;
  ticker: string;
  tagline: string;
  description: string;
  lore: string;
  website: string;
  twitter: string;
  telegram: string;
  decimals: number;
  supplyBaseUnits: string;
  cluster: Cluster;
}): CastForm {
  return {
    name: cast.name,
    ticker: cast.ticker,
    tagline: cast.tagline,
    description: cast.description,
    lore: cast.lore,
    website: cast.website,
    twitter: cast.twitter,
    telegram: cast.telegram,
    decimals: cast.decimals,
    supplyHuman: baseUnitsToHuman(cast.supplyBaseUnits, cast.decimals),
    cluster: cast.cluster,
  };
}
