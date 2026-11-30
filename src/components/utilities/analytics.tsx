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
      <h2 className="text-3xl tracking-tight">Token analytics</h2>
      <p className="mt-2 max-w-xl text-sm text-[#73736F]">{detail}</p>
      <dl className="mt-6 grid gap-px bg-[#DCDAD4] sm:grid-cols-4">
        {rows.map(([label, value]) => (
          <div key={label} className="bg-[#F5F4F0] p-4">
            <dt className="text-xs text-[#73736F]">{label}</dt>
            <dd className="mt-2 text-lg">{value}</dd>
          </div>
        ))}
      </dl>
      {market?.pairAddress ? (
        <iframe
          title="DexScreener chart"
          src={`https://dexscreener.com/solana/${market.pairAddress}?embed=1&theme=light`}
          className="mt-6 h-[420px] w-full border border-[#DCDAD4]"
        />
      ) : (
        <p className="mt-6 text-sm text-[#73736F]">No chart is embedded because no pair address was returned.</p>
      )}
      {project.launch.mint ? (
        <a className="mt-4 inline-block text-sm underline" href={explorerAccount(project.launch.mint, project.cluster)}>
          View the mint
        </a>
      ) : null}
    </div>
  );
}
