"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { SculptureFallback } from "@/components/sculpture-fallback";
import type { SculptureProps } from "@/components/sculpture-scene";

const Scene = dynamic(() => import("@/components/sculpture-scene"), {
  ssr: false,
  loading: () => <SculptureFallback />,
});

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The Foundry sculpture. Lazy-loaded R3F scene; static SVG when WebGL is unavailable.
 * Props: assembled (one object vs exploded), highlight (module index), intro, interactive.
 */
export function Sculpture({ className = "", ...props }: SculptureProps & { className?: string }) {
  const [mode, setMode] = useState<"pending" | "live" | "static">("pending");
  useEffect(() => {
    // Defer so the page is interactive before the WebGL chunk is requested.
    const id = window.setTimeout(() => setMode(hasWebGL() ? "live" : "static"), 50);
    return () => window.clearTimeout(id);
  }, []);
  return <div className={className}>{mode === "live" ? <Scene {...props} /> : <SculptureFallback />}</div>;
}
