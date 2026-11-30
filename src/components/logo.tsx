export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="4" y="5" width="10" height="3" fill="#171717" />
      <rect x="18" y="5" width="10" height="3" fill="#171717" />
      <rect x="4" y="24" width="10" height="3" fill="#171717" />
      <rect x="18" y="24" width="10" height="3" fill="#FF5A1F" />
      <rect x="4" y="9" width="3" height="14" fill="#171717" />
      <rect x="25" y="9" width="3" height="14" fill="#171717" />
      <rect x="13" y="13" width="6" height="6" fill="#FF5A1F" />
    </svg>
  );
}
