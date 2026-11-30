export type SignatureSnapshot = {
  confirmationStatus: "processed" | "confirmed" | "finalized" | null;
  err: unknown;
  feePayer: string | null;
} | null;

export type MintSnapshot = {
  supply: bigint;
  decimals: number;
  mintAuthority: string | null;
  name: string | null;
  symbol: string | null;
  uri: string | null;
} | null;

export type PublishDecision =
  | { ok: true }
  | { ok: false; retry: boolean; reason: string };

export function decidePublish(input: {
  expected: {
    supplyBaseUnits: bigint;
    decimals: number;
    name: string;
    symbol: string;
    uri: string;
    creator: string;
  };
  signature: SignatureSnapshot;
  mint: MintSnapshot;
  recipientBalance: bigint | null;
}): PublishDecision {
  if (!input.signature) {
    return { ok: false, retry: true, reason: "The signature is not visible on the cluster yet." };
  }
  if (input.signature.err) {
    const detail =
      typeof input.signature.err === "string"
        ? input.signature.err
        : JSON.stringify(input.signature.err);
    return {
      ok: false,
      retry: false,
      reason: `The cluster rejected the transaction (${detail}).`,
    };
  }
  const status = input.signature.confirmationStatus;
  if (status !== "confirmed" && status !== "finalized") {
    return {
      ok: false,
      retry: true,
      reason: "The signature is still unconfirmed.",
    };
  }
  if (input.signature.feePayer !== input.expected.creator) {
    return {
      ok: false,
      retry: false,
      reason: "The transaction fee payer is not the wallet that submitted this launch.",
    };
  }
  if (!input.mint) {
    return {
      ok: false,
      retry: false,
      reason: "The mint account does not exist on this cluster.",
    };
  }
  if (input.mint.supply !== input.expected.supplyBaseUnits) {
    return {
      ok: false,
      retry: false,
      reason: "On-chain supply does not match this cast.",
    };
  }
  if (input.mint.decimals !== input.expected.decimals) {
    return {
      ok: false,
      retry: false,
      reason: "On-chain decimals do not match this cast.",
    };
  }
  if (input.mint.mintAuthority !== null) {
    return {
      ok: false,
      retry: false,
      reason: "Mint authority is still set, so the supply is not fixed.",
    };
  }
  if (input.mint.name !== input.expected.name || input.mint.symbol !== input.expected.symbol) {
    return {
      ok: false,
      retry: false,
      reason: "On-chain name or ticker does not match this cast.",
    };
  }
  if (input.mint.uri !== input.expected.uri) {
    return {
      ok: false,
      retry: false,
      reason: "On-chain metadata URI does not match this cast.",
    };
  }
  if (input.recipientBalance !== input.expected.supplyBaseUnits) {
    return {
      ok: false,
      retry: false,
      reason: "The creator's token account does not hold the full supply.",
    };
  }
  return { ok: true };
}
