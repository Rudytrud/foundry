import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { explorerAccount } from "@/lib/format";
import type { Project } from "@/lib/projects/model";
import { UTILITIES } from "@/lib/projects/model";

export type Persistence = "supabase" | "local" | "none";

const PERSIST_COPY: Record<Persistence, string> = {
  supabase: "Persistence: Supabase. Published projects are stored in the database and listed here.",
  local: "Persistence: local development file. Projects are stored on this machine only and are not shared.",
  none: "Persistence: not configured. This deployment has no database, so projects cannot be saved or published and the directory below stays empty.",
};

const STEPS = [
  ["Review your project", "Check the identity, website, utility and copy. The Validation agent lists any blockers."],
  ["Approve the transaction", "Your wallet (Phantom or Solflare) signs the Token-2022 mint. Foundry never holds your keys."],
  ["Publish your creation", "Add the confirmed contract address and list the project in the directory."],
] as const;

function Exhibit({ project }: { project: Project }) {
  const b = project.brand;
  if (!b) return null;
  const util = UTILITIES.find((u) => u.id === project.utility)?.label ?? project.utility;
  const mint = project.launch.mint;
  return (
    <li className="group steel-surface overflow-hidden rounded-md border border-ash/15">
      {/* site preview, drawn from the project's own palette and copy */}
      <Link href={`/p/${project.slug}`} aria-label={`Open ${b.name}`} className="relative block aspect-[16/10] overflow-hidden" style={{ background: b.palette.background, color: b.palette.foreground }}>
        <div className="absolute inset-0 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/projects/${project.id}/assets/logo`} alt={`${b.name} logo`} className="size-10 rounded-md" />
            <span className="font-semibold tracking-tight">{b.name}</span>
          </div>
          <p className="mt-8 max-w-[16ch] text-[clamp(1.6rem,3vw,2.6rem)] font-bold leading-[0.95] tracking-[-0.04em]">{b.tagline}</p>
          <span className="mt-6 inline-block rounded px-3 py-1.5 text-xs font-semibold" style={{ background: b.palette.accent, color: b.palette.background }}>${b.ticker}</span>
        </div>
        <span aria-hidden className="absolute inset-0 transition-opacity group-hover:opacity-0 bg-carbon/10" />
      </Link>
      <div className="grid gap-3 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-2xl font-semibold leading-none tracking-[-0.04em] text-ash">{b.name} <span className="font-mono text-sm text-ash/55">${b.ticker}</span></h3>
          <span className="eyebrow shrink-0 !text-ash/55">{util}</span>
        </div>
        {mint ? (
          <p className="break-all font-mono text-xs text-ash/70">
            <span className="eyebrow mr-2 !text-molten">Contract</span>
            <a className="underline decoration-ash/30 underline-offset-4 hover:decoration-ash" href={explorerAccount(mint, project.cluster)} target="_blank" rel="noreferrer">{mint}</a>
          </p>
        ) : (
          <p className="eyebrow !text-ash/45">Site only · no contract deployed</p>
        )}
        <Link href={`/p/${project.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-ash underline decoration-ash/30 underline-offset-4 hover:decoration-ash">
          Open project <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </li>
  );
}

/** 04 — The Output. Real published projects only (store.listPublished); nothing here is invented. */
export function Output({ projects, error, persistence }: { projects: Project[]; error: string | null; persistence: Persistence }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ash/15 pb-4">
        <p className="eyebrow !text-ash/70">Published on Foundry · live data</p>
        <Link href="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-ash underline decoration-ash/30 underline-offset-4 hover:decoration-ash">
          Full directory <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {error ? (
        <div role="alert" className="mt-6 rounded-md border border-molten/40 bg-molten/5 p-6">
          <p className="eyebrow !text-molten">Directory unavailable</p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ash/80">{error}</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-6 grid items-center gap-6 rounded-md border border-dashed border-ash/25 p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-none tracking-[-0.04em] text-ash">The plinth is empty.</p>
            <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-ash/65">No project has been published yet. A draft is never listed until its owner publishes it. Nothing here is a placeholder for a real launch.</p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <Link href="/build" className="inline-flex h-12 items-center gap-2 rounded-md bg-molten px-6 text-[0.95rem] font-semibold text-carbon transition-[filter] hover:brightness-110">
              Forge the first one <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-6 grid gap-5 md:grid-cols-2">
          {projects.map((p) => <Exhibit key={p.id} project={p} />)}
        </ul>
      )}
      <p className="mt-4 text-sm text-ash/50">{PERSIST_COPY[persistence]}</p>

      {/* deployment, in one line of three steps */}
      <div className="mt-20 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow flex items-center gap-3 !text-ash/70"><span className="inline-block size-1.5 bg-molten" />From the line to the chain</p>
          <h3 className="mt-5 text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-ash">Review. Approve. Publish.</h3>
        </div>
        <ol className="grid gap-px overflow-hidden rounded-md border border-ash/15 bg-ash/15 sm:grid-cols-3 lg:col-span-8">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="steel-surface p-5">
              <p className="eyebrow !text-molten">0{i + 1}</p>
              <p className="mt-4 text-lg font-semibold leading-tight tracking-[-0.02em] text-ash">{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-ash/65">{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ash/60">
        What deployment does today: it creates a Token-2022 mint with your metadata, signed by your own wallet. Devnet is the default cluster; mainnet only works where the deployment is configured for it. It is not a Pump.fun launch: no bonding curve, no liquidity pool and no trading venue is created.{" "}
        <Link href="/docs" className="text-ash underline decoration-ash/30 underline-offset-4 hover:decoration-ash">Read the documentation</Link>
      </p>
    </div>
  );
}
