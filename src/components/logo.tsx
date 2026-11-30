export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#1a120c" />
      <path d="M8 12h16l-2.2 10.4a3 3 0 0 1-2.9 2.4h-5.8a3 3 0 0 1-2.9-2.4L8 12z" fill="#ff5a1f" />
      <path d="M6.5 10.2h19" stroke="#e0b15a" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="23" cy="8.2" r="1.3" fill="#f4efe4" />
    </svg>
  );
}
