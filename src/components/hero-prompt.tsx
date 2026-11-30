"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HeroObject } from "@/components/hero-object";

const examples = [
  "A Solana wallet tracking utility.",
  "A multiplayer arcade memecoin.",
  "A community-powered meme generator.",
];

function Crosshair({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute size-4 ${className}`}>
      <span className="absolute top-1/2 left-0 h-px w-full bg-ink/40" />
      <span className="absolute top-0 left-1/2 h-full w-px bg-ink/40" />
    </span>
  );
}

export function HeroPrompt() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  return (
    <section className="relative isolate overflow-hidden">
      <div className="page-grid relative">
        <div className="relative min-h-[calc(100svh-76px)] pb-32 lg:pb-24">
          <Crosshair className="top-4 left-0" />
          <Crosshair className="top-4 right-0" />
          <Crosshair className="bottom-24 left-0 hidden lg:block" />

          {/* 3D object — bleeds off the right edge on desktop */}
          <div
            className="pointer-events-none relative -mx-5 mt-2 h-[42svh] min-h-[280px] sm:mx-0 lg:absolute lg:inset-y-0 lg:right-[calc(-1*clamp(1.25rem,4vw,3rem)-6vw)] lg:mx-0 lg:mt-0 lg:h-auto lg:w-[62%]"
            aria-hidden="false"
          >
            <HeroObject className="size-full" />
          </div>

          <p className="eyebrow absolute top-4 right-8 hidden lg:block">[FIG. 01] Forged monogram</p>
          <p
            className="eyebrow absolute top-1/2 right-0 hidden origin-center translate-x-1/2 -rotate-90 whitespace-nowrap xl:block"
            aria-hidden="true"
          >
            Token-2022 · Solana · Six agents
          </p>

          <div className="relative z-10 pt-6 lg:max-w-[52%] lg:pt-[clamp(3rem,12svh,9rem)]">
            <p className="eyebrow rise">AI launch infrastructure for Solana</p>
            <h1 className="display-hero rise mt-6 text-ink [animation-delay:80ms]">
              Forge a token people <em className="italic">believe</em> in.
            </h1>
            <p className="rise mt-7 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground [animation-delay:160ms]">
              Describe an idea. Six agents build the brand, the site and a working utility, then prepare a Token-2022 launch that only your wallet can sign.
            </p>

            <form
              className="rise mt-9 [animation-delay:240ms]"
              onSubmit={(event) => {
                event.preventDefault();
                const value = prompt.trim();
                router.push(value ? `/build?prompt=${encodeURIComponent(value)}` : "/build");
              }}
            >
              <label htmlFor="idea" className="sr-only">
                Describe what you want to launch
              </label>
              <input
                id="idea"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe what you want to launch…"
                autoComplete="off"
                className="h-12 w-full max-w-md border-0 border-b border-ink/30 bg-transparent px-0 text-base text-ink outline-none transition-colors placeholder:text-muted-foreground focus:border-ink"
              />
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[0.9375rem] font-medium text-stone transition-colors hover:bg-[#2a2a26]"
                >
                  Start building
                  <ArrowUpRight className="size-4" />
                </button>
                <Link
                  href="/explore"
                  className="inline-flex h-12 items-center rounded-full border border-ink/25 px-7 text-[0.9375rem] font-medium text-ink transition-colors hover:border-ink hover:bg-ink/5"
                >
                  Explore projects
                </Link>
              </div>
            </form>

            <ul className="mt-6 flex max-w-md flex-wrap gap-2" aria-label="Example ideas">
              {examples.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="rounded-full border border-hairline px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-ink/40 hover:text-ink"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <a
            href="#agents"
            className="absolute bottom-6 left-0 hidden items-center gap-3 text-ink lg:flex"
            aria-label="Scroll to explore"
          >
            <span className="grid size-11 place-items-center rounded-full border border-ink/30">
              <ArrowDown className="size-4" strokeWidth={1.5} />
            </span>
            <span className="eyebrow !text-ink">Scroll to explore</span>
          </a>
          <p className="eyebrow absolute right-0 bottom-6 hidden lg:block">34.05°N · 118.24°W — Catalog 2026</p>
        </div>
      </div>
    </section>
  );
}
