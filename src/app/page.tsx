import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroPrompt } from "@/components/hero-prompt";
import { ProductDemo } from "@/components/product-demo";
import { Reveal } from "@/components/reveal";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { getProjectStore } from "@/lib/projects";
import type { Project } from "@/lib/projects/model";

export const dynamic = "force-dynamic";

const agents = [
  ["Brand", "Names, palette, and the geometric mark. Artwork is requested only when an image provider is configured."],
  ["Content", "Writes the bio, introduction, and announcement when a model is configured."],
  ["Design", "Sets the type and the split layout used by every project site."],
  ["Build", "Selects one of the three utility templates and the page sections."],
  ["Validation", "Checks identity, links, supply, copy, and template consistency."],
  ["Launch", "Prepares metadata and the unsigned Token-2022 transaction. It does not sign."],
] as const;

const steps = [
  ["Prompt", "Tell Foundry what you want to create, in a sentence."],
  ["Agents", "Six agents run in order. Each writes structured project state you can edit."],
  ["Mint", "Review the result, then approve the Token-2022 deployment in Phantom or Solflare."],
  ["Publish", "Publish the project site and its utility to the public directory."],
] as const;

const utilities = [
  ["Analytics", "A token dashboard fed by DexScreener. Charts appear only when a market API returns a pair."],
  ["Meme studio", "A community meme generator built around the project's brand and mark."],
  ["Arcade", "A score game with a public leaderboard, recorded once the project is published."],
] as const;

const trust = [
  ["Token-2022", "Mints use the Token-2022 program with metadata prepared by the Launch agent."],
  ["You sign", "Foundry builds an unsigned transaction. Only your wallet can approve it."],
  ["Honest state", "Nothing is marked deployed until the chain confirms the transaction."],
] as const;

