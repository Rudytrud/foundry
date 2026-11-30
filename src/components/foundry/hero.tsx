import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FoundryMedia } from "@/components/foundry/media";
import { ForgeScene, ForgeStill } from "@/components/foundry/forge-scene";

const STAGES = ["Raw idea", "Forging", "Assembly", "Finished project", "Launch"];

/** The code-built hero environment (swappable through the "hero" media slot in src/lib/media.ts). */
function HeroEnvironment() {
  return (
    <div className="absolute inset-0">
      <ForgeStill />
      <div className="absolute inset-0">
        <ForgeScene />
      </div>
    </div>
  );
}

/**
 * 01 — The Foundry. Everything above the fold (headline, copy, prompt, CTAs) is plain server HTML.
 * The prompt is a real GET form to /build?prompt=…, so it works before (or without) any JavaScript.
 */
export function Hero() {
  return (
    <section data-tone="charcoal" className="tone-charcoal carbon-surface relative isolate overflow-hidden">
      <div className="page-grid grid min-h-[100svh] grid-cols-1 content-start gap-y-7 pt-[calc(var(--nav-h)+2rem)] pb-8 lg:grid-cols-12 lg:content-center lg:gap-x-6 lg:pt-[var(--nav-h)] lg:pb-10">
        <div className="relative z-10 order-1 lg:order-none lg:col-span-6 lg:row-start-1 lg:self-end">
          <p className="eyebrow forge-in flex items-center gap-3 !text-ash/70" style={{ "--d": 0 } as React.CSSProperties}>
            <span className="inline-block size-1.5 bg-molten" />
            01 — The Foundry
          </p>
          <h1 className="display-hero forge-in mt-6" style={{ "--d": 0.05 } as React.CSSProperties}>
            Where ideas
            <br />
            <span className="molten-text">are forged.</span>
          </h1>
          <p className="forge-in mt-6 max-w-md text-[1.05rem] leading-relaxed text-ash/75 sm:text-lg" style={{ "--d": 0.15 } as React.CSSProperties}>
            One prompt. Six AI agents. Everything you need to build and launch a Solana project.
          </p>
        </div>

        {/* scene: full-bleed band between copy and prompt on mobile; right-hand stage on desktop */}
        <div className="relative order-2 -mx-[var(--gutter)] h-[min(46svh,420px)] min-h-[300px] [mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_84%,transparent)] lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:mx-0 lg:h-auto lg:min-h-0 lg:w-[64%] lg:[mask-image:linear-gradient(to_right,transparent,#000_30%)]">
          <FoundryMedia slot="hero" fallback={<HeroEnvironment />} className="absolute inset-0" />
        </div>

        <div className="relative z-10 order-3 lg:order-none lg:col-span-6 lg:row-start-2">
          <form action="/build" method="get" className="forge-in max-w-xl" style={{ "--d": 0.25 } as React.CSSProperties}>
            <label htmlFor="forge-prompt" className="eyebrow !text-ash/70">
              What do you want to forge?
            </label>
            <div className="mt-3 flex flex-col gap-2 rounded-md border border-ash/20 bg-[#161816] p-1.5 shadow-[0_24px_60px_-24px_rgb(255_81_0/0.35)] transition-colors focus-within:border-molten sm:flex-row sm:items-center">
              <input
                id="forge-prompt"
                name="prompt"
                type="text"
                autoComplete="off"
                placeholder="A Solana wallet tracker with a meme leaderboard"
                className="h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-ash outline-none placeholder:text-ash/35"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[0.3rem] bg-molten px-6 text-[0.95rem] font-semibold text-carbon transition-[filter,transform] hover:brightness-110 active:translate-y-px"
              >
                Start forging
                <ArrowRight className="size-4" strokeWidth={2.4} />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/explore"
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-ash/30 px-5 text-[0.9rem] font-semibold text-ash transition-colors hover:border-ash hover:bg-ash/5"
              >
                Explore projects
                <ArrowUpRight className="size-4" />
              </Link>
              <p className="eyebrow !text-ash/45">Token-2022 · Phantom or Solflare</p>
            </div>
          </form>
        </div>

        {/* the line the page follows: raw idea → launch */}
        <ol
          aria-label="From idea to launch"
          className="relative z-10 order-4 mt-2 grid grid-cols-5 gap-2 border-t border-ash/15 pt-4 lg:order-none lg:col-span-12 lg:mt-6"
        >
          {STAGES.map((s, i) => (
            <li key={s} className="min-w-0">
              <span className={`block h-px w-full ${i === 0 ? "bg-molten" : "bg-ash/20"}`} />
              <span className={`eyebrow mt-3 block truncate ${i === 0 ? "!text-ash" : "!text-ash/45"}`}>
                <span className="hidden sm:inline">0{i + 1} </span>
                {s}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
