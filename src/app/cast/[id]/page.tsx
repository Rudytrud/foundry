import Link from "next/link";
import { notFound } from "next/navigation";
import { LaunchPanel } from "@/components/launch-panel";
import { SiteFrame } from "@/components/site-frame";
import { Badge } from "@/components/ui/badge";
import {
  mainnetBlockers,
  metadataUri,
  resolveSiteUrl,
  rpcForCluster,
} from "@/lib/integrations";
import { readActor } from "@/lib/session";
import { getStore } from "@/lib/store";
import { clusterLabel, formatSupply } from "@/lib/format";
import { castToForm, formIssues } from "@/lib/validate";

export const dynamic = "force-dynamic";

function hostOf(url: string | null): string {
  if (!url) return "unconfigured";
  try {
    return new URL(url).host;
  } catch {
    return "unparseable";
  }
}

export default async function CastPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await getStore();
  const { actor } = await readActor();
  const cast = await store.get(id);
  if (!cast) notFound();
  const owns =
    actor &&
    (actor.kind === "user" ? cast.ownerId === actor.userId : cast.guestKey === actor.guestKey);
  if (cast.status !== "published" && !owns) notFound();
  if (cast.status === "published" && cast.mint) {
    return (
      <SiteFrame>
        <div className="page-grid py-20 lg:py-28">
          <p className="eyebrow">[Cast] Confirmed</p>
          <h1 className="display-section mt-5">{cast.name}</h1>
          <p className="mt-5 text-muted-foreground">This cast is already confirmed.</p>
          <Link href={`/t/${cast.mint}`} className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-medium text-stone hover:bg-[#2a2a26]">
            Open the token
          </Link>
        </div>
      </SiteFrame>
    );
  }

  const rpc = rpcForCluster(cast.cluster);
  const site = resolveSiteUrl();
  const uri = site.url ? metadataUri(site.url, cast.id) : null;
  const blockers = [
    ...formIssues(castToForm(cast), "launch"),
    ...rpc.missingForBrowser.map((item) => `Browser RPC is missing ${item}.`),
    ...(uri ? [] : ["Set NEXT_PUBLIC_SITE_URL so the metadata URI can be written on chain."]),
    ...(uri && uri.length > 200
      ? ["The metadata URI is longer than 200 characters. Shorten NEXT_PUBLIC_SITE_URL."]
      : []),
    ...(cast.cluster === "mainnet-beta" ? mainnetBlockers(site) : []),
  ];
  const rpcNote = rpc.usingPublicDefault
    ? "Using the public devnet RPC at api.devnet.solana.com. It is rate limited and shared."
    : `RPC host for the browser: ${hostOf(rpc.browserUrl)}.`;

  return (
    <SiteFrame>
      <div className="page-grid grid gap-10 py-14 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/mark/${cast.id}`} alt={`${cast.name} mark`} className="aspect-square w-full rounded-xl border border-hairline" />
          <p className="eyebrow mt-6">[Cast] Draft</p>
          <h1 className="mt-3 font-display text-5xl leading-none">{cast.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>${cast.ticker}</Badge>
            <Badge variant="outline">{clusterLabel(cast.cluster)}</Badge>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{cast.tagline}</p>
          <p className="mt-3 text-sm leading-relaxed">{cast.description}</p>
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            {formatSupply(cast.supplyBaseUnits, cast.decimals)} · {cast.decimals} decimals
          </p>
          {cast.error ? <p className="mt-3 text-sm text-destructive">Last attempt: {cast.error}</p> : null}
        </div>
        <div className="lg:col-span-8">
          <LaunchPanel
            cast={cast}
            rpcUrl={rpc.browserUrl}
            rpcNote={rpcNote}
            metadataUri={uri}
            siteWarning={site.warning}
            blockers={blockers}
          />
        </div>
      </div>
    </SiteFrame>
  );
}
