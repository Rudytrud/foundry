import Link from "next/link";
import { ArrowUpRight, BarChart3, Gamepad2, Layers, type LucideIcon } from "lucide-react";
import type { Project } from "@/lib/projects/model";
import { UTILITIES } from "@/lib/projects/model";

export type Persistence = "supabase" | "local" | "none";

const PERSIST_COPY: Record<Persistence, string> = {
  supabase: "Persistence: Supabase. Published projects are stored in the database and listed here.",
  local: "Persistence: local development file. Projects are stored on this machine only and are not shared.",
  none: "Persistence: not configured. This deployment has no database, so projects cannot be saved or published.",
};

const UTIL_ICON: Record<string, LucideIcon> = { analytics: BarChart3, meme: Layers, arcade: Gamepad2 };

function Card({ project }: { project: Project }) {
  const b = project.brand;
  if (!b) return null;
  const util = UTILITIES.find((u) => u.id === project.utility)?.label ?? project.utility;
  const Icon = UTIL_ICON[project.utility] ?? BarChart3;
  return (
    <li className="group relative min-w-0 rounded-xl border border-ash/15 bg-[#151614]/90 p-5 transition-colors hover:border-molten/50">
      <Link href={`/p/${project.slug}`} aria-label={`Open ${b.name}`} className="absolute inset-0 z-10 rounded-xl" />
      <ArrowUpRight className="absolute top-4 right-4 size-4 text-ash/60 transition-colors group-hover:text-molten" aria-hidden />
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/projects/${project.id}/assets/logo`} alt="" className="size-10 rounded-full object-cover ring-1 ring-ash/20" />
        <div className="min-w-0">
          <h3 className="truncate text-[0.95rem] leading-tight font-semibold text-ash">{b.name}</h3>
          <p className="mt-1 font-mono text-xs text-ash/55">${b.ticker}</p>
        </div>
      </div>
      <div className="mt-5 flex items-end justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-md bg-ash/6 px-3 py-2 text-xs text-ash/80">
          <Icon className="size-3.5 text-molten" strokeWidth={1.8} aria-hidden />
          {util}
        </span>
        <div
          className="h-20 w-[55%] overflow-hidden rounded-md p-3 ring-1 ring-ash/20"
          style={{ background: b.palette.background, color: b.palette.foreground }}
        >
          <p className="line-clamp-3 text-[0.8rem] leading-tight font-bold tracking-tight">{b.tagline || b.name}</p>
          <span className="mt-1.5 inline-block h-1.5 w-8 rounded-full" style={{ background: b.palette.accent }} />
        </div>
      </div>
    </li>
  );
}

function Slot() {
  return (
    <li aria-hidden className="hidden h-[9.5rem] rounded-xl border border-dashed border-ash/12 bg-ash/[0.015] lg:block" />
  );
}

/** 04 — The Output. Real published projects only (store.listPublished); nothing here is invented. */
export function Output({ projects, error, persistence }: { projects: Project[]; error: string | null; persistence: Persistence }) {
  return (
    <div>
      {error ? (
        <div role="alert" className="flex min-h-[9.5rem] flex-col justify-center gap-2 rounded-xl border border-molten/40 bg-molten/5 p-6">
          <p className="kicker !text-molten">Directory unavailable</p>
          <p className="max-w-xl text-sm leading-relaxed text-ash/80">{error}</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="relative">
          <ul className="grid gap-4 lg:grid-cols-3">
            <Slot />
            <Slot />
            <Slot />
          </ul>
          <div className="flex flex-col items-start justify-center gap-4 rounded-xl border border-dashed border-ash/25 bg-carbon/70 p-6 sm:flex-row sm:items-center sm:justify-between lg:absolute lg:inset-0 lg:bg-carbon/50 lg:px-10 lg:backdrop-blur-[2px]">
            <div>
              <p className="text-xl font-semibold tracking-tight text-ash">No projects published yet.</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ash/65">A draft is never listed until its owner publishes it. Nothing here is a placeholder for a real launch.</p>
            </div>
            <Link href="/build" className="btn-molten h-11 shrink-0 px-5 text-[0.85rem]">
              Forge the first one <ArrowUpRight className="size-3.5" strokeWidth={2.4} aria-hidden />
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <Card key={p.id} project={p} />)}</ul>
      )}
      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ash/45">
        <span>{PERSIST_COPY[persistence]}</span>
        <Link href="/explore" className="text-ash/70 underline decoration-ash/25 underline-offset-4 hover:text-ash">Full directory</Link>
        <Link href="/docs" className="text-ash/70 underline decoration-ash/25 underline-offset-4 hover:text-ash">Documentation</Link>
      </p>
    </div>
  );
}
