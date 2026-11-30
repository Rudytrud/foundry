import { Connection, PublicKey } from "@solana/web3.js";
import { decidePublish } from "@/lib/chain/decide";
import { solanaReader, type ChainReader } from "@/lib/chain/reader";
import { IntegrationError } from "@/lib/errors";
import { metadataUri, resolveSiteUrl, rpcForCluster } from "@/lib/integrations";
import type { Project } from "@/lib/projects/model";
import { ownsProject } from "@/lib/projects/model";
import type { FileProjectStore } from "@/lib/projects/file";
import type { SupabaseProjectStore } from "@/lib/projects/supabase";
import type { Actor } from "@/lib/types";

type Store = FileProjectStore | SupabaseProjectStore;

export async function confirmProjectMint(input: {
  store: Store;
  actor: Actor;
  id: string;
  signature: string;
  mint: string;
  creator: string;
  reader?: ChainReader;
}): Promise<Project> {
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
  const project = await input.store.get(input.id);
  if (!project || !ownsProject(project, input.actor)) {
    throw new IntegrationError("Project not found.", "not_found");
  }
  if (!project.brand) throw new IntegrationError("The project has no brand to put on the mint.", "invalid");
  if (project.launch.mint === mintKey.toBase58() && project.launch.signature === input.signature) {
    return project;
  }
  const site = resolveSiteUrl();
  if (!site.url) {
    throw new IntegrationError(site.warning || "Set NEXT_PUBLIC_SITE_URL.", "integration_unconfigured", {
      missing: ["NEXT_PUBLIC_SITE_URL"],
    });
  }
  const uri = metadataUri(site.url, project.id);
  const rpc = rpcForCluster(project.cluster);
  if (!rpc.serverUrl) {
    throw new IntegrationError("No RPC URL is configured for this cluster.", "integration_unconfigured", {
      missing: rpc.missingForServer,
    });
  }
  const reader = input.reader ?? solanaReader(new Connection(rpc.serverUrl, "confirmed"));
  const [signature, mintAccount, balance] = await Promise.all([
    reader.readSignature(input.signature),
    reader.readMint(mintKey.toBase58()),
    reader.readBalance(mintKey.toBase58(), creatorKey.toBase58()),
  ]);
  const decision = decidePublish({
    expected: {
      supplyBaseUnits: BigInt(project.supplyBaseUnits),
      decimals: project.decimals,
      name: project.brand.name,
      symbol: project.brand.ticker,
      uri,
      creator: creatorKey.toBase58(),
    },
    signature,
    mint: mintAccount,
    recipientBalance: balance,
  });
  if (!decision.ok) {
    if (!decision.retry) await input.store.markLaunchFailed(input.id, input.actor, decision.reason);
    throw new IntegrationError(decision.reason, "conflict", { retry: decision.retry });
  }
  return input.store.confirmLaunch(input.id, input.actor, {
    mint: mintKey.toBase58(),
    signature: input.signature,
    creatorWallet: creatorKey.toBase58(),
    metadataUri: uri,
  });
}