export default async function HomePage() {
  let projects: Project[] = [];
  let error: string | null = null;
  try {
    projects = (await (await getProjectStore()).listPublished()).slice(0, 4);
  } catch (caught) {
    error = isIntegrationError(caught) ? caught.message : "Projects could not be loaded.";
  }

  return (
    <SiteFrame>
      <HeroPrompt />

      {/* Agents catalog */}
      <section id="agents" className="scroll-mt-8 border-t border-hairline">
        <div className="page-grid py-24 lg:py-32">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">[A] The team</p>
              <h2 className="display-section mt-5">
                One idea. <em className="italic">Six</em> agents.
              </h2>
              <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-muted-foreground">
                Foundry runs the agents in order. Each one writes structured project state. A step that needs a model stops if no provider is configured.
              </p>
            </Reveal>
            <ol className="divide-y divide-hairline border-y border-hairline lg:col-span-7">
              {agents.map(([name, copy], index) => (
                <li key={name}>
                  <Reveal delay={index * 0.04} className="grid gap-3 py-6 sm:grid-cols-[72px_200px_1fr] sm:gap-6">
                    <span className="font-mono text-xs tracking-[0.1em] text-muted-foreground">[0{index + 1}]</span>
                    <h3 className="font-display text-3xl leading-none">{name}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{copy}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-8 border-t border-hairline bg-surface">
        <div className="page-grid py-24 lg:py-32">
          <Reveal>
            <p className="eyebrow">[B] Process</p>
            <h2 className="display-section mt-5 max-w-2xl">
              From a sentence to a <em className="italic">live</em> launch.
            </h2>
          </Reveal>
          <ol className="mt-16 grid gap-px overflow-hidden rounded-xl border border-hairline bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, copy], index) => (
              <li key={title} className="flex min-h-56 flex-col justify-between bg-surface p-6">
                <span className="font-mono text-xs tracking-[0.1em] text-muted-foreground">0{index + 1} →</span>
                <div>
                  <h3 className="font-display text-4xl leading-none">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-20">
            <ProductDemo />
          </div>
        </div>
      </section>

      {/* Utilities */}
      <section className="border-t border-hairline">
        <div className="page-grid py-24 lg:py-32">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow">[C] Utilities</p>
              <h2 className="display-section mt-5">
                A token with something to <em className="italic">do</em>.
              </h2>
            </Reveal>
            <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {utilities.map(([title, copy], index) => (
                <li key={title} className="flex min-h-64 flex-col justify-between rounded-xl border border-hairline bg-card p-6">
                  <span className="font-mono text-xs tracking-[0.1em] text-muted-foreground">U-0{index + 1}</span>
                  <div>
                    <h3 className="font-display text-3xl leading-none">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Trust — dark band */}
      <section className="bg-ink text-stone">
        <div className="page-grid py-24 lg:py-32">
          <Reveal>
            <p className="eyebrow !text-stone/60">[D] Launch</p>
            <h2 className="display-section mt-5 max-w-3xl">
              Built on Token-2022. Signed by <em className="italic">you</em>.
            </h2>
          </Reveal>
          <ul className="mt-16 grid gap-px overflow-hidden rounded-xl bg-stone/15 md:grid-cols-3">
            {trust.map(([title, copy]) => (
              <li key={title} className="bg-ink p-8">
                <h3 className="font-display text-3xl leading-none">{title}</h3>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone/70">{copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Directory */}
      <section className="border-t border-hairline">
        <div className="page-grid py-24 lg:py-32">
          <div className="flex items-end justify-between gap-4">
            <Reveal>
              <p className="eyebrow">[E] Directory</p>
              <h2 className="display-section mt-5">Explore projects</h2>
            </Reveal>
            <Link href="/explore" className="inline-flex items-center gap-1 text-sm text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
              Full directory <ArrowUpRight className="size-4" />
            </Link>
          </div>
          {error ? <p className="mt-8 text-sm text-destructive">{error}</p> : null}
          {!error && projects.length === 0 ? (
            <div className="mt-10">
              <p className="max-w-lg text-sm text-muted-foreground">
                No published projects yet. A draft is not listed until its owner publishes it.
              </p>
              <Demonstrations />
            </div>
          ) : (
            <ul className="mt-10 divide-y divide-hairline border-y border-hairline">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/p/${project.slug}`}
                    className="grid items-baseline gap-2 py-5 transition-colors hover:bg-ink/[0.03] sm:grid-cols-[1fr_160px_160px]"
                  >
                    <span className="font-display text-3xl leading-none">
                      {project.brand?.name} <span className="font-mono text-sm text-muted-foreground">${project.brand?.ticker}</span>
                    </span>
                    <span className="text-sm text-muted-foreground">{project.utility}</span>
                    <span className="text-sm text-muted-foreground">{project.launch.mint ? "Deployed" : "Site only"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-hairline">
        <div className="page-grid flex flex-col items-start gap-10 py-28 lg:py-40">
          <Reveal>
            <h2 className="display-hero max-w-4xl">
              Your next launch <em className="italic">starts</em> here.
            </h2>
          </Reveal>
          <Link
            href="/build"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[0.9375rem] font-medium text-stone transition-colors hover:bg-[#2a2a26]"
          >
            Start building <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>
    </SiteFrame>
  );
}

function Demonstrations() {
  const demos = [
    ["Ledger Mark", "Analytics", "A demonstration of the token dashboard. No contract, no market figures."],
    ["Night Arcade", "Arcade", "A demonstration of the score game. Scores are not recorded on this example."],
  ];
  return (
    <div className="mt-10">
      <p className="eyebrow">Demonstrations — not projects, not deployed</p>
      <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
        {demos.map(([name, utility, copy]) => (
          <li key={name} className="grid gap-1 py-5 sm:grid-cols-[220px_120px_1fr] sm:items-baseline">
            <span className="font-display text-2xl leading-none">{name}</span>
            <span className="text-sm text-muted-foreground">{utility}</span>
            <span className="text-sm text-muted-foreground">{copy}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
