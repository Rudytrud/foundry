"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

export function HeroFallback() {
  return (
    <svg viewBox="0 0 320 320" className="size-full" role="img" aria-label="A black F monogram">
      <defs>
        <linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b2a27" />
          <stop offset="0.5" stopColor="#0b0b0a" />
          <stop offset="1" stopColor="#3a3935" />
        </linearGradient>
      </defs>
      <path d="M96 60h128v40h-88v32h66v40h-66v88H96z" fill="url(#fg)" />
      <ellipse cx="170" cy="272" rx="70" ry="7" fill="#0E0E0C" opacity="0.12" />
    </svg>
  );
}

const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Single R3F hero object. Falls back to a static SVG when WebGL is unavailable. */
export function HeroObject({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<"pending" | "live" | "static">("pending");
  useEffect(() => {
    setMode(hasWebGL() ? "live" : "static");
  }, []);
  return (
    <div className={className}>{mode === "live" ? <HeroScene /> : <HeroFallback />}</div>
  );
}
