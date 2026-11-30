import type { MarketListing } from "@/lib/market";
import type { Project, ScoreEntry } from "@/lib/projects/model";
import { AnalyticsPanel } from "@/components/utilities/analytics";
import { Arcade } from "@/components/utilities/arcade";
import { MemeStudio } from "@/components/utilities/meme";
import { formatSupply } from "@/lib/format";

export function PublicSite({
  project,
  market,
  marketDetail,
  scores,
  preview = false,
}: {
  project: Project;
  market: MarketListing | null;
  marketDetail: string;
  scores: ScoreEntry[];
  preview?: boolean;
}) {
  const brand = project.brand;
  if (!brand) {
    return (
      <div className="rounded-lg border border-dashed border-foreground/30 p-8">
        <p className="text-sm opacity-70">The website preview appears after the Brand and Build agents finish.</p>
      </div>
    );
  }
  return (
    <article
      style={
        {
          background: brand.palette.background,
          color: brand.palette.foreground,
          "--pf": brand.palette.foreground,
          "--pb": brand.palette.background,
        } as React.CSSProperties
      }
    >
      {preview ? (
        <p className="border-b border-current/15 px-5 py-2 font-mono text-[0.6875rem] tracking-[0.14em] uppercase opacity-70">Preview · /p/{project.slug}</p>
      ) : null}
      <header className="flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/projects/${project.id}/assets/logo`} alt="" className="size-9 rounded-md" />
          <span className="text-sm font-medium">{brand.name}</span>
        </div>
        <span className="font-mono text-xs tracking-[0.1em] opacity-70">${brand.ticker}</span>
      </header>
      <section className="grid gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <h1 className="max-w-xl text-5xl leading-[0.95] tracking-tight sm:text-6xl">{brand.name}</h1>
          <p className="mt-5 max-w-md text-lg opacity-70">{brand.tagline || brand.description}</p>
        </div>
        <p className="max-w-md text-base leading-relaxed">{brand.description}</p>
      </section>
      <section className="border-t border-current/15 px-5 py-10 sm:px-8">
        {project.utility === "analytics" ? (
          <AnalyticsPanel project={project} market={market} detail={marketDetail} />
        ) : null}
        {project.utility === "meme" ? <MemeStudio project={project} /> : null}
        {project.utility === "arcade" ? (
          <Arcade project={project} scores={scores} published={project.visibility === "published"} />
        ) : null}
      </section>
      <section className="grid gap-6 border-t border-current/15 px-5 py-8 text-sm sm:grid-cols-3 sm:px-8">
        <div>
          <p className="opacity-70">Contract</p>
          <p className="mt-1 break-all">{project.launch.mint || "Not deployed"}</p>
        </div>
        <div>
          <p className="opacity-70">Supply</p>
          <p className="mt-1">{formatSupply(project.supplyBaseUnits, project.decimals)}</p>
        </div>
        <div>
          <p className="opacity-70">Links</p>
          <div className="mt-1 flex flex-col gap-1">
            {project.website ? <a href={project.website}>{project.website}</a> : <span>No website set</span>}
            {project.twitter ? <span>{project.twitter}</span> : null}
            {project.telegram ? <span>{project.telegram}</span> : null}
          </div>
        </div>
      </section>
    </article>
  );
}
