/**
 * SSR-safe entrance: content is in the server HTML and visible without JS; the CSS animation (.forge-in)
 * only enhances (starts at .35 opacity, ends fully visible, disabled for reduced motion).
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`forge-in ${className}`} style={{ "--d": delay } as React.CSSProperties}>
      {children}
    </div>
  );
}
