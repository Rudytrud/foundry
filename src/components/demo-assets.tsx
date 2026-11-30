/* Code-built artwork for the "Zenith" demonstration project. Fixed-size artboards; wrap in <Scaled>. */
const INK = "#12104A";
const LIME = "#D7FF3F";
const LILAC = "#8C7CFF";
const PAPER = "#F4F3FF";

export const ASSET_SIZE = {
  logo: [300, 300],
  palette: [300, 300],
  site: [640, 400],
  analytics: [320, 300],
  token: [300, 300],
  banner: [750, 250],
  post: [320, 300],
  checklist: [360, 300],
} as const;

export function ZenithMark({ size = 120, fg = LIME }: { size?: number; fg?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden>
      <circle cx="50" cy="50" r="46" stroke={fg} strokeWidth="6" />
      <path d="M31 33h38L31 67h38" stroke={fg} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="74" cy="26" r="6" fill={fg} />
    </svg>
  );
}

export function LogoAsset() {
  return (
    <div className="grid size-full place-items-center" style={{ background: INK }}>
      <div className="text-center">
        <div className="mx-auto w-fit"><ZenithMark size={150} /></div>
        <p className="mt-4 text-[34px] font-bold tracking-[-0.04em]" style={{ color: PAPER }}>ZENITH</p>
      </div>
    </div>
  );
}

