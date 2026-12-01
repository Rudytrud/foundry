import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { ContractAddress } from "@/components/contract-address";
import { CinematicMedia } from "@/components/foundry/cinematic-media";

/** A handful of CSS embers rising off the pour. Decorative, off for reduced motion. */
const SPARKS = [
  { l: 63, b: 52, d: 0, s: 3.6 },
  { l: 67, b: 48, d: 1.1, s: 4.2 },
  { l: 71, b: 55, d: 2.2, s: 3.9 },
  { l: 60, b: 44, d: 0.6, s: 4.8 },
  { l: 74, b: 46, d: 1.8, s: 4.4 },
  { l: 66, b: 58, d: 2.9, s: 3.4 },
];

/**
 * 01 — The Foundry. Headline, copy, prompt and CTAs are plain server HTML.
 * The prompt is a real GET form to /build?prompt=…, so it works before (or without) any JavaScript.
 */
export function Hero() {
  return (
    <section data-tone="charcoal" className="tone-charcoal relative isolate overflow-hidden bg-carbon">
      {/* art: full-bleed, pour sits right of the copy column */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <CinematicMedia slot="hero" priority className="max-lg:!object-[78%_50%]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#111210_0%,rgb(17_18_16/0.82)_26%,rgb(17_18_16/0.25)_52%,transparent_70%)] max-lg:bg-[linear-gradient(180deg,rgb(17_18_16/0.9)_0%,rgb(17_18_16/0.65)_45%,rgb(17_18_16/0.25)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-carbon/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-carbon to-transparent" />
        <div className="absolute inset-0 hidden lg:block">
          {SPARKS.map((p, i) => (
            <span key={i} className="spark" style={{ left: `${p.l}%`, bottom: `${p.b}%`, animationDelay: `${p.d}s`, animationDuration: `${p.s}s` }} />
          ))}
        </div>
      </div>

      <div className="page-grid flex min-h-[100svh] flex-col justify-center pt-[calc(var(--nav-h)+2.5rem)] pb-16 max-lg:min-h-[100svh] max-lg:justify-start">
        <div className="max-w-[40rem]">
          <p className="kicker">01 / The Foundry</p>
          <h1 className="display-hero mt-5">
            Where ideas
            <br />
            are forged.
          </h1>
          <p className="mt-6 max-w-[27rem] text-[1.05rem] leading-relaxed text-ash/90 sm:text-lg">
            One prompt. Six AI agents. Everything you need to build and launch a Solana project.
          </p>

          <form action="/build" method="get" className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="flex h-14 min-w-0 flex-1 items-center gap-3 rounded-lg border border-ash/22 bg-carbon/70 pr-1.5 pl-4 backdrop-blur-sm transition-colors focus-within:border-molten sm:max-w-[29rem]">
              <Sparkles className="size-4 shrink-0 text-molten" strokeWidth={1.8} aria-hidden />
              <label htmlFor="forge-prompt" className="sr-only">
                What do you want to forge?
              </label>
              <input
                id="forge-prompt"
                name="prompt"
                type="text"
                autoComplete="off"
                placeholder="What do you want to forge?"
                className="h-full min-w-0 flex-1 bg-transparent text-[0.95rem] max-sm:text-[0.82rem] max-sm:placeholder:text-[0.78rem] text-ellipsis text-ash outline-none placeholder:text-ash/55"
              />
              <button type="submit" className="btn-molten h-11 shrink-0 px-4 text-[0.85rem] max-sm:px-3">
                <span className="max-sm:hidden">Start Forging</span><span className="sm:hidden">Forge</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2.4} aria-hidden />
              </button>
            </div>
            <Link href="/explore" className="btn-ghost h-14 px-6 text-[0.9rem]">
              Explore Projects
            </Link>
          </form>
          <ContractAddress className="mt-5" />
        </div>
      </div>
    </section>
  );
}
