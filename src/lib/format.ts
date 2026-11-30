import type { Cluster } from "@/lib/types";

export function shortAddress(value: string): string {
  if (value.length <= 10) return value;
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

export function lamportsToSol(lamports: number): string {
  return (lamports / 1_000_000_000).toLocaleString("en-US", {
    maximumFractionDigits: 4,
    minimumFractionDigits: 4,
  });
}

export function formatSupply(baseUnits: string, decimals: number): string {
  const value = BigInt(baseUnits);
  const scale = 10n ** BigInt(decimals);
  const whole = value / scale;
  const fraction = value % scale;
  const wholeText = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (fraction === 0n) return wholeText;
  const fractionText = fraction.toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${wholeText}.${fractionText}`;
}

export function explorerAccount(address: string, cluster: Cluster): string {
  const base = `https://explorer.solana.com/address/${address}`;
  return cluster === "devnet" ? `${base}?cluster=devnet` : base;
}

export function explorerTx(signature: string, cluster: Cluster): string {
  const base = `https://explorer.solana.com/tx/${signature}`;
  return cluster === "devnet" ? `${base}?cluster=devnet` : base;
}

export function clusterLabel(cluster: Cluster): string {
  return cluster === "devnet" ? "Devnet" : "Mainnet";
}
