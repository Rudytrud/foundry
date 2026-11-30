import Link from "next/link";
import { notFound } from "next/navigation";
import { Connection } from "@solana/web3.js";
import { SiteFrame } from "@/components/site-frame";
import { Badge } from "@/components/ui/badge";
import { solanaReader } from "@/lib/chain/reader";
import { clusterLabel, explorerAccount, explorerTx, formatSupply, shortAddress } from "@/lib/format";
import { rpcForCluster } from "@/lib/integrations";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TokenPage({ params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params;
  const store = await getStore();
  const cast = await store.getByMint(mint);
  if (!cast || cast.status !== "published" || !cast.signature || !cast.creatorWallet) notFound();
  const rpc = rpcForCluster(cast.cluster);
  let chainNote = "On-chain check was not run.";
  if (!rpc.serverUrl) {
    chainNote = "No RPC URL is configured, so this page is showing the stored record only.";
  } else {
    try {
      const reader = solanaReader(new Connection(rpc.serverUrl, "confirmed"));
      const account = await Promise.race([
        reader.readMint(cast.mint!),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
      ]);
      if (!account) {
        chainNote = "The RPC did not return the mint within 5 seconds. The stored record is still shown.";
      } else if (account.symbol === cast.ticker && account.supply === BigInt(cast.supplyBaseUnits)) {
        chainNote = `On-chain check matched ${account.symbol} and the stored supply. Mint authority ${account.mintAuthority ? "is still set" : "is revoked"}.`;
      } else {
        chainNote = "The RPC returned a mint that does not match the stored ticker or supply. Treat the chain as the source of truth.";
      }
    } catch (error) {
      chainNote = error instanceof Error ? error.message : "The on-chain check failed.";
    }
  }

  return (
    <SiteFrame>
      <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/mark/${cast.id}`} alt="" className="aspect-square w-full rounded-2xl" />
        <div>
          <p className="text-xs tracking-[0.16em] text-primary uppercase">{clusterLabel(cast.cluster)}</p>
          <h1 className="mt-2 font-display text-5xl">{cast.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>${cast.ticker}</Badge>
            <Badge variant="outline">{formatSupply(cast.supplyBaseUnits, cast.decimals)}</Badge>
          </div>
          <p className="mt-4 max-w-2xl text-lg">{cast.description}</p>
          {cast.lore ? <p className="mt-3 max-w-2xl text-muted-foreground">{cast.lore}</p> : null}
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Mint</dt>
              <dd>
                <a className="underline" href={explorerAccount(cast.mint!, cast.cluster)}>
                  {shortAddress(cast.mint!)}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Transaction</dt>
              <dd>
                <a className="underline" href={explorerTx(cast.signature, cast.cluster)}>
                  {shortAddress(cast.signature)}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Creator</dt>
              <dd>{shortAddress(cast.creatorWallet)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Metadata</dt>
              <dd>
                {cast.metadataUri ? (
                  <a className="underline" href={cast.metadataUri}>
                    JSON
                  </a>
                ) : (
                  "Not stored"
                )}
              </dd>
            </div>
          </dl>
          <p className="mt-6 rounded-xl bg-card p-4 text-sm ring-1 ring-foreground/10">{chainNote}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            {cast.website ? (
              <a className="underline" href={cast.website}>
                Website
              </a>
            ) : null}
            {cast.twitter ? <span>Twitter {cast.twitter}</span> : null}
            {cast.telegram ? <span>Telegram {cast.telegram}</span> : null}
            <Link href="/explore" className="underline">
              Back to explore
            </Link>
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}
