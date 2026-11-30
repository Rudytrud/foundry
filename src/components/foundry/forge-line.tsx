"use client";

import { useEffect, useRef, useState } from "react";
import { FoundryMedia } from "@/components/foundry/media";
import { StationScene } from "@/components/foundry/station-scenes";
import {
  ASSET_SIZE,
  AnalyticsAsset,
  BannerAsset,
  LogoAsset,
  SiteAsset,
  TokenAsset,
} from "@/components/demo-assets";
import { ExampleTag, Scaled } from "@/components/scaled";
import { LogoMark } from "@/components/logo";
import type { AgentId } from "@/lib/projects/model";

/** Same order as AGENT_ORDER in src/lib/projects/model.ts (the order the backend runs them). */
const STATIONS: {
  key: AgentId;
  label: string;
  does: string;
  piece: string;
  makes: string[];
  art: React.ReactNode;
  size: readonly [number, number];
}[] = [
  { key: "brand", label: "Brand", does: "Establishes the project identity: name, ticker, palette and a logo mark.", piece: "Molten ingot, identity pressed in", makes: ["Name & ticker", "Palette", "Logo"], art: <LogoAsset />, size: ASSET_SIZE.logo },
  { key: "design", label: "Design", does: "Lays out the website's visual structure from the brand.", piece: "Formed plate, layout traced", makes: ["Website structure", "Type & layout"], art: <SiteAsset />, size: ASSET_SIZE.site },
  { key: "build", label: "Build", does: "Configures the supported utility: analytics, meme studio or arcade.", piece: "Utility module seated", makes: ["Utility template", "Public page"], art: <AnalyticsAsset />, size: ASSET_SIZE.analytics },
  { key: "content", label: "Content", does: "Writes the description and promotional copy.", piece: "Copy etched, tags struck", makes: ["Bio", "Intro post", "Announcement"], art: <BannerAsset />, size: ASSET_SIZE.banner },
  { key: "validation", label: "Validation", does: "Checks the assembled project: identity, logo, utility, links, copy, supply.", piece: "Inspected against the checklist", makes: ["Seven checks", "Pass / blockers"], art: <ValidationAsset />, size: [360, 300] },
  { key: "launch", label: "Launch", does: "Prepares the Token-2022 deployment. You approve it in your wallet.", piece: "Release-ready, awaiting your signature", makes: ["Token metadata", "Unsigned transaction"], art: <TokenAsset />, size: ASSET_SIZE.token },
];

