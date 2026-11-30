/** Small "F" mark: a forged bar-and-stem monogram with one cut corner. */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path d="M10 8h13v4h-9v3.5h7v4h-7V25h-4z" fill="var(--stone, #F4F2EE)" />
    </svg>
  );
}

/** Backwards compatible alias used by older call sites. */
export function Logo({ className = "size-7" }: { className?: string }) {
  return <LogoMark className={className} />;
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-[1.65rem] leading-none tracking-[-0.02em]">Foundry</span>
    </span>
  );
}
