"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Renders fixed-size (w×h) artwork scaled to fit its container width. */
export function Scaled({ w, h, children, className = "" }: { w: number; h: number; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => setS(el.clientWidth / w);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${w}/${h}` }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", visibility: s ? "visible" : "hidden" }}>{children}</div>
    </div>
  );
}

export function Browser({
  url,
  w = 640,
  h = 400,
  children,
  className = "",
  dark = false,
}: {
  url: string;
  w?: number;
  h?: number;
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={`overflow-hidden rounded-xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/15 ${className}`}>
      <div className={`flex h-7 items-center gap-1.5 px-3 ${dark ? "bg-[#2a2a2a]" : "bg-[#e9e6df]"}`}>
        <i className="size-2 rounded-full bg-[#ff5f57]" />
        <i className="size-2 rounded-full bg-[#febc2e]" />
        <i className="size-2 rounded-full bg-[#28c840]" />
        <span className={`ml-3 truncate rounded px-2 py-0.5 font-mono text-[10px] ${dark ? "bg-black/30 text-white/60" : "bg-white/70 text-black/50"}`}>{url}</span>
      </div>
      <Scaled w={w} h={h}>{children}</Scaled>
    </div>
  );
}

export function Phone({ w = 240, h = 480, children, className = "" }: { w?: number; h?: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-[1.6rem] bg-[#0d0d0d] p-1.5 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.55)] ring-1 ring-white/15 ${className}`}>
      <Scaled w={w} h={h} className="rounded-[1.2rem]">{children}</Scaled>
    </div>
  );
}

export function ExampleTag({ children = "Demonstration", className = "" }: { children?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded bg-charcoal px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ivory ${className}`}>
      <i className="size-1.5 rounded-full bg-orange" />
      {children}
    </span>
  );
}
