import { GET } from "@/app/api/health/route";
import { SiteFrame } from "@/components/site-frame";

export const dynamic = "force-dynamic";
export const metadata = { title: "Status" };

type Health = {
  ai: { configured: boolean; provider: string | null; model: string | null; missing: string[] };
  supabase: { configured: boolean; missing: string[]; adminMissing: string[] };
  site: { source: string; warning: string | null; configured: boolean };
  devnet: { source: string; usingPublicDefault: boolean; host: string | null; missingForBrowser: string[]; probe: { state: string; detail: string } };
  mainnet: { source: string; host: string | null; missingForBrowser: string[]; missingForServer: string[]; probe: { state: string; detail: string } };
  persistence: { mode: string | null; state: string; detail: string };
};

export default async function StatusPage() {
  let health: Health | null = null;
  let error: string | null = null;
  try {
    const response = await GET();
    health = (await response.json()) as Health;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "The status check failed.";
  }

  return (
    <SiteFrame>
      <h1 className="font-display text-4xl sm:text-5xl">Status</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        A missing credential is shown as a blocker. Foundry does not fill in a successful AI draft, a confirmed mint, or a Supabase write.
      </p>
      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      {health ? (
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <Card
            title="Model"
            state={health.ai.configured ? "configured" : "blocked"}
            detail={
              health.ai.configured
                ? `${health.ai.provider} · ${health.ai.model}`
                : `Missing ${health.ai.missing.join(", ")}`
            }
          />
          <Card
            title="Supabase"
            state={health.supabase.configured ? "configured" : "blocked"}
            detail={
              health.supabase.configured
                ? health.supabase.adminMissing.length
                  ? `Publishable key is set. Publishing still needs ${health.supabase.adminMissing.join(", ")}.`
                  : "Publishable key and secret key are set."
                : `Missing ${health.supabase.missing.join(", ")}`
            }
          />
          <Card
            title="Persistence"
            state={health.persistence.state === "ok" ? "live" : "blocked"}
            detail={`${health.persistence.mode ?? "none"} · ${health.persistence.detail}`}
          />
          <Card
            title="Site URL"
            state={health.site.configured ? "configured" : "blocked"}
            detail={health.site.warning || `Source: ${health.site.source}`}
          />
          <Card
            title="Devnet RPC"
            state={health.devnet.probe.state === "ok" ? "live" : health.devnet.probe.state}
            detail={`${health.devnet.usingPublicDefault ? "Public default. " : ""}${health.devnet.host ?? "no host"} · ${health.devnet.probe.detail}`}
          />
          <Card
            title="Mainnet RPC"
            state={health.mainnet.probe.state === "ok" ? "live" : "blocked"}
            detail={
              health.mainnet.host
                ? `${health.mainnet.host} · ${health.mainnet.probe.detail}`
                : `Missing ${[...health.mainnet.missingForBrowser, ...health.mainnet.missingForServer].join(", ")}`
            }
          />
        </div>
      ) : null}
    </SiteFrame>
  );
}

function Card({ title, state, detail }: { title: string; state: string; detail: string }) {
  return (
    <article className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">{title}</h2>
        <span className="font-mono text-xs tracking-wide text-primary uppercase">{state}</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
    </article>
  );
}