function ValidationAsset() {
  const rows = ["Identity", "Description", "Logo", "Utility", "Links", "Copy", "Supply"];
  return (
    <div className="flex size-full flex-col p-4" style={{ background: "#1c1c1c", color: "#f5f1e9" }}>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">Checklist · example</p>
      <ul className="mt-3 grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-2">
        {rows.map((t) => (
          <li key={t} className="flex items-center gap-2 text-[14px]">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#FF5100] text-[11px] font-bold text-[#181818]">✓</span>
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-auto text-[12px] text-white/55">Failed checks list blockers; nothing advances silently.</p>
    </div>
  );
}

export function ForgeLine() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Native scroll only: the sticky stage never captures the wheel. Scroll position just picks the lit station.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(0.9999, Math.max(0, -r.top / span));
      setActive(Math.floor(p * STATIONS.length));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / STATIONS.length) * span;
    window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const s = STATIONS[active];
  const pct = (active / (STATIONS.length - 1)) * 100;

  return (
    <div ref={track} className="forge-track relative h-[430svh]">
      <noscript><style>{`.forge-track{height:auto!important}.forge-stage{position:static!important;height:auto!important}`}</style></noscript>
      <div className="forge-stage sticky top-[var(--nav-h)] flex h-[calc(100svh-var(--nav-h))] flex-col justify-center gap-5 py-5">
        <div className="grid min-h-0 gap-5 lg:grid-cols-12 lg:gap-8">
          {/* station window: one physical room, six camera positions */}
          <div className="relative order-1 lg:col-span-7">
            <div className="relative aspect-[16/10] max-h-[44svh] w-full overflow-hidden rounded-md border border-ash/15 bg-carbon shadow-[0_30px_80px_-30px_rgb(255_81_0/0.35)] lg:max-h-[58svh]">
              {STATIONS.map((st, i) => (
                <div
                  key={st.key}
                  aria-hidden={i !== active}
                  className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === active ? "is-on opacity-100" : "opacity-0"}`}
                >
                  <FoundryMedia slot={st.key} fallback={<StationScene agent={st.key} />} className="absolute inset-0" />
                </div>
              ))}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_40%,transparent,rgb(17_18_16/0.55))]" />
              <div className="absolute left-3 top-3 flex items-center gap-2 sm:left-4 sm:top-4">
                <span className="eyebrow rounded-sm bg-carbon/80 px-2 py-1.5 !text-ash/80">Station {String(active + 1).padStart(2, "0")} / 06</span>
              </div>
              {/* example output of this station */}
              <div key={s.key} className="forge-in absolute bottom-3 right-3 w-[34%] max-w-[230px] sm:bottom-4 sm:right-4">
                <div className="overflow-hidden rounded-[0.3rem] shadow-[0_20px_40px_-12px_rgb(0_0_0/0.7)] ring-1 ring-ash/20">
                  <Scaled w={s.size[0]} h={s.size[1]}>{s.art}</Scaled>
                </div>
                <p className="eyebrow mt-2 !text-[0.58rem] !text-ash/70">Example output · Zenith</p>
              </div>
            </div>
          </div>

          {/* active station copy */}
          <div className="order-2 flex min-w-0 flex-col justify-center lg:col-span-5">
            <p className="eyebrow !text-molten">0{active + 1} — {s.label} agent</p>
            <h3 className="mt-3 text-[clamp(1.9rem,3.6vw,3.2rem)] font-semibold leading-none tracking-[-0.04em] text-ash">{s.label}</h3>
            <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ash/75">{s.does}</p>
            <p className="eyebrow mt-4 !text-ash/50">Workpiece · <span className="!text-ash/80">{s.piece}</span></p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {s.makes.map((m) => (
                <li key={m} className="rounded-sm border border-ash/20 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-ash/70">{m}</li>
              ))}
            </ul>
            <ExampleTag className="mt-5 !w-fit">Illustrative demonstration · not a live job</ExampleTag>
          </div>
        </div>

        {/* the line itself: one conveyor, six stations, the workpiece rides it */}
        <ol aria-label="Production line, in execution order" className="relative grid grid-cols-6 pt-6">
          <span aria-hidden className="absolute inset-x-[8.333%] top-[35px] h-px bg-ash/20" />
          <span aria-hidden className="absolute left-[8.333%] top-[35px] h-px bg-molten shadow-[0_0_10px_rgb(255_81_0/0.9)] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ width: `${pct * 0.8333}%` }} />
          <span
            aria-hidden
            className="absolute top-[23px] z-10 -translate-x-1/2 transition-[left] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ left: `${8.333 + pct * 0.8333}%` }}
          >
            <LogoMark tone="molten" className="size-6 drop-shadow-[0_0_8px_rgb(255_81_0/0.8)]" />
          </span>
          {STATIONS.map((st, i) => (
            <li key={st.key}>
              <button type="button" onClick={() => jump(i)} aria-current={i === active ? "step" : undefined} className="group flex w-full flex-col items-center text-center">
                <span className={`mt-[7px] size-2 rotate-45 border transition-colors duration-500 ${i < active ? "border-molten bg-molten" : i === active ? "border-molten bg-carbon" : "border-ash/30 bg-carbon"}`} />
                <span className={`eyebrow mt-3 block transition-colors duration-500 ${i === active ? "!text-ash" : "!text-ash/40 group-hover:!text-ash/70"}`}>{st.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
