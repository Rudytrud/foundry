import type { MarketListing } from "@/lib/market";
import type { Project } from "@/lib/projects/model";
import { explorerAccount } from "@/lib/format";

function money(value: number | null): string {
  if (value === null) return "Unavailable";
  return value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: value < 1 ? 6 : 0 });
}

export function AnalyticsPanel({
  project,
  market,
  detail,
}: {
  project: Project;
  market: MarketListing | null;
  detail: string;
}) {
  const rows = [
    ["Price", market ? money(market.priceUsd) : "—"],
    ["Market cap", market ? money(market.marketCap) : "—"],
    ["Liquidity", market ? money(market.liquidityUsd) : "—"],
    ["Volume, 24h", market ? money(market.volume24h) : "—"],
  ];
  return (
    <div>
      <p className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase opacity-70">[Utility] DexScreener</p>
      <h2 className="mt-3 font-display text-4xl leading-none">Token analytics</h2>
      <p className="mt-2 max-w-xl text-sm opacity-70">{detail}</p>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-current/15 bg-current/15 sm:grid-cols-4">
        {rows.map(([label, value]) => (
          <div key={label} className="p-4" style={{ background: "var(--pb)" }}>
            <dt className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase opacity-70">{label}</dt>
            <dd className="mt-3 font-display text-3xl leading-none">{value}</dd>
          </div>
        ))}
      </dl>
      {market?.pairAddress ? (
        <iframe
          title="DexScreener chart"
          src={`https://dexscreener.com/solana/${market.pairAddress}?embed=1&theme=light`}
          className="mt-6 h-[420px] w-full rounded-lg border border-current/15"
        />
      ) : (
        <p className="mt-6 text-sm opacity-70">No chart is embedded because no pair address was returned.</p>
      )}
      {project.launch.mint ? (
        <a className="mt-4 inline-block text-sm underline underline-offset-4" href={explorerAccount(project.launch.mint, project.cluster)}>
          View the mint
        </a>
      ) : null}
    </div>
  );
}
