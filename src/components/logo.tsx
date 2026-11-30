type Tone = "orange" | "charcoal" | "ivory" | "molten";

/** Fill for the F on each surface. Molten = the brand orange on dark; charcoal = carbon on light. */
const fills: Record<Tone, string> = {
  orange: "#111210",
  charcoal: "#111210",
  ivory: "#E8E4DC",
  molten: "#FF5100",
};

/** Foundry mark: the straight-edged F traced from the supplied logo (public/media/logo-f.svg). */
export function LogoMark({ className = "size-8", tone = "molten" }: { className?: string; tone?: Tone }) {
  return (
    <svg viewBox="0 0 916 897" className={className} aria-hidden="true">
      <path fill={fills[tone]} d="M192 0L916 0L738 174L241 174L241 318L657 318L482 488L241 488L241 696L0 897L0 180Z" />
    </svg>
  );
}

/** Backwards compatible alias used by older call sites. */
export function Logo({ className = "size-8", tone }: { className?: string; tone?: Tone }) {
  return <LogoMark className={className} tone={tone} />;
}

/** Orange F + FOUNDRY wordmark. */
export function Wordmark({ className = "", tone = "molten" }: { className?: string; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark tone={tone} className="h-7 w-auto" />
      <span className="text-[1.3rem] leading-none font-bold tracking-[0.01em] uppercase">Foundry</span>
    </span>
  );
}
