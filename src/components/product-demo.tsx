"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import {
  AnalyticsAsset,
  ASSET_SIZE,
  BannerAsset,
  ChecklistAsset,
  LogoAsset,
  PaletteAsset,
  PostAsset,
  SiteAsset,
  TokenAsset,
} from "@/components/demo-assets";
import { Browser, ExampleTag, Scaled } from "@/components/scaled";

const PROMPT = "Create a futuristic Solana memecoin with a working analytics dashboard.";

type Tile = { n: number; label: string; node: React.ReactNode; size: readonly [number, number] };

const TILES = {
  logo: { n: 0, label: "Logo", node: <LogoAsset />, size: ASSET_SIZE.logo },
  palette: { n: 1, label: "Brand identity", node: <PaletteAsset />, size: ASSET_SIZE.palette },
  analytics: { n: 3, label: "Utility", node: <AnalyticsAsset />, size: ASSET_SIZE.analytics },
  token: { n: 4, label: "Token metadata", node: <TokenAsset />, size: ASSET_SIZE.token },
  banner: { n: 5, label: "X banner", node: <BannerAsset />, size: ASSET_SIZE.banner },
  post: { n: 6, label: "Promo post", node: <PostAsset />, size: ASSET_SIZE.post },
  checklist: { n: 7, label: "Deployment prep", node: <ChecklistAsset />, size: ASSET_SIZE.checklist },
} satisfies Record<string, Tile>;

export function ProductDemo() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [chars, setChars] = useState(0);
  const [count, setCount] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduce) {
      setChars(PROMPT.length);
      setCount(8);
      return;
    }
    if (!inView) return;
    setChars(0);
    setCount(0);
    let i = 0;
    let j = 0;
    let reveal: number | undefined;
    const type = window.setInterval(() => {
      i += 1;
      setChars(i);
      if (i >= PROMPT.length) {
        window.clearInterval(type);
        reveal = window.setInterval(() => {
          j += 1;
          setCount(j);
          if (j >= 8) window.clearInterval(reveal);
        }, 420);
      }
    }, 26);
    return () => {
      window.clearInterval(type);
      if (reveal) window.clearInterval(reveal);
    };
  }, [inView, reduce, run]);

  const done = count >= 8;
  const tile = (t: Tile, extra = "") => (
    <motion.figure
      key={t.label}
      className={`relative m-0 overflow-hidden rounded-xl bg-white shadow-[0_18px_40px_-18px_rgba(24,24,24,0.4)] ring-1 ring-black/10 ${extra}`}
      initial={false}
      animate={{ opacity: count > t.n ? 1 : 0, y: count > t.n ? 0 : 28, scale: count > t.n ? 1 : 0.96 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Scaled w={t.size[0]} h={t.size[1]}>{t.node}</Scaled>
      <figcaption className="absolute bottom-2 left-2 rounded bg-charcoal/85 px-1.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ivory backdrop-blur">
        {t.label}
      </figcaption>
    </motion.figure>
  );

  return (
    <section id="demo" data-tone="ivory" className="tone-ivory scroll-mt-16">
      <div className="page-grid py-24 lg:py-36" ref={ref}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">01 / Example output</p>
            <h2 className="display-section mt-5">
              One idea.<br />Everything <em>you need.</em>
            </h2>
          </div>
          <ExampleTag>Demonstration · illustrative, not a real generation</ExampleTag>
        </div>

        <div className="mt-12 flex items-center gap-4 rounded-xl bg-charcoal p-3 pl-5 text-ivory shadow-[0_20px_50px_-20px_rgba(24,24,24,0.6)]">
          <span className="font-mono text-xs text-orange">&gt;</span>
          <p className="min-h-[1.5em] flex-1 text-base sm:text-xl" aria-label={PROMPT}>
            <span aria-hidden>{PROMPT.slice(0, chars)}</span>
            {chars < PROMPT.length && !reduce ? <span aria-hidden className="ml-0.5 inline-block h-5 w-[2px] translate-y-1 animate-pulse bg-orange" /> : null}
          </p>
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            disabled={!done && !reduce}
            aria-label="Replay demonstration"
            className="grid size-11 shrink-0 place-items-center rounded-lg bg-orange text-charcoal transition-opacity disabled:opacity-40"
          >
            <RotateCcw className="size-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-4">
          <div className="col-span-2 grid grid-cols-2 gap-3 lg:col-span-12 lg:grid-cols-4 lg:gap-4">
            {[TILES.logo, TILES.palette, TILES.token, TILES.analytics].map((t) => tile(t))}
          </div>
          <motion.div
            className="col-span-2 lg:col-span-7"
            initial={false}
            animate={{ opacity: count > 2 ? 1 : 0, y: count > 2 ? 0 : 36 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Browser url="zenith.example/" dark>
              <SiteAsset />
            </Browser>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Website · Zenith (example project)</p>
          </motion.div>
          <div className="col-span-2 flex flex-col gap-3 lg:col-span-5 lg:gap-4">
            {tile(TILES.banner)}
            <div className="grid grid-cols-2 gap-3 lg:gap-4">
              {tile(TILES.post)}
              {tile(TILES.checklist)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
