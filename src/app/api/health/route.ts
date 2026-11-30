import { NextResponse } from "next/server";
import { Connection } from "@solana/web3.js";
import { selectAiProvider } from "@/lib/ai";
import {
  isSupabaseConfigured,
  resolveDevnetRpc,
  resolveMainnetRpc,
  resolveSiteUrl,
  supabaseAdminMissing,
  supabasePublicConfig,
} from "@/lib/integrations";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

async function probe(url: string | null): Promise<{ state: "skipped" | "ok" | "error"; detail: string }> {
  if (!url) return { state: "skipped", detail: "No RPC URL is configured." };
  try {
    const version = await Promise.race([
      new Connection(url, "confirmed").getVersion(),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("RPC timed out after 5 seconds.")), 5000);
      }),
    ]);
    return { state: "ok", detail: `solana-core ${version["solana-core"]}` };
  } catch (error) {
    return {
      state: "error",
      detail: error instanceof Error ? error.message : "RPC request failed.",
    };
  }
}

export async function GET() {
  const ai = selectAiProvider(process.env);
  const supabase = supabasePublicConfig();
  const site = resolveSiteUrl();
  const devnet = resolveDevnetRpc();
  const mainnet = resolveMainnetRpc();
  let persistence: { mode: string | null; state: string; detail: string } = {
    mode: null,
    state: "unconfigured",
    detail: "Supabase is not configured. Local dev uses .data/casts.json.",
  };
  try {
    const store = await getStore();
    await store.listPublished();
    persistence = {
      mode: store.mode,
      state: "ok",
      detail:
        store.mode === "supabase"
          ? "Read a page of published projects from Supabase."
          : "Read published projects from the local file store. This is not Supabase.",
    };
  } catch (error) {
    persistence = {
      mode: isSupabaseConfigured() ? "supabase" : null,
      state: "error",
      detail: error instanceof Error ? error.message : "Persistence check failed.",
    };
  }
  const [devnetProbe, mainnetProbe] = await Promise.all([
    probe(devnet.serverUrl),
    probe(mainnet.serverUrl),
  ]);
  const hostOf = (url: string | null) => {
    if (!url) return null;
    try {
      return new URL(url).host;
    } catch {
      return "unparseable";
    }
  };
  return NextResponse.json({
    ai: {
      configured: Boolean(ai.provider),
      provider: ai.provider?.id ?? null,
      model: ai.provider?.model ?? null,
      missing: ai.missing,
    },
    supabase: {
      configured: supabase.configured,
      missing: supabase.missing,
      adminMissing: supabase.configured ? supabaseAdminMissing() : ["SUPABASE_SECRET_KEY"],
    },
    site: { source: site.source, warning: site.warning, configured: Boolean(site.url) },
    devnet: {
      source: devnet.source,
      usingPublicDefault: devnet.usingPublicDefault,
      host: hostOf(devnet.serverUrl),
      missingForBrowser: devnet.missingForBrowser,
      probe: devnetProbe,
    },
    mainnet: {
      source: mainnet.source,
      host: hostOf(mainnet.serverUrl),
      missingForBrowser: mainnet.missingForBrowser,
      missingForServer: mainnet.missingForServer,
      probe: mainnetProbe,
    },
    persistence,
  });
}
