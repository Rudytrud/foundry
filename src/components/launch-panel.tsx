"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { Button } from "@/components/ui/button";
import { buildMintTransaction, MINT_STEPS, rentExemptSpace } from "@/lib/chain/build";
import { clusterLabel, explorerTx, lamportsToSol } from "@/lib/format";
import type { Cast } from "@/lib/types";

type Phase =
  | { name: "idle" }
  | { name: "working"; label: string }
  | { name: "published"; signature: string }
  | { name: "error"; message: string; missing?: string[] };

function detectWallet() {
  if (typeof window === "undefined") return null;
  if (window.phantom?.solana?.isPhantom) return { name: "Phantom", provider: window.phantom.solana };
  if (window.solana?.isPhantom) return { name: "Phantom", provider: window.solana };
  if (window.solflare?.isSolflare) return { name: "Solflare", provider: window.solflare };
  return null;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function LaunchPanel({
  cast,
  rpcUrl,
  rpcNote,
  metadataUri,
  siteWarning,
  blockers,
  publishPath,
}: {
  cast: Cast;
  rpcUrl: string | null;
  rpcNote: string;
  metadataUri: string | null;
  siteWarning: string | null;
  blockers: string[];
  publishPath?: string;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const [accepted, setAccepted] = useState(false);
  const [estimate, setEstimate] = useState<{ rent: number; fee: number } | null>(null);
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const [airdrop, setAirdrop] = useState<string | null>(null);
  const blocked = blockers.length > 0 || !rpcUrl || !metadataUri;
  const mainnet = cast.cluster === "mainnet-beta";

  useEffect(() => {
    if (!rpcUrl || !metadataUri) return;
    let cancel = false;
    const connection = new Connection(rpcUrl, "confirmed");
    const space = rentExemptSpace({
      mint: PublicKey.default,
      name: cast.name,
      symbol: cast.ticker,
      uri: metadataUri,
    });
    connection
      .getMinimumBalanceForRentExemption(space.rentSpace)
      .then((rent) => {
        if (!cancel) setEstimate({ rent, fee: 10_000 });
      })
      .catch((error: unknown) => {
        if (!cancel) {
          setEstimateError(error instanceof Error ? error.message : "Could not read rent from the RPC.");
        }
      });
    return () => {
      cancel = true;
    };
  }, [rpcUrl, metadataUri, cast.name, cast.ticker]);

  async function airdropSol() {
    const wallet = detectWallet();
    if (!wallet || !rpcUrl) {
      setAirdrop("Connect Phantom or Solflare on devnet before requesting an airdrop.");
      return;
    }
    try {
      const connected = await wallet.provider.connect();
      const connection = new Connection(rpcUrl, "confirmed");
      const signature = await connection.requestAirdrop(
        new PublicKey(connected.publicKey.toString()),
        1_000_000_000,
      );
      setAirdrop(`Airdrop submitted: ${signature}`);
    } catch (error) {
      setAirdrop(error instanceof Error ? error.message : "Airdrop failed.");
    }
  }

  async function launch() {
    if (!rpcUrl || !metadataUri) return;
    setPhase({ name: "working", label: "Looking for a wallet" });
    try {
      const wallet = detectWallet();
      if (!wallet) {
        setPhase({
          name: "error",
          message: "No Phantom or Solflare provider was found. Install one and refresh this page.",
        });
        return;
      }
      const connected = await wallet.provider.connect();
      const payer = new PublicKey(connected.publicKey.toString());
      const mint = Keypair.generate();
      const connection = new Connection(rpcUrl, "confirmed");
      setPhase({ name: "working", label: "Building the Token-2022 transaction" });
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("confirmed");
      const space = rentExemptSpace({
        mint: mint.publicKey,
        name: cast.name,
        symbol: cast.ticker,
        uri: metadataUri,
      });
      const rentLamports = await connection.getMinimumBalanceForRentExemption(space.rentSpace);
      const transaction = buildMintTransaction({
        payer,
        mint: mint.publicKey,
        decimals: cast.decimals,
        supplyBaseUnits: BigInt(cast.supplyBaseUnits),
        name: cast.name,
        symbol: cast.ticker,
        uri: metadataUri,
        recentBlockhash: blockhash,
        rentLamports,
      });
      transaction.partialSign(mint);
      setPhase({ name: "working", label: "Simulating on the cluster" });
      const simulation = await connection.simulateTransaction(transaction);
      if (simulation.value.err) {
        const logs = simulation.value.logs?.slice(-6).join(" ") ?? "No logs.";
        setPhase({
          name: "error",
          message: `Simulation failed, so nothing was sent. ${logs}`,
        });
        return;
      }
      setPhase({ name: "working", label: `Approve the transaction in ${wallet.name}` });
      const signed = await wallet.provider.signTransaction(transaction);
      const signature = await connection.sendRawTransaction(signed.serialize());
      setPhase({ name: "working", label: "Waiting for the cluster to confirm" });
      await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, "confirmed");
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const response = await fetch(publishPath ?? `/api/casts/${cast.id}/publish`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            signature,
            mint: mint.publicKey.toBase58(),
            creator: payer.toBase58(),
          }),
        });
        const body = (await response.json()) as {
          error?: string;
          missing?: string[];
          retry?: boolean;
          cast?: { mint: string };
          project?: { launch?: { mint?: string | null }; slug?: string };
        };
        const confirmedMint = body.cast?.mint || body.project?.launch?.mint;
        if (response.ok && confirmedMint) {
          setPhase({ name: "published", signature });
          router.push(body.project?.slug ? `/p/${body.project.slug}` : `/t/${confirmedMint}`);
          router.refresh();
          return;
        }
        if (body.retry && attempt < 7) {
          await sleep(1500);
          continue;
        }
        setPhase({
          name: "error",
          message:
            body.error ||
            "The transaction may have confirmed, but Foundry did not record it as published.",
          missing: body.missing,
        });
        return;
      }
    } catch (error) {
      setPhase({
        name: "error",
        message: error instanceof Error ? error.message : "The wallet or cluster rejected the launch.",
      });
    }
  }

  return (
    <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-6">
      <p className="text-xs tracking-[0.16em] text-primary uppercase">{clusterLabel(cast.cluster)}</p>
      <h2 className="mt-1 font-display text-3xl">Sign the mint</h2>
      <p className="mt-2 text-sm text-muted-foreground">{rpcNote}</p>
      {siteWarning ? <p className="mt-2 text-sm text-muted-foreground">{siteWarning}</p> : null}
      <ol className="mt-4 space-y-1 text-sm">
        {MINT_STEPS.map((step, index) => (
          <li key={step}>
            <span className="mr-2 font-mono text-xs text-muted-foreground">0{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <div className="mt-4 text-sm">
        {estimate ? (
          <p>
            Rent-exempt mint: {lamportsToSol(estimate.rent)} SOL. Two signatures add about{" "}
            {lamportsToSol(estimate.fee)} SOL in fees. This is an estimate from the RPC, not a quote.
          </p>
        ) : estimateError ? (
          <p className="text-destructive">Could not estimate rent. {estimateError}</p>
        ) : rpcUrl ? (
          <p>Reading rent from the RPC…</p>
        ) : null}
      </div>
      {blockers.length ? (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-destructive">
          {blockers.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {mainnet ? (
        <label className="mt-4 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          <span>I understand this spends real SOL on mainnet and creates a real token.</span>
        </label>
      ) : (
        <Button type="button" variant="outline" className="mt-4" onClick={airdropSol}>
          Request 1 devnet SOL
        </Button>
      )}
      {airdrop ? <p className="mt-2 text-sm text-muted-foreground">{airdrop}</p> : null}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          type="button"
          size="lg"
          disabled={blocked || phase.name === "working" || (mainnet && !accepted)}
          onClick={launch}
        >
          {phase.name === "working" ? phase.label : "Build, simulate, and sign"}
        </Button>
        <Link href={`/studio/${cast.id}`} className="inline-flex h-9 items-center text-sm underline-offset-4 hover:underline">
          Edit the cast
        </Link>
      </div>
      {phase.name === "error" ? (
        <div className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm">
          <p>{phase.message}</p>
          {phase.missing?.length ? (
            <p className="mt-1 font-mono text-xs">Missing: {phase.missing.join(", ")}</p>
          ) : null}
        </div>
      ) : null}
      {phase.name === "published" ? (
        <p className="mt-4 text-sm">
          Recorded after confirmation.{" "}
          <a className="underline" href={explorerTx(phase.signature, cast.cluster)}>
            View the transaction
          </a>
        </p>
      ) : null}
    </section>
  );
}
