type Tone = "orange" | "charcoal" | "ivory" | "molten";

/** block = the steel mold, cavity = the cast (molten) */
const tones: Record<Tone, { block: string; cavity: string }> = {
  orange: { block: "#FF5100", cavity: "#111210" },
  charcoal: { block: "#111210", cavity: "#FF5100" },
  ivory: { block: "#E8E4DC", cavity: "#111210" },
  molten: { block: "#E8E4DC", cavity: "#FF5100" },
};

/**
 * Foundry mark: a casting mold — a solid block with a pour gate cut into the top that opens
 * into an ingot-shaped cavity. The cavity is the molten cast. Simple, precise, no flame.
 */
export function LogoMark({ className = "size-8", tone = "charcoal" }: { className?: string; tone?: Tone }) {
  const c = tones[tone];
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        fill={c.block}
        d="M6 3H26a3 3 0 0 1 3 3V26a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM13 3V10H7.8L10.6 25H21.4L24.2 10H19V3Z"
      />
      <path fill={c.cavity} d="M13 3H19V10H24.2L21.4 25H10.6L7.8 10H13Z" />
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
      <span className="text-[1.25rem] leading-none font-semibold tracking-[-0.04em]">Foundry</span>
    </span>
  );
}
