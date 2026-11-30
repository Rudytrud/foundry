"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Browser, ExampleTag, Phone } from "@/components/scaled";
import { ArcadePhone, ArcadeSite, Frog, LedgerPhone, LedgerSite, PondPhone, PondSite } from "@/components/foundry/demo-projects";
import { LogoMark } from "@/components/logo";
import { UTILITIES, type UtilityKind } from "@/lib/projects/model";

type Example = {
  id: UtilityKind;
  tab: string;
  name: string;
  ticker: string;
  url: string;
  palette: string[];
  dark: boolean;
  mark: React.ReactNode;
  site: React.ReactNode;
  phone: React.ReactNode;
  utility: string;
  assets: string[];
};

const Mark = ({ bg, children }: { bg: string; children: React.ReactNode }) => (
  <span className="grid size-14 place-items-center rounded-md ring-1 ring-ash/20" style={{ background: bg }}>{children}</span>
);

const EXAMPLES: Example[] = [
  {
    id: "analytics", tab: "Analytics", name: "Ledger Mark", ticker: "MARK", url: "ledgermark.example/",
    palette: ["#07130E", "#2BFF88", "#d6ffe8", "#FF4D6A"], dark: true,
    mark: <Mark bg="#07130E"><b className="text-[13px]" style={{ color: "#2BFF88" }}>l/m</b></Mark>,
    site: <LedgerSite />, phone: <LedgerPhone />,
    utility: "Price, liquidity and volume from a public market API. Shows an honest “unavailable” state when no data exists.",
    assets: ["Logo", "Palette", "Intro post", "Announcement"],
  },
  {
    id: "meme", tab: "Meme studio", name: "Pixel Pond", ticker: "POND", url: "pixelpond.example/",
    palette: ["#EAFF6B", "#3DBE5B", "#2A7DE1", "#102A12"], dark: false,
    mark: <Mark bg="#EAFF6B"><Frog s={38} /></Mark>,
    site: <PondSite />, phone: <PondPhone />,
    utility: "A browser tool for original layouts and uploaded images, with PNG export.",
    assets: ["Logo", "Palette", "X banner", "Intro post"],
  },
  {
    id: "arcade", tab: "Arcade", name: "Night Arcade", ticker: "NITE", url: "nightarcade.example/",
    palette: ["#160A33", "#3CF2FF", "#FF4FD8", "#FFE45C"], dark: true,
    mark: <Mark bg="#160A33"><b className="font-mono text-[11px]" style={{ color: "#3CF2FF" }}>NA</b></Mark>,
    site: <ArcadeSite />, phone: <ArcadePhone />,
    utility: "A short score game with touch controls and a server-checked leaderboard.",
    assets: ["Logo", "Palette", "X banner", "Announcement"],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/** 03 — The Assembly: one presentation bench, three supported utilities. All examples are demonstrations. */
export function Assembly() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const e = EXAMPLES[i];
  const summary = UTILITIES.find((u) => u.id === e.id)?.summary;
  const move = reduce ? 0 : 18;

  return (
    <div>
      <div role="tablist" aria-label="Utility category" className="flex w-full gap-1 rounded-md border border-ash/15 bg-[#161816] p-1 sm:w-fit">
        {EXAMPLES.map((x, n) => (
          <button
            key={x.id}
            role="tab"
            id={`asm-tab-${x.id}`}
            aria-selected={n === i}
            aria-controls="asm-panel"
            onClick={() => setI(n)}
            className={`h-11 flex-1 rounded-[0.3rem] px-5 text-[0.9rem] font-semibold transition-colors sm:flex-none ${n === i ? "bg-molten text-carbon" : "text-ash/70 hover:bg-ash/8 hover:text-ash"}`}
          >
            {x.tab}
          </button>
        ))}
      </div>

      {/* presentation bench */}
      <div
        id="asm-panel"
        role="tabpanel"
        aria-labelledby={`asm-tab-${e.id}`}
        className="steel-surface relative mt-5 overflow-hidden rounded-md border border-ash/15 shadow-[0_40px_120px_-40px_rgb(255_81_0/0.3)]"
      >
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ash/40 to-transparent" />
        <span aria-hidden className="pointer-events-none absolute inset-x-[10%] bottom-0 h-24 bg-[radial-gradient(60%_100%_at_50%_100%,rgb(255_81_0/0.28),transparent)]" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={e.id}
            initial={{ opacity: 0, y: move }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -move / 2 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10"
          >
            {/* identity + utility + assets */}
            <div className="flex flex-col lg:col-span-4">
              <ExampleTag className="!w-fit">Demonstration · not a live project</ExampleTag>
              <div className="mt-6 flex items-center gap-4">
                {e.mark}
                <div>
                  <h3 className="text-3xl font-semibold leading-none tracking-[-0.04em] text-ash">{e.name}</h3>
                  <p className="eyebrow mt-2 !text-ash/55">${e.ticker} · example brand</p>
                </div>
              </div>
              <div className="mt-5 flex gap-1.5" aria-label="Example palette">
                {e.palette.map((c) => <span key={c} className="size-6 rounded-sm ring-1 ring-ash/25" style={{ background: c }} />)}
              </div>
              <p className="eyebrow mt-8 !text-molten">Utility · {UTILITIES.find((u) => u.id === e.id)?.label}</p>
              <p className="mt-3 text-[0.98rem] leading-relaxed text-ash/80">{summary}</p>
              <p className="mt-2 text-sm leading-relaxed text-ash/55">{e.utility}</p>
              <p className="eyebrow mt-8 !text-ash/50">Launch assets from the same run</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {e.assets.map((a) => <li key={a} className="rounded-sm border border-ash/20 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-ash/70">{a}</li>)}
                <li className="flex items-center gap-1.5 rounded-sm border border-molten/50 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-ash"><LogoMark tone="molten" className="size-3" />Token-2022 metadata</li>
              </ul>
            </div>

            {/* website + mobile on the bench */}
            <div className="relative lg:col-span-8">
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,26%)] items-end gap-4 sm:gap-6">
                <div>
                  <p className="eyebrow mb-3 !text-ash/50">Website preview</p>
                  <Browser url={e.url} dark={e.dark}>{e.site}</Browser>
                </div>
                <div>
                  <p className="eyebrow mb-3 !text-ash/50">Mobile</p>
                  <Phone>{e.phone}</Phone>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-4 text-sm text-ash/55">
        Foundry produces a whole project: identity, website, working utility and launch assets. Supported utilities only: analytics, meme studio, arcade.
      </p>
    </div>
  );
}
