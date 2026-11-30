export type MarketListing = {
  priceUsd: number | null;
  marketCap: number | null;
  liquidityUsd: number | null;
  volume24h: number | null;
  pairAddress: string | null;
  url: string | null;
  source: "dexscreener";
};

type Pair = {
  priceUsd?: string;
  marketCap?: number;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  pairAddress?: string;
  url?: string;
};

function numberOrNull(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseDexScreener(body: unknown): MarketListing | null {
  const pairs = (body as { pairs?: Pair[] | null })?.pairs;
  if (!Array.isArray(pairs) || pairs.length === 0) return null;
  const pair = pairs[0];
  if (!pair) return null;
  return {
    priceUsd: numberOrNull(pair.priceUsd),
    marketCap: numberOrNull(pair.marketCap ?? pair.fdv),
    liquidityUsd: numberOrNull(pair.liquidity?.usd),
    volume24h: numberOrNull(pair.volume?.h24),
    pairAddress: pair.pairAddress ?? null,
    url: pair.url ?? null,
    source: "dexscreener",
  };
}

export async function lookupMarket(
  mint: string | null,
  cluster: "devnet" | "mainnet-beta",
  fetchImpl: typeof fetch = fetch,
): Promise<{ listing: MarketListing | null; detail: string }> {
  if (!mint) return { listing: null, detail: "No confirmed contract address yet." };
  if (cluster !== "mainnet-beta") {
    return {
      listing: null,
      detail: "Market data providers index mainnet. This contract is on devnet, so no price is shown.",
    };
  }
  try {
    const response = await fetchImpl(`https://api.dexscreener.com/latest/dex/tokens/${mint}`, {
      headers: { accept: "application/json" },
    });
    if (!response.ok) {
      return { listing: null, detail: `DexScreener returned ${response.status}.` };
    }
    const listing = parseDexScreener(await response.json());
    if (!listing) return { listing: null, detail: "DexScreener has no pair for this mint." };
    return { listing, detail: "Live pair data from DexScreener." };
  } catch (error) {
    return {
      listing: null,
      detail: error instanceof Error ? error.message : "The market request failed.",
    };
  }
}
