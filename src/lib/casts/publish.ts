import { Connection, PublicKey } from "@solana/web3.js";
import { decidePublish } from "@/lib/chain/decide";
import { solanaReader, type ChainReader } from "@/lib/chain/reader";
import { IntegrationError } from "@/lib/errors";
import { metadataUri, resolveSiteUrl, rpcForCluster } from "@/lib/integrations";
import { formIssues, castToForm } from "@/lib/validate";
import type { CastStore } from "@/lib/store/memory";
import type { Actor, Cast } from "@/lib/types";

export async function publishCast(input: {
  store: CastStore;
  actor: Actor;
  id: string;
  signature: string;
  mint: string;
  creator: string;
  reader?: ChainReader;
}): Promise<Cast> {
  if (!/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(input.signature)) {
    throw new IntegrationError("Signature is not a Solana transaction signature.", "invalid");
  }
  let mintKey: PublicKey;
  let creatorKey: PublicKey;
  try {
    mintKey = new PublicKey(input.mint);
    creatorKey = new PublicKey(input.creator);
  } catch {
    throw new IntegrationError("Mint or creator is not a Solana address.", "invalid");
  }

  const cast = await input.store.get(input.id);
  if (!cast) throw new IntegrationError("Cast not found.", "not_found");
  const owns =
    input.actor.kind === "user"
      ? cast.ownerId === input.actor.userId
      : cast.guestKey === input.actor.guestKey;
  if (!owns) {
    throw new IntegrationError("That cast belongs to another session.", "forbidden", { status: 403 });
  }
  if (cast.status === "published") {
    if (cast.signature === input.signature && cast.mint === mintKey.toBase58()) return cast;
    throw new IntegrationError("This cast is already published.", "conflict");
  }

  const issues = formIssues(castToForm(cast), "launch");
  if (issues.length) {
    throw new IntegrationError(issues.join(" "), "invalid");
  }

  const site = resolveSiteUrl();
  if (!site.url) {
    throw new IntegrationError(site.warning ?? "Site URL is not configured.", "integration_unconfigured", {
      missing: ["NEXT_PUBLIC_SITE_URL"],
    });
  }
  const uri = metadataUri(site.url, cast.id);
  if (uri.length > 200) {
    throw new IntegrationError(
      "The metadata URI is longer than Token-2022 allows (200 characters). Shorten NEXT_PUBLIC_SITE_URL.",
      "invalid",
    );
  }
  if (cast.cluster === "mainnet-beta") {
    const blockers = [
      ...(site.source === "NEXT_PUBLIC_SITE_URL" &&
      site.url.startsWith("https://") &&
      !/localhost|127\.0\.0\.1/.test(site.url)
        ? []
        : ["Set NEXT_PUBLIC_SITE_URL to a public https origin."]),
    ];
    if (blockers.length) {
      throw new IntegrationError(blockers.join(" "), "integration_unconfigured", {
        missing: ["NEXT_PUBLIC_SITE_URL"],
      });
    }
  }

  const rpc = rpcForCluster(cast.cluster);
  if (!rpc.serverUrl) {
    throw new IntegrationError(
      "Foundry cannot verify this cluster because no RPC URL is configured.",
      "integration_unconfigured",
      { missing: rpc.missingForServer },
    );
  }

  const reader =
    input.reader ?? solanaReader(new Connection(rpc.serverUrl, "confirmed"));
  const [signature, mintAccount, balance] = await Promise.all([
    reader.readSignature(input.signature),
    reader.readMint(mintKey.toBase58()),
    reader.readBalance(mintKey.toBase58(), creatorKey.toBase58()),
  ]);
  const decision = decidePublish({
    expected: {
      supplyBaseUnits: BigInt(cast.supplyBaseUnits),
      decimals: cast.decimals,
      name: cast.name,
      symbol: cast.ticker,
      uri,
      creator: creatorKey.toBase58(),
    },
    signature,
    mint: mintAccount,
    recipientBalance: balance,
  });
  if (!decision.ok) {
    if (!decision.retry) {
      await input.store.markFailed(input.id, input.actor, decision.reason);
    }
    throw new IntegrationError(decision.reason, "conflict", { retry: decision.retry });
  }

  return input.store.commitPublished(input.id, input.actor, {
    mint: mintKey.toBase58(),
    signature: input.signature,
    creatorWallet: creatorKey.toBase58(),
    metadataUri: uri,
  });
}
