"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BarChart3, Gamepad2, Layers, type LucideIcon } from "lucide-react";
import { CinematicMedia } from "@/components/foundry/cinematic-media";
import { ArcadePhone, ArcadeSite, LedgerPhone, LedgerSite, PondPhone, PondSite } from "@/components/foundry/demo-projects";
import { Browser, Phone } from "@/components/scaled";
import { UTILITIES, type UtilityKind } from "@/lib/projects/model";

type Example = {
  id: UtilityKind;
  tab: string;
  Icon: LucideIcon;
  url: string;
  dark: boolean;
  site: React.ReactNode;
  phone: React.ReactNode;
};

// Previews mirror the app's real utility templates (src/components/utilities/*), rendered with sample content only.
const EXAMPLES: Example[] = [
  { id: "analytics", tab: "Analytics", Icon: BarChart3, url: "example.project/analytics", dark: true, site: <LedgerSite />, phone: <LedgerPhone /> },
  { id: "meme", tab: "Meme Studio", Icon: Layers, url: "example.project/studio", dark: false, site: <PondSite />, phone: <PondPhone /> },
  { id: "arcade", tab: "Arcade", Icon: Gamepad2, url: "example.project/arcade", dark: true, site: <ArcadeSite />, phone: <ArcadePhone /> },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const CROP_TOP = 190;
const CROP_H = 720;

/** 03 — The Assembly. Tabs left; the preview sits on the dais of assembly-platform.png. Everything shown is a labelled demonstration. */
export function Assembly() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const e = EXAMPLES[i];
  const summary = UTILITIES.find((u) => u.id === e.id)?.summary;
  const move = reduce ? 0 : 16;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-6">
      <div>
        <div role="tablist" aria-label="Utility category" aria-orientation="vertical" className="flex gap-2 max-lg:overflow-x-auto lg:flex-col">
          {EXAMPLES.map((x, n) => (
            <button
              key={x.id}
              role="tab"
              id={`asm-tab-${x.id}`}
              aria-selected={n === i}
              aria-controls="asm-panel"
              onClick={() => setI(n)}
              className={`flex h-12 shrink-0 items-center gap-3 rounded-full border px-5 text-[0.85rem] font-semibold transition-colors ${
                n === i
                  ? "border-molten/70 bg-molten/10 text-ash shadow-[0_0_24px_-8px_rgb(255_81_0/0.7)]"
                  : "border-ash/15 bg-carbon/60 text-ash/75 hover:border-ash/40 hover:text-ash"
              }`}
            >
              <x.Icon className={`size-[1.1rem] ${n === i ? "text-molten" : ""}`} strokeWidth={1.8} aria-hidden />
              {x.tab}
            </button>
          ))}
        </div>
        <p className="mt-5 max-w-[15rem] text-sm leading-relaxed text-ash/60">{summary}</p>
      </div>

      <div id="asm-panel" role="tabpanel" aria-labelledby={`asm-tab-${e.id}`} className="relative pt-12 sm:pt-20 lg:pt-20">
        <div className="relative [container-type:inline-size]" style={{ aspectRatio: `1672 / ${CROP_H}` }}>
          <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_92%,transparent),linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)] [mask-composite:intersect]">
            <CinematicMedia slot="assembly" fit="natural" className="absolute left-0" style={{ top: `-${(CROP_TOP / CROP_H) * 100}%` }} />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={e.id}
              initial={{ opacity: 0, y: move }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -move / 2 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="absolute inset-0"
            >
              <div className="absolute bottom-[41%] left-[21%] w-[52%]">
                <Browser url={e.url} dark={e.dark} className="!rounded-lg">{e.site}</Browser>
              </div>
              <div className="absolute bottom-[37%] left-[66%] w-[13%] min-w-[3.5rem]">
                <Phone>{e.phone}</Phone>
              </div>
            </motion.div>
          </AnimatePresence>
          <span className="absolute bottom-[6%] left-1/2 -translate-x-1/2 rounded-full border border-ash/20 bg-carbon/80 px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.14em] whitespace-nowrap text-ash/80 uppercase">
            <i className="mr-2 inline-block size-1.5 rounded-full bg-molten" />
            Demonstration · sample content
          </span>
        </div>
      </div>
    </div>
  );
}
