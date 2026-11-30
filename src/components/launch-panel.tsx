"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

  const stage =
    phase.name === "published"
      ? "Confirmed"
      : phase.name === "working"
        ? "In progress"
        : phase.name === "error"
          ? "Needs attention"
          : blocked
            ? "Blocked"
            : "Ready";

  return (
    <section aria-labelledby="launch-title" data-tone="charcoal" className="tone-charcoal overflow-hidden rounded-md border border-hairline shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline p-5 sm:p-6">
        <div>
          <p className="eyebrow !text-orange">Inspection · Token-2022 · {clusterLabel(cast.cluster)}</p>
          <h2 id="launch-title" className="display-section mt-3 !text-4xl sm:!text-5xl">
            Sign the <em>mint</em>
          </h2>
        </div>
        <Badge variant={phase.name === "error" || blocked ? "destructive" : phase.name === "published" ? "default" : "outline"}>
          {stage}
        </Badge>
      </div>
      <div className="grid gap-px bg-hairline lg:grid-cols-2">
        <div className="bg-card p-5 sm:p-6">
          <p className="eyebrow !text-orange">Transaction</p>
          <ol className="mt-4 divide-y divide-hairline border-y border-hairline text-sm">
            {MINT_STEPS.map((step, index) => (
              <li key={step} className="flex gap-4 py-3">
                <span className="font-mono text-xs tracking-[0.1em] text-muted-foreground">[0{index + 1}]</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{rpcNote}</p>
          {siteWarning ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{siteWarning}</p> : null}
        </div>
        <div className="bg-card p-5 sm:p-6">
          <p className="eyebrow !text-orange">Cost</p>
          <div className="mt-4 text-sm leading-relaxed">
            {estimate ? (
              <p>
                Rent-exempt mint: <span className="font-mono">{lamportsToSol(estimate.rent)} SOL</span>. Two signatures add about{" "}
                <span className="font-mono">{lamportsToSol(estimate.fee)} SOL</span> in fees. This is an estimate from the RPC, not a quote.
              </p>
            ) : estimateError ? (
              <p className="text-destructive">Could not estimate rent. {estimateError}</p>
            ) : rpcUrl ? (
              <p className="text-muted-foreground">Reading rent from the RPC…</p>
            ) : (
              <p className="text-muted-foreground">No RPC is available to estimate rent.</p>
            )}
          </div>
          {blockers.length ? (
            <div className="mt-5">
              <p className="eyebrow text-destructive">Blockers</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-destructive">
                {blockers.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      <div className="p-5 sm:p-6">
        {mainnet ? (
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-orange"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
            />
            <span>I understand this spends real SOL on mainnet and creates a real token.</span>
          </label>
        ) : (
          <Button type="button" variant="outline" onClick={airdropSol}>
            Request 1 devnet SOL
          </Button>
        )}
        {airdrop ? <p className="mt-3 break-all text-sm text-muted-foreground">{airdrop}</p> : null}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Button
            type="button"
            size="lg"
            disabled={blocked || phase.name === "working" || (mainnet && !accepted)}
            onClick={launch}
          >
            {phase.name === "working" ? phase.label : "Build, simulate, and sign"}
            {phase.name === "working" ? null : <ArrowUpRight />}
          </Button>
          <Link href={`/studio/${cast.id}`} className="text-sm underline decoration-current/40 underline-offset-4 hover:decoration-current">
            Edit the project
          </Link>
        </div>
        {phase.name === "working" ? (
          <p role="status" className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <span className="size-1.5 animate-pulse rounded-full bg-orange" />
            {phase.label}
          </p>
        ) : null}
        {phase.name === "error" ? (
          <div role="alert" className="mt-5 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            <p>{phase.message}</p>
            {phase.missing?.length ? (
              <p className="mt-1 font-mono text-xs">Missing: {phase.missing.join(", ")}</p>
            ) : null}
          </div>
        ) : null}
        {phase.name === "published" ? (
          <p role="status" className="mt-5 rounded-md border border-hairline bg-background p-4 text-sm">
            Recorded after confirmation.{" "}
            <a className="inline-flex items-center gap-1 underline decoration-current/40 underline-offset-4 hover:decoration-current" href={explorerTx(phase.signature, cast.cluster)}>
              View the transaction <ArrowUpRight className="size-3.5" />
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
