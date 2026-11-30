"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AGENT_MODULES } from "@/components/agents";
import { Sculpture } from "@/components/sculpture";

const examples = [
  "A Solana wallet tracking utility.",
  "A multiplayer arcade memecoin.",
  "A community-powered meme generator.",
];
const PLACEHOLDER = "Create a futuristic Solana memecoin with a working analytics dashboard.";
const LINES = ["Imagine it.", "Build it.", "Launch it."];
const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroPrompt() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [prompt, setPrompt] = useState("");
  const [module, setModule] = useState<number | null>(null);

  const go = () => {
    const value = prompt.trim();
    router.push(value ? `/build?prompt=${encodeURIComponent(value)}` : "/build");
  };

  return (
    <section data-tone="orange" className="tone-orange relative isolate overflow-x-clip">
      {/* oversized mark, cropped — a quiet echo of the logo behind the sculpture */}
      <svg aria-hidden="true" viewBox="0 0 32 32" className="pointer-events-none absolute -right-[12%] -bottom-[18%] -z-10 w-[85vw] max-w-[1100px] text-charcoal opacity-[0.07] lg:-right-[4%]">
        <rect x="8" y="8" width="5" height="16" fill="currentColor" />
        <path d="M15 8H24A9 9 0 0 1 15 17Z" fill="currentColor" />
        <rect x="15" y="19" width="5" height="5" fill="currentColor" />
      </svg>

      <div className="page-grid relative grid min-h-[100svh] grid-cols-1 gap-x-4 gap-y-6 pt-24 pb-10 lg:grid-cols-12 lg:content-center lg:pt-28">
        <div className="relative z-10 min-w-0 lg:col-span-7 xl:col-span-6">
          <h1 className="display-hero" aria-label="Imagine it. Build it. Launch it.">
            {LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
                <motion.span
                  className={`block ${i === 2 ? "text-ivory" : ""}`}
                  initial={reduce ? false : { y: "108%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: EASE }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-6 max-w-md text-lg leading-snug font-medium"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: EASE }}
          >
            From a single idea to a complete Solana project. Powered by six specialized AI agents.
          </motion.p>
        </div>

        {/* sculpture — in flow between headline and prompt on mobile, bleeds off the right on desktop */}
        <div className="relative h-[46svh] min-h-[300px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%] lg:min-h-0">
          <Sculpture className="size-full" highlight={module} />
        </div>

        <div className="relative z-10 min-w-0 lg:col-span-7 lg:row-start-2 xl:col-span-6">
          <motion.form
            className="max-w-xl"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
            onSubmit={(event) => {
              event.preventDefault();
              go();
            }}
          >
            {/* prompt slab: a charcoal tool panel docked to the composition */}
            <div className="relative rounded-lg bg-charcoal p-1.5 text-ivory shadow-[0_24px_50px_-18px_rgb(60_16_0/0.7)]">
              <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                <label htmlFor="idea" className="eyebrow !text-ivory/60">
                  01 — Describe it
                </label>
                <span className="eyebrow !text-orange">Idea</span>
              </div>
              <div className="flex items-end gap-2 p-1.5">
                <textarea
                  id="idea"
                  rows={2}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      go();
                    }
                  }}
                  placeholder={PLACEHOLDER}
                  className="min-h-14 w-full resize-none bg-transparent px-1.5 py-1 text-base leading-snug text-ivory outline-none placeholder:text-ivory/40"
                />
                <button
                  type="submit"
                  aria-label="Send idea to the builder"
                  className="grid size-12 shrink-0 place-items-center rounded-md bg-orange text-charcoal transition-all duration-300 hover:bg-orange-2 hover:[&>svg]:translate-x-0.5"
                >
                  <ArrowRight className="size-5 transition-transform" strokeWidth={2.2} />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex h-13 items-center gap-2 rounded-lg bg-charcoal px-7 text-[0.95rem] font-semibold text-ivory transition-colors hover:bg-black"
              >
                Start building
                <ArrowUpRight className="size-4" />
              </button>
              <Link
                href="/explore"
                className="inline-flex h-13 items-center rounded-lg border border-charcoal/40 px-7 text-[0.95rem] font-semibold transition-colors hover:border-charcoal hover:bg-charcoal/10"
              >
                Explore projects
              </Link>
            </div>

            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Example ideas">
              {examples.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="eyebrow !text-charcoal/70 underline-offset-4 transition-colors hover:!text-charcoal hover:underline"
                  >
                    {example.replace(/\.$/, "")}
                  </button>
                </li>
              ))}
            </ul>
          </motion.form>
        </div>

      </div>

      {/* agent legend: hover/focus lights the matching module */}
      <div className="page-grid relative z-10 pb-6">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-charcoal/25 pt-4" aria-label="The six agents">
          {AGENT_MODULES.map((agent, i) => (
            <li key={agent.key}>
              <button
                type="button"
                onMouseEnter={() => setModule(i)}
                onMouseLeave={() => setModule(null)}
                onFocus={() => setModule(i)}
                onBlur={() => setModule(null)}
                className="eyebrow !text-charcoal transition-opacity hover:!text-ivory"
              >
                0{i + 1} {agent.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
