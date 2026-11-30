"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { AGENT_MODULES } from "@/components/agents";
import { AnalyticsAsset, BannerAsset, ChecklistAsset, SiteAsset, ZenithMark } from "@/components/demo-assets";
import { ExampleTag, Scaled } from "@/components/scaled";
import { Sculpture } from "@/components/sculpture";

function BrandMini() {
  const sw = ["#12104A", "#D7FF3F", "#8C7CFF", "#F4F3FF"];
  return (
    <div className="flex size-full items-center gap-6 p-6" style={{ background: "#fff" }}>
      <div className="grid size-[170px] shrink-0 place-items-center rounded-2xl" style={{ background: "#12104A" }}><ZenithMark size={120} /></div>
      <div className="grid flex-1 grid-cols-2 gap-2">
        {sw.map((c) => (<div key={c} className="aspect-square rounded-lg ring-1 ring-black/10" style={{ background: c }} />))}
      </div>
    </div>
  );
}

function ChecksMini() {
  const rows = ["Name and ticker are consistent", "Links resolve to the project", "Supply and decimals valid", "Copy and template match"];
  return (
    <div className="flex size-full flex-col justify-center gap-2 p-5" style={{ background: "#1c1c1c", color: "#f5f1e9" }}>
      {rows.map((r) => (
        <div key={r} className="flex items-center gap-3 rounded-lg bg-white/6 px-3 py-2.5 text-[14px] ring-1 ring-white/10">
          <span className="grid size-5 place-items-center rounded-full bg-[#FF5500] text-[11px] font-bold text-[#181818]">✓</span>{r}
        </div>
      ))}
    </div>
  );
}

type Slot = { w: number; h: number; node: React.ReactNode };
const ARTIFACTS: Slot[] = [
  { w: 360, h: 200, node: <BrandMini /> },
  { w: 640, h: 400, node: <SiteAsset /> },
  { w: 320, h: 300, node: <AnalyticsAsset /> },
  { w: 360, h: 300, node: <ChecklistAsset /> },
  { w: 750, h: 250, node: <BannerAsset /> },
  { w: 360, h: 200, node: <ChecksMini /> },
];

const DESKTOP_SLOTS: [number, number][] = [[12, 20], [88, 20], [12, 50], [88, 50], [12, 80], [88, 80]];
const MOBILE_SLOTS: [number, number][] = [[17, 54], [50, 54], [83, 54], [17, 69], [50, 69], [83, 69]];

function useDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(min-width: 1024px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true,
  );
}

export function AgentAssembly() {
  const reduce = useReducedMotion();
  const desktop = useDesktop();
  const [active, setActive] = useState(-1);
  const spacers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    spacers.current.forEach((n) => n && io.observe(n));
    return () => io.disconnect();
  }, []);

  const slots = desktop ? DESKTOP_SLOTS : MOBILE_SLOTS;
  const cardW = desktop ? 19 : 29;
  const converged = active === 6;
  const current = active >= 0 && active < 6 ? AGENT_MODULES[active] : null;

  return (
    <section id="agents" data-tone="charcoal" className="tone-charcoal scroll-mt-16">
      <div className="page-grid pt-24 lg:pt-36">
        <p className="eyebrow">02 / Six agents</p>
        <h2 className="display-section mt-5">
          An entire team.<br /><em>One prompt.</em>
        </h2>
      </div>

      <div className="relative mt-8">
        <div className="sticky top-16 z-10 h-[calc(100svh-4rem)] overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[46%] lg:bottom-[22%] lg:left-[12%] lg:right-[12%] lg:top-0 lg:h-auto">
            <Sculpture className="size-full" assembled={converged} highlight={current ? active : null} intro={false} interactive={false} />
          </div>

          {ARTIFACTS.map((a, i) => {
            const [x, y] = slots[i] ?? [50, 50];
            const shown = active >= i && !converged;
            return (
              <motion.div
                key={i}
                className="absolute z-20"
                style={{ width: `${cardW}%`, translateX: "-50%", translateY: "-50%" }}
                initial={false}
                animate={{
                  left: converged ? "50%" : `${x}%`,
                  top: converged ? (desktop ? "50%" : "26%") : `${y}%`,
                  opacity: shown ? (active === i ? 1 : 0.8) : 0,
                  scale: converged ? 0.2 : shown ? 1 : 0.88,
                }}
                transition={reduce ? { duration: 0 } : { duration: converged ? 0.9 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={`overflow-hidden rounded-lg shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7)] ring-2 transition-[box-shadow] duration-300 ${active === i ? "ring-orange" : "ring-white/10"}`}>
                  <Scaled w={a.w} h={a.h}>{a.node}</Scaled>
                </div>
                <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground lg:text-[10px]">{AGENT_MODULES[i]?.label} agent</p>
              </motion.div>
            );
          })}

          <div className="absolute inset-x-0 bottom-0 z-30 px-5 pb-5 text-center lg:pb-9">
            <ExampleTag className="mb-3">Demonstration</ExampleTag>
            <div className="mx-auto min-h-[5.5rem] max-w-xl">
              {converged ? (
                <>
                  <p className="font-display text-4xl leading-none lg:text-6xl">One finished <em>project.</em></p>
                  <Link href="/build" className="mt-4 inline-flex items-center gap-1.5 text-sm text-orange-2 underline underline-offset-4">
                    Start building <ArrowUpRight className="size-4" />
                  </Link>
                </>
              ) : current ? (
                <>
                  <p className="font-mono text-xs tracking-[0.14em] text-orange">0{active + 1} / 06</p>
                  <p className="font-display mt-2 text-4xl leading-none lg:text-6xl">{current.label} <em>Agent</em></p>
                  <p className="mt-2 text-sm text-muted-foreground lg:text-base">{current.job}</p>
                </>
              ) : (
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Scroll</p>
              )}
            </div>
            <div className="mx-auto mt-4 flex max-w-xs gap-1.5" aria-hidden>
              {AGENT_MODULES.map((m, i) => (<i key={m.key} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${active >= i ? "bg-orange" : "bg-white/15"}`} />))}
            </div>
          </div>
        </div>

        <div className="relative -mt-[calc(100svh-4rem)]" aria-hidden>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} data-step={i} ref={(el) => { spacers.current[i] = el; }} className="h-[55svh]" />
          ))}
        </div>
      </div>
    </section>
  );
}
