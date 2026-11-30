/**
 * Code-built production-line stations. One physical location: the same carbon room, steel bench,
 * overhead key light and molten under-glow as the hero scene (forge-shader.ts / ForgeStill).
 * Each station is one fixed 640×400 camera framing; the workpiece carries cumulative state.
 * Swappable per station through the media slots in src/lib/media.ts.
 */
import type { AgentId } from "@/lib/projects/model";

const CX = 320;
const CY = 252;

function Defs({ k }: { k: string }) {
  return (
    <defs>
      <linearGradient id={`${k}-steel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a3d3b" />
        <stop offset="0.5" stopColor="#262827" />
        <stop offset="1" stopColor="#151615" />
      </linearGradient>
      <linearGradient id={`${k}-brushed`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#1c1d1c" />
        <stop offset="0.35" stopColor="#4a4d4a" />
        <stop offset="0.6" stopColor="#2b2d2c" />
        <stop offset="1" stopColor="#1a1b1a" />
      </linearGradient>
      <linearGradient id={`${k}-heat`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD59A" />
        <stop offset="0.45" stopColor="#FFAD42" />
        <stop offset="1" stopColor="#FF5100" />
      </linearGradient>
      <linearGradient id={`${k}-beam`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E8E4DC" stopOpacity="0.16" />
        <stop offset="1" stopColor="#E8E4DC" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${k}-under`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#FF5100" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FF5100" stopOpacity="0" />
      </radialGradient>
      <filter id={`${k}-blur`}><feGaussianBlur stdDeviation="7" /></filter>
    </defs>
  );
}

function Room({ k, glow = 0.5 }: { k: string; glow?: number }) {
  return (
    <>
      <rect width="640" height="400" fill="#111210" />
      <polygon points="90,0 250,0 470,300 230,300" fill={`url(#${k}-beam)`} />
      {/* back wall rails */}
      <g stroke="#E8E4DC" strokeOpacity="0.06">
        {[60, 120, 180].map((y) => <line key={y} x1="0" x2="640" y1={y} y2={y} />)}
      </g>
      {/* bench: brushed steel top + front edge, same as hero */}
      <rect y="298" width="640" height="102" fill="#171817" />
      <rect y="298" width="640" height="3" fill="#3d403e" />
      <rect y="301" width="640" height="26" fill={`url(#${k}-steel)`} opacity="0.7" />
      <g stroke="#E8E4DC" strokeOpacity="0.05">
        {Array.from({ length: 20 }, (_, i) => <line key={i} x1={i * 34} x2={i * 34 - 40} y1="327" y2="400" />)}
      </g>
      <ellipse className="st-glow" cx={CX} cy="306" rx="200" ry="22" fill={`url(#${k}-under)`} opacity={glow} />
    </>
  );
}

/** The workpiece. Cumulative: 0 molten ingot → 1 formed plate → 2 + utility module → 3 + copy etched → 4 inspected → 5 release-ready. */
function Piece({ k, stage }: { k: string; stage: number }) {
  const molten = stage === 0;
  return (
    <g transform={`translate(${CX} ${CY})`}>
      {stage === 5 ? <ellipse cx="0" cy="44" rx="120" ry="14" fill="#FFAD42" opacity="0.45" filter={`url(#${k}-blur)`} /> : null}
      {molten ? <ellipse cx="0" cy="0" rx="92" ry="48" fill="#FF5100" opacity="0.5" filter={`url(#${k}-blur)`} className="st-glow" /> : null}
      {molten ? (
        <>
          <path d="M-62 -20 L-44 -40 H64 L48 -20Z" fill="#FFD59A" />
          <path d="M-62 -20 H48 L36 40 H-50Z" fill={`url(#${k}-heat)`} />
          <path d="M48 -20 L64 -40 L50 20 L36 40Z" fill="#FF5100" />
          <path d="M-40 4 H26" stroke="#FFD59A" strokeOpacity="0.7" strokeWidth="2" />
        </>
      ) : (
        <>
          {/* formed steel plate, cooled edge still warm */}
          <path d="M-96 18 L-80 0 H100 L84 18Z" fill="#555856" />
          <path d="M-96 18 H84 V40 H-96Z" fill={`url(#${k}-brushed)`} />
          <path d="M84 18 L100 0 V22 L84 40Z" fill="#202221" />
          <rect x="-96" y="38" width="180" height="2" fill="#FF5100" opacity={stage === 1 ? 0.9 : 0.35} />
          {/* identity mark inlaid (logo cavity shape) */}
          <path d="M-72 28 H-52 L-56 34 H-68Z" fill="#FFAD42" opacity="0.9" />
        </>
      )}
      {stage >= 2 ? (
        <g>
          <path d="M-30 0 L-18 -12 H62 L52 0Z" fill="#6a6d6a" />
          <rect x="-30" y="-50" width="82" height="50" fill={`url(#${k}-steel)`} stroke="#E8E4DC" strokeOpacity="0.18" />
          <path d="M-30 -50 L-18 -62 H62 L52 -50Z" fill="#4a4d4a" />
          <path d="M52 -50 L62 -62 V-12 L52 0Z" fill="#202221" />
          <polyline points="-22,-14 -8,-26 4,-20 22,-40 44,-32" fill="none" stroke="#FFAD42" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      ) : null}
      {stage >= 3 ? (
        <g stroke="#FF8A3D" strokeWidth="2" strokeLinecap="round" opacity="0.9">
          <line x1="-84" y1="10" x2="-40" y2="10" /><line x1="68" y1="8" x2="88" y2="8" /><line x1="68" y1="13" x2="84" y2="13" />
        </g>
      ) : null}
      {stage >= 4 ? (
        <g fill="none" stroke="#E8E4DC" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-14 -34 l6 6 l12 -12" transform="translate(-6 20)" opacity={stage === 4 ? 0.9 : 0.6} />
        </g>
      ) : null}
    </g>
  );
}

function Frame({ k, stage, children, glow }: { k: string; stage: number; children?: React.ReactNode; glow?: number }) {
  return (
    <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className="st-scene absolute inset-0 size-full" aria-hidden>
      <Defs k={k} />
      <Room k={k} glow={glow} />
      {children}
      <Piece k={k} stage={stage} />
    </svg>
  );
}

function Gantry({ k }: { k: string }) {
  return (
    <g>
      <rect x="0" y="0" width="640" height="28" fill={`url(#${k}-steel)`} />
      <rect y="26" width="640" height="2" fill="#E8E4DC" opacity="0.1" />
    </g>
  );
}

const Bolts = ({ x, y, n = 3, gap = 14 }: { x: number; y: number; n?: number; gap?: number }) => (
  <g fill="#6b6e6b">{Array.from({ length: n }, (_, i) => <circle key={i} cx={x + i * gap} cy={y} r="2.2" />)}</g>
);

/* 1 Brand — the pour fills the mold, a press sets the identity mark. */
function Brand({ k }: { k: string }) {
  return (
    <Frame k={k} stage={0} glow={0.8}>
      <Gantry k={k} />
      {/* ladle, tilted, pouring a thin molten line into the cavity */}
      <rect x="110" y="0" width="22" height="86" fill={`url(#${k}-steel)`} />
      <g transform="rotate(24 130 100)"><rect x="70" y="86" width="132" height="46" rx="14" fill={`url(#${k}-steel)`} stroke="#E8E4DC" strokeOpacity="0.12" /></g>
      <path d="M190 150 C 230 170 262 196 292 214 L 300 208 C 270 186 236 160 198 140Z" fill={`url(#${k}-heat)`} opacity="0.9" />
      <rect x="297" y="206" width="12" height="18" rx="5" fill="#FFD59A" />
      {/* identity press */}
      <rect x="418" y="0" width="30" height="70" fill={`url(#${k}-steel)`} />
      <g className="st-press">
        <rect x="428" y="70" width="10" height="70" fill="#4a4d4a" />
        <path d="M410 140 H456 L450 158 H416Z" fill="#6a6d6a" />
        <path d="M426 146 H440 L438 152 H428Z" fill="#FF8A3D" />
      </g>
      <Bolts x={418} y={14} n={2} gap={20} />
    </Frame>
  );
}

/* 2 Design — clamps hold the cooled plate while a laser lays out the site's structure. */
function Design({ k }: { k: string }) {
  return (
    <Frame k={k} stage={1}>
      <Gantry k={k} />
      <g className="st-jaw-l"><rect x="150" y="236" width="52" height="70" fill={`url(#${k}-steel)`} stroke="#E8E4DC" strokeOpacity="0.12" /></g>
      <g className="st-jaw-r"><rect x="438" y="236" width="52" height="70" fill={`url(#${k}-steel)`} stroke="#E8E4DC" strokeOpacity="0.12" /></g>
      <rect x="300" y="0" width="40" height="40" fill={`url(#${k}-steel)`} />
      <g className="st-laser">
        <rect x="312" y="40" width="16" height="30" fill="#4a4d4a" />
        <line x1="320" y1="70" x2="320" y2="236" stroke="#FF5100" strokeWidth="2" opacity="0.85" />
        <circle cx="320" cy="236" r="4" fill="#FFD59A" />
      </g>
      {/* layout wireframe drawn on the plate */}
      <g fill="none" stroke="#FF8A3D" strokeWidth="1.6" opacity="0.9" transform={`translate(${CX} ${CY})`}>
        <rect x="-84" y="-6" width="170" height="2" /><rect x="-84" y="-20" width="76" height="10" rx="1" opacity="0.6" />
      </g>
    </Frame>
  );
}

/* 3 Build — an assembly arm seats the utility module. */
function Build({ k }: { k: string }) {
  return (
    <Frame k={k} stage={2}>
      <Gantry k={k} />
      <rect x="470" y="28" width="26" height="150" fill={`url(#${k}-steel)`} />
      <circle cx="483" cy="178" r="16" fill="#4a4d4a" stroke="#E8E4DC" strokeOpacity="0.15" />
      <g stroke="#3a3d3b" strokeWidth="14" strokeLinecap="round"><line x1="483" y1="178" x2="400" y2="120" /></g>
      <g className="st-arm">
        <g stroke="#4a4d4a" strokeWidth="12" strokeLinecap="round"><line x1="400" y1="120" x2="350" y2="118" /></g>
        <rect x="344" y="118" width="12" height="46" fill="#6a6d6a" />
        <path d="M330 164 H370 L366 176 H334Z" fill="#8a8d8a" />
        <rect x="295" y="164" width="0" height="0" />
      </g>
      <Bolts x={470} y={44} n={1} />
    </Frame>
  );
}

/* 4 Content — an etching head writes the copy; promotional tags come off the line. */
function Content({ k }: { k: string }) {
  return (
    <Frame k={k} stage={3}>
      <Gantry k={k} />
      <rect x="120" y="36" width="400" height="8" fill={`url(#${k}-brushed)`} />
      <g className="st-laser">
        <rect x="300" y="44" width="40" height="38" rx="3" fill="#4a4d4a" stroke="#E8E4DC" strokeOpacity="0.15" />
        <line x1="320" y1="82" x2="320" y2="196" stroke="#FF5100" strokeWidth="1.6" opacity="0.8" />
        <circle cx="320" cy="196" r="3.5" fill="#FFD59A" />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${498 + i * 4} ${214 + i * 5})`}>
          <rect width="64" height="38" rx="2" fill="#2b2d2c" stroke="#E8E4DC" strokeOpacity="0.18" />
          <line x1="8" x2="42" y1="12" y2="12" stroke="#FF8A3D" strokeWidth="2" /><line x1="8" x2="54" y1="22" y2="22" stroke="#E8E4DC" strokeOpacity="0.35" strokeWidth="2" /><line x1="8" x2="36" y1="30" y2="30" stroke="#E8E4DC" strokeOpacity="0.35" strokeWidth="2" />
        </g>
      ))}
    </Frame>
  );
}

/* 5 Validation — an inspection gantry scans the assembled piece. */
function Validation({ k }: { k: string }) {
  return (
    <Frame k={k} stage={4}>
      <Gantry k={k} />
      <rect x="150" y="28" width="22" height="272" fill={`url(#${k}-steel)`} />
      <rect x="468" y="28" width="22" height="272" fill={`url(#${k}-steel)`} />
      <rect x="150" y="56" width="340" height="14" fill={`url(#${k}-brushed)`} />
      <g className="st-scan">
        <rect x="312" y="70" width="16" height="22" fill="#4a4d4a" />
        <polygon points="320,92 252,300 388,300" fill="#E8E4DC" opacity="0.1" />
        <line x1="320" y1="92" x2="320" y2="300" stroke="#E8E4DC" strokeWidth="1.4" opacity="0.7" />
      </g>
      <Bolts x={150} y={44} n={1} />
    </Frame>
  );
}

/* 6 Launch — the release-ready casting on its plinth, lit by the hero's molten light. */
function Launch({ k }: { k: string }) {
  return (
    <Frame k={k} stage={5} glow={0.9}>
      <Gantry k={k} />
      <polygon points="270,28 370,28 460,300 180,300" fill="#FFAD42" opacity="0.07" />
      <rect x="240" y="0" width="160" height="16" rx="3" fill={`url(#${k}-brushed)`} />
      <rect x="236" y="296" width="168" height="10" fill="#3d403e" />
    </Frame>
  );
}

const SCENES: Record<AgentId, (p: { k: string }) => React.ReactNode> = {
  brand: Brand,
  design: Design,
  build: Build,
  content: Content,
  validation: Validation,
  launch: Launch,
};

export function StationScene({ agent }: { agent: AgentId }) {
  const Scene = SCENES[agent];
  return <Scene k={`st-${agent}`} />;
}

/** The finished casting (closing section): same bench, light and workpiece as station 06, framed wide. */
export function FinishedCasting() {
  return <StationScene agent="launch" />;
}
