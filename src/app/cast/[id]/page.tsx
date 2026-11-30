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
        <h1 className="font-display text-4xl">{cast.name}</h1>
        <p className="mt-3 text-muted-foreground">This cast is already confirmed.</p>
        <Link href={`/t/${cast.mint}`} className="mt-4 inline-block underline">
          Open the token
        </Link>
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
      <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/mark/${cast.id}`} alt="" className="aspect-square w-full rounded-2xl" />
          <h1 className="mt-4 font-display text-4xl">{cast.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant="secondary">${cast.ticker}</Badge>
            <Badge variant="outline">{clusterLabel(cast.cluster)}</Badge>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{cast.tagline}</p>
          <p className="mt-3 text-sm">{cast.description}</p>
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            {formatSupply(cast.supplyBaseUnits, cast.decimals)} · {cast.decimals} decimals
          </p>
          {cast.error ? <p className="mt-3 text-sm text-destructive">Last attempt: {cast.error}</p> : null}
        </div>
        <LaunchPanel
          cast={cast}
          rpcUrl={rpc.browserUrl}
          rpcNote={rpcNote}
          metadataUri={uri}
          siteWarning={site.warning}
          blockers={blockers}
        />
      </div>
    </SiteFrame>
  );
}