export function PaletteAsset() {
  const sw: [string, string, string][] = [
    [INK, "Deep Indigo", "#12104A"],
    [LIME, "Signal Lime", "#D7FF3F"],
    [LILAC, "Ion Lilac", "#8C7CFF"],
    [PAPER, "Mist", "#F4F3FF"],
  ];
  return (
    <div className="flex size-full flex-col p-4" style={{ background: "#fff" }}>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/50">Brand palette</p>
      <div className="mt-3 grid flex-1 grid-cols-2 gap-2">
        {sw.map(([c, n, hex]) => (
          <div key={hex} className="flex flex-col justify-end rounded-lg p-2.5 ring-1 ring-black/10" style={{ background: c, color: c === INK || c === LILAC ? "#fff" : INK }}>
            <p className="text-[14px] font-semibold leading-none">{n}</p>
            <p className="mt-1 font-mono text-[10px] opacity-70">{hex}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SiteAsset() {
  return (
    <div className="relative size-full overflow-hidden" style={{ background: INK, color: PAPER }}>
      <div className="flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2"><ZenithMark size={26} /><b className="text-[15px] tracking-tight">ZENITH</b></div>
        <div className="flex gap-6 text-[12px] opacity-70"><span>Token</span><span>Analytics</span><span>Community</span></div>
        <span className="rounded-md px-3 py-1.5 text-[12px] font-semibold" style={{ background: LIME, color: INK }}>Connect wallet</span>
      </div>
      <div className="grid grid-cols-[1.15fr_1fr] items-center gap-4 px-8 pt-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: LIME }}>$ZNTH · example</p>
          <h3 className="mt-3 text-[58px] font-bold leading-[0.9] tracking-[-0.05em]">Rise past<br />the <span style={{ color: LIME }}>ceiling.</span></h3>
          <div className="mt-6 flex gap-2">
            <span className="rounded-md px-4 py-2 text-[13px] font-semibold" style={{ background: LIME, color: INK }}>Open dashboard</span>
            <span className="rounded-md px-4 py-2 text-[13px] ring-1 ring-white/30">Read the docs</span>
          </div>
        </div>
        <svg viewBox="0 0 240 240" className="w-full">
          <defs>
            <radialGradient id="zg" cx="50%" cy="40%"><stop offset="0" stopColor={LILAC} /><stop offset="1" stopColor={INK} stopOpacity="0" /></radialGradient>
          </defs>
          <circle cx="120" cy="120" r="115" fill="url(#zg)" opacity=".7" />
          {[100, 78, 56, 34].map((r, i) => (<circle key={r} cx="120" cy="130" r={r} fill="none" stroke={i % 2 ? LILAC : LIME} strokeWidth={i === 0 ? 2.5 : 1.5} strokeDasharray={i === 2 ? "3 6" : undefined} />))}
          <path d="M120 40l20 70h-40z" fill={LIME} />
          <path d="M100 110h40l14 34h-68z" fill="#fff" opacity=".92" />
          <circle cx="120" cy="92" r="7" fill={INK} />
        </svg>
      </div>
      <div className="absolute inset-x-8 bottom-6 grid grid-cols-3 gap-3 text-[11px]">
        {["Token metadata", "Live analytics utility", "Community hub"].map((t) => (
          <div key={t} className="rounded-lg bg-white/10 px-3 py-2.5 ring-1 ring-white/15">{t}</div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsAsset() {
  const pts = [38, 52, 44, 66, 58, 82, 74, 96, 88, 118, 104, 132];
  const d = pts.map((y, i) => `${i ? "L" : "M"}${12 + i * 26} ${170 - y}`).join(" ");
  return (
    <div className="flex size-full flex-col p-4" style={{ background: "#0B0A33", color: PAPER }}>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-60">$ZNTH / SOL</p>
        <span className="rounded px-1.5 py-0.5 font-mono text-[9px]" style={{ background: LIME, color: INK }}>SAMPLE DATA</span>
      </div>
      <svg viewBox="0 0 310 180" className="mt-3 w-full">
        {[40, 80, 120, 160].map((y) => (<line key={y} x1="0" x2="310" y1={y} y2={y} stroke="#fff" strokeOpacity=".08" />))}
        <path d={`${d} L298 175 L12 175Z`} fill={LILAC} opacity=".25" />
        <path d={d} fill="none" stroke={LIME} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="298" cy={170 - 132} r="5" fill={LIME} />
      </svg>
      <div className="mt-auto grid grid-cols-3 gap-2">
        {["Price", "Volume", "Holders"].map((k) => (
          <div key={k} className="rounded-md bg-white/8 px-2 py-1.5 ring-1 ring-white/10">
            <p className="text-[9px] uppercase tracking-wider opacity-50">{k}</p>
            <p className="font-mono text-[13px]">— —</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TokenAsset() {
  const rows: [string, string][] = [
    ["Name", "Zenith"],
    ["Symbol", "ZNTH"],
    ["Decimals", "9"],
    ["Standard", "Token-2022"],
    ["Metadata", "name · symbol · uri"],
  ];
  return (
    <div className="flex size-full flex-col p-4" style={{ background: PAPER, color: INK }}>
      <div className="flex items-center gap-3">
        <div className="grid size-12 place-items-center rounded-full" style={{ background: INK }}><ZenithMark size={34} /></div>
        <div><p className="text-[20px] font-bold leading-none tracking-tight">Zenith</p><p className="mt-1 font-mono text-[11px] opacity-60">$ZNTH</p></div>
      </div>
      <dl className="mt-4 divide-y divide-black/10 text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between py-2"><dt className="opacity-55">{k}</dt><dd className="font-mono font-medium">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-auto font-mono text-[10px] uppercase tracking-[0.12em] opacity-50">Prepared · not deployed</p>
    </div>
  );
}

export function BannerAsset() {
  return (
    <div className="relative size-full overflow-hidden" style={{ background: INK, color: PAPER }}>
      <svg className="absolute inset-0 size-full" viewBox="0 0 750 250" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (<circle key={i} cx="640" cy="260" r={50 + i * 36} fill="none" stroke={i % 2 ? LILAC : LIME} strokeOpacity={0.5 - i * 0.04} strokeWidth="2" />))}
      </svg>
      <div className="relative flex h-full items-center gap-6 px-12">
        <ZenithMark size={110} />
        <div>
          <p className="text-[64px] font-bold leading-[0.9] tracking-[-0.05em]">Rise past<br /><span style={{ color: LIME }}>the ceiling.</span></p>
        </div>
      </div>
      <p className="absolute bottom-4 left-12 font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">$ZNTH · X banner · 3:1</p>
    </div>
  );
}

export function PostAsset() {
  return (
    <div className="flex size-full flex-col p-4" style={{ background: "#fff", color: "#111" }}>
      <div className="flex items-center gap-2.5">
        <div className="grid size-10 place-items-center rounded-full" style={{ background: INK }}><ZenithMark size={28} /></div>
        <div><p className="text-[14px] font-bold leading-none">Zenith</p><p className="text-[12px] text-black/50">@zenith_example</p></div>
      </div>
      <p className="mt-3 text-[16px] leading-snug">Zenith is here. A token, a live dashboard and a community hub, built from one prompt. <span style={{ color: "#5B49E8" }}>$ZNTH</span></p>
      <div className="mt-3 flex-1 overflow-hidden rounded-xl ring-1 ring-black/10" style={{ background: INK }}>
        <div className="flex h-full items-center justify-center gap-3"><ZenithMark size={54} /><b className="text-[22px] tracking-tight" style={{ color: PAPER }}>ZENITH</b></div>
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-black/40">Draft post · example</p>
    </div>
  );
}

export function ChecklistAsset() {
  const items: [string, boolean][] = [
    ["Token metadata prepared", true],
    ["Unsigned Token-2022 transaction built", true],
    ["Supply and decimals reviewed", true],
    ["Wallet approval (Phantom / Solflare)", false],
  ];
  return (
    <div className="flex size-full flex-col p-4" style={{ background: "#1c1c1c", color: "#f5f1e9" }}>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">Deployment preparation</p>
      <ul className="mt-3 space-y-2">
        {items.map(([t, ok]) => (
          <li key={t} className="flex items-center gap-2.5 rounded-lg bg-white/6 px-3 py-2 text-[13px] ring-1 ring-white/10">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${ok ? "bg-[#FF5500] text-[#181818]" : "border border-dashed border-white/40 text-white/50"}`}>{ok ? "✓" : ""}</span>
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-auto text-[12px] text-white/55">You sign. Nothing deploys until you approve it.</p>
    </div>
  );
}
