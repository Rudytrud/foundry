import type { Cluster } from "@/lib/types";

export type SiteResolution = {
  url: string | null;
  source: "NEXT_PUBLIC_SITE_URL" | "VERCEL_URL" | "dev-default" | "missing";
  warning: string | null;
};

export type RpcResolution = {
  browserUrl: string | null;
  serverUrl: string | null;
  source: string;
  usingPublicDefault: boolean;
  missingForBrowser: string[];
  missingForServer: string[];
};

type Env = Record<string, string | undefined>;

export function resolveSiteUrl(env: Env = process.env): SiteResolution {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return {
      url: configured.replace(/\/$/, ""),
      source: "NEXT_PUBLIC_SITE_URL",
      warning: null,
    };
  }
  if (env.VERCEL_URL) {
    return {
      url: `https://${env.VERCEL_URL}`.replace(/\/$/, ""),
      source: "VERCEL_URL",
      warning:
        "NEXT_PUBLIC_SITE_URL is unset, so metadata URIs use the Vercel host. Set the public site URL if a custom domain should appear on chain.",
    };
  }
  if (env.NODE_ENV !== "production") {
    return {
      url: "http://127.0.0.1:43123",
      source: "dev-default",
      warning:
        "NEXT_PUBLIC_SITE_URL is unset. Metadata URIs point at http://127.0.0.1:43123 and only resolve on this machine.",
    };
  }
  return {
    url: null,
    source: "missing",
    warning: "Set NEXT_PUBLIC_SITE_URL before building a mint transaction.",
  };
}

export function resolveDevnetRpc(env: Env = process.env): RpcResolution {
  const server = env.SOLANA_DEVNET_RPC_URL?.trim() || null;
  const browser = env.NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL?.trim() || null;
  if (!server && !browser) {
    const url = "https://api.devnet.solana.com";
    return {
      browserUrl: url,
      serverUrl: url,
      source: "public-devnet-default",
      usingPublicDefault: true,
      missingForBrowser: [],
      missingForServer: [],
    };
  }
  return {
    browserUrl: browser,
    serverUrl: server || browser,
    source: browser
      ? "NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL"
      : "SOLANA_DEVNET_RPC_URL",
    usingPublicDefault: false,
    missingForBrowser: browser ? [] : ["NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL"],
    missingForServer: server || browser ? [] : ["SOLANA_DEVNET_RPC_URL"],
  };
}

export function resolveMainnetRpc(env: Env = process.env): RpcResolution {
  const server = env.SOLANA_MAINNET_RPC_URL?.trim() || null;
  const browser = env.NEXT_PUBLIC_SOLANA_MAINNET_RPC_URL?.trim() || null;
  return {
    browserUrl: browser,
    serverUrl: server || browser,
    source: browser
      ? "NEXT_PUBLIC_SOLANA_MAINNET_RPC_URL"
      : server
        ? "SOLANA_MAINNET_RPC_URL"
        : "missing",
    usingPublicDefault: false,
    missingForBrowser: browser ? [] : ["NEXT_PUBLIC_SOLANA_MAINNET_RPC_URL"],
    missingForServer: server || browser ? [] : ["SOLANA_MAINNET_RPC_URL"],
  };
}

export function rpcForCluster(cluster: Cluster, env: Env = process.env): RpcResolution {
  return cluster === "devnet" ? resolveDevnetRpc(env) : resolveMainnetRpc(env);
}

export function metadataUri(siteUrl: string, id: string): string {
  return `${siteUrl.replace(/\/$/, "")}/api/meta/${id}`;
}

export function mainnetBlockers(site: SiteResolution): string[] {
  const blockers: string[] = [];
  if (!site.url || site.source !== "NEXT_PUBLIC_SITE_URL") {
    blockers.push("Set NEXT_PUBLIC_SITE_URL to the public https origin before a mainnet launch.");
  } else if (!site.url.startsWith("https://") || /localhost|127\.0\.0\.1/.test(site.url)) {
    blockers.push("Mainnet metadata must use a public https NEXT_PUBLIC_SITE_URL.");
  }
  return blockers;
}

export function supabasePublicConfig(env: Env = process.env): {
  configured: boolean;
  url: string | null;
  publishableKey: string | null;
  missing: string[];
} {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const publishableKey =
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    null;
  const missing: string[] = [];
  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!publishableKey) {
    missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }
  return { configured: Boolean(url && publishableKey), url, publishableKey, missing };
}

export function supabaseAdminMissing(env: Env = process.env): string[] {
  if (env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim()) return [];
  return ["SUPABASE_SECRET_KEY"];
}

export function isSupabaseConfigured(env: Env = process.env): boolean {
  return supabasePublicConfig(env).configured;
}
