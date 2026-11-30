import Link from "next/link";
import { notFound } from "next/navigation";
import { Connection } from "@solana/web3.js";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader eyebrow={`[Token] Token-2022 · ${clusterLabel(cast.cluster)}`} title={cast.name} accent={"$" + cast.ticker}>
        <p>{cast.description}</p>
      </PageHeader>
      <div className="page-grid grid gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/mark/${cast.id}`} alt={`${cast.name} mark`} className="aspect-square w-full rounded-lg border border-hairline" />
        </div>
        <div className="lg:col-span-8">
          <div className="flex flex-wrap gap-2">
            <Badge>${cast.ticker}</Badge>
            <Badge variant="outline">{formatSupply(cast.supplyBaseUnits, cast.decimals)}</Badge>
          </div>
          {cast.lore ? <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{cast.lore}</p> : null}
          <dl className="mt-8 grid divide-y divide-hairline border-y border-hairline text-sm sm:grid-cols-2 sm:divide-y-0">
            {[
              ["Mint", <a key="m" className="underline decoration-current/40 underline-offset-4 hover:decoration-current" href={explorerAccount(cast.mint!, cast.cluster)}>{shortAddress(cast.mint!)}</a>],
              ["Transaction", <a key="t" className="underline decoration-current/40 underline-offset-4 hover:decoration-current" href={explorerTx(cast.signature, cast.cluster)}>{shortAddress(cast.signature)}</a>],
              ["Creator", <span key="c" className="font-mono">{shortAddress(cast.creatorWallet)}</span>],
              [
                "Metadata",
                cast.metadataUri ? (
                  <a key="u" className="underline decoration-current/40 underline-offset-4 hover:decoration-current" href={cast.metadataUri}>JSON</a>
                ) : (
                  <span key="u">Not stored</span>
                ),
              ],
            ].map(([label, value], index) => (
              <div key={String(label)} className={`flex items-baseline justify-between gap-4 py-4 sm:px-0 ${index % 2 === 0 ? "sm:pr-6" : "sm:border-l sm:border-hairline sm:pl-6"} ${index > 1 ? "sm:border-t sm:border-hairline" : ""}`}>
                <dt className="eyebrow">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 rounded-lg border border-hairline bg-card p-4 text-sm leading-relaxed">
            <span className="eyebrow mb-2 block">On-chain check</span>
            {chainNote}
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {cast.website ? (
              <a className="underline decoration-current/40 underline-offset-4 hover:decoration-current" href={cast.website}>
                Website
              </a>
            ) : null}
            {cast.twitter ? <span>Twitter {cast.twitter}</span> : null}
            {cast.telegram ? <span>Telegram {cast.telegram}</span> : null}
            <Link href="/explore" className="underline decoration-current/40 underline-offset-4 hover:decoration-current">
              Back to explore
            </Link>
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}
