"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export const CONTRACT_ADDRESS = "msVftCdMgFaGDuqLk6in8218FqrnFuto9Q2UjWypump";

function legacyCopy(text: string) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(ta);
  }
}

export function ContractAddress({ className = "", label = "CA" }: { className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(CONTRACT_ADDRESS);
    } catch {
      legacyCopy(CONTRACT_ADDRESS);
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div
      className={`inline-flex max-w-full items-start gap-2.5 rounded-lg border border-ash/15 bg-carbon/60 py-1.5 pr-1.5 pl-3 font-mono text-[0.6875rem] backdrop-blur-sm ${className}`}
    >
      <span className="mt-[0.3rem] shrink-0 leading-none font-semibold tracking-[0.16em] text-amber uppercase">{label}</span>
      <span className="min-w-0 py-[0.2rem] leading-snug tracking-[0.02em] break-all text-ash/85 select-all">{CONTRACT_ADDRESS}</span>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy contract address"
        className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-1.5 text-[0.625rem] tracking-[0.1em] text-ash/70 uppercase transition-colors hover:text-molten focus-visible:outline-2 focus-visible:outline-molten"
      >
        {copied ? <Check className="size-3 text-amber" aria-hidden /> : <Copy className="size-3" aria-hidden />}
        <span aria-live="polite" className={copied ? "text-amber" : "sr-only"}>{copied ? "Copied" : ""}</span>
      </button>
    </div>
  );
}
