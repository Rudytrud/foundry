import { MODULE_COUNT, sectorCenter, sectorOutline } from "@/components/sculpture-geometry";

/** Static SVG rendering of the assembled sculpture (no WebGL, SSR, reduced motion). */
export function SculptureFallback({ className = "size-full" }: { className?: string }) {
  const S = 100; // px per unit
  const path = (i: number) =>
    sectorOutline(i)
      .map(([x, y], k) => `${k ? "L" : "M"}${(x * S).toFixed(1)} ${(-y * S).toFixed(1)}`)
      .join("") + "Z";
  return (
    <svg viewBox="-280 -280 560 600" className={className} role="img" aria-label="The Foundry sculpture: six interlocking metallic modules around an orange core">
      <defs>
        <linearGradient id="sf-pol" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.35" stopColor="#C9C9C9" />
          <stop offset="0.6" stopColor="#7A7A7A" />
          <stop offset="1" stopColor="#E9E9E9" />
        </linearGradient>
        <linearGradient id="sf-brush" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D8D8D8" />
          <stop offset="0.5" stopColor="#A5A5A5" />
          <stop offset="1" stopColor="#8A8A8A" />
        </linearGradient>
        <radialGradient id="sf-core" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#FFB07A" />
          <stop offset="0.45" stopColor="#FF5500" />
          <stop offset="1" stopColor="#B83A00" />
        </radialGradient>
        <radialGradient id="sf-shadow">
          <stop offset="0" stopColor="#181818" stopOpacity="0.45" />
          <stop offset="1" stopColor="#181818" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="260" rx="200" ry="22" fill="url(#sf-shadow)" />
      {Array.from({ length: MODULE_COUNT }, (_, i) => (
        <g key={i} transform={`translate(${(i % 2) * 0} ${-i * 3})`}>
          <path d={path(i)} fill={i % 2 ? "url(#sf-brush)" : "url(#sf-pol)"} stroke="#181818" strokeOpacity="0.35" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx={sectorCenter(i)[0] * S} cy={-sectorCenter(i)[1] * S} r="9" fill="url(#sf-pol)" stroke="#181818" strokeOpacity="0.4" />
        </g>
      ))}
      <circle r="82" fill="url(#sf-core)" stroke="#181818" strokeOpacity="0.35" />
      <ellipse cx="-24" cy="-32" rx="30" ry="14" fill="#fff" opacity="0.35" transform="rotate(-25 -24 -32)" />
    </svg>
  );
}
