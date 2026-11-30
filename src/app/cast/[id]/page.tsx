import Link from "next/link";
import { notFound } from "next/navigation";
import { LaunchPanel } from "@/components/launch-panel";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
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
        <PageHeader eyebrow="[Cast] Confirmed" title={cast.name}>
          <p>This cast is already confirmed on chain.</p>
        </PageHeader>
        <div className="page-grid py-12">
          <Link href={`/t/${cast.mint}`} className={buttonVariants({ size: "lg" })}>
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
      <PageHeader eyebrow="[Cast] Draft · not deployed" title={cast.name}>
        <p>{cast.tagline || "Review the details, then sign the Token-2022 mint with your wallet."}</p>
      </PageHeader>
      <div className="page-grid grid gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/mark/${cast.id}`} alt={`${cast.name} mark`} className="aspect-square w-full rounded-lg border border-hairline" />
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge>${cast.ticker}</Badge>
            <Badge variant="outline">{clusterLabel(cast.cluster)}</Badge>
          </div>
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
