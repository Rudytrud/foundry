type Tone = "orange" | "charcoal" | "ivory";

const tones: Record<Tone, { tile: string; shape: string }> = {
  orange: { tile: "#FF5500", shape: "#181818" },
  charcoal: { tile: "#181818", shape: "#FF5500" },
  ivory: { tile: "#F5F1E9", shape: "#181818" },
};

/**
 * Foundry mark: three separate parts — a stem, a quarter-disc and a block — that
 * assemble into one "F". Works standalone, no wordmark needed.
 */
export function LogoMark({ className = "size-8", tone = "orange" }: { className?: string; tone?: Tone }) {
  const c = tones[tone];
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill={c.tile} />
      <rect x="8" y="8" width="5" height="16" fill={c.shape} />
      <path d="M15 8H24A9 9 0 0 1 15 17Z" fill={c.shape} />
      <rect x="15" y="19" width="5" height="5" fill={c.shape} />
    </svg>
  );
}

/** Backwards compatible alias used by older call sites. */
export function Logo({ className = "size-8", tone }: { className?: string; tone?: Tone }) {
  return <LogoMark className={className} tone={tone} />;
}

export function Wordmark({ className = "", tone = "charcoal" }: { className?: string; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark tone={tone} />
      <span className="text-[1.35rem] leading-none font-bold tracking-[-0.05em]">Foundry</span>
    </span>
  );
}
