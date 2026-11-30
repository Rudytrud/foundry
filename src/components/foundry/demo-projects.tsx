/* Code-built "Demonstration" project previews (Analytics, Meme studio, Arcade). Not real projects. */
export const LedgerSite = () => {
  const c = [[30, 60, 40, 80], [55, 70, 52, 62], [48, 66, 46, 60], [70, 92, 66, 90], [80, 100, 74, 78], [76, 88, 60, 66], [90, 118, 84, 110], [104, 126, 98, 120]];
  return (
    <div className="grid size-full grid-cols-[130px_1fr]" style={{ background: "#07130E", color: "#d6ffe8" }}>
      <aside className="border-r border-white/10 p-5 text-[13px]"><b className="text-[17px]" style={{ color: "#2BFF88" }}>ledger/mark</b>{["Overview", "Pairs", "Holders", "Alerts"].map((t, i) => (<p key={t} className={`mt-4 ${i ? "opacity-50" : ""}`}>{t}</p>))}</aside>
      <div className="p-5">
        <div className="flex items-center justify-between"><p className="text-[22px] font-semibold">$MARK / SOL</p><span className="rounded px-2 py-1 font-mono text-[10px]" style={{ background: "#2BFF88", color: "#07130E" }}>SAMPLE DATA</span></div>
        <svg viewBox="0 0 420 170" className="mt-4 w-full">
          {[30, 70, 110, 150].map((y) => (<line key={y} x1="0" x2="420" y1={y} y2={y} stroke="#fff" strokeOpacity=".08" />))}
          {c.map(([o, h, l, cl], i) => (<g key={i} stroke={cl > o ? "#2BFF88" : "#FF4D6A"} fill={cl > o ? "#2BFF88" : "#FF4D6A"}><line x1={30 + i * 50} x2={30 + i * 50} y1={160 - h} y2={160 - l} strokeWidth="2" /><rect x={22 + i * 50} width="16" y={160 - Math.max(o, cl)} height={Math.abs(cl - o) || 2} /></g>))}
        </svg>
        <div className="mt-3 grid grid-cols-4 gap-3">{["Price", "Liquidity", "24h vol", "Holders"].map((k) => (<div key={k} className="rounded-lg bg-white/6 p-3 ring-1 ring-white/10"><p className="text-[10px] uppercase opacity-50">{k}</p><p className="font-mono text-[16px]">— —</p></div>))}</div>
      </div>
    </div>
  );
};
export const LedgerPhone = () => (
  <div className="size-full p-4" style={{ background: "#07130E", color: "#d6ffe8" }}>
    <b style={{ color: "#2BFF88" }}>ledger/mark</b>
    <p className="mt-5 text-[26px] font-semibold">$MARK</p>
    <svg viewBox="0 0 200 120" className="mt-3 w-full"><path d="M0 100L30 80 60 90 90 50 120 62 150 25 200 10" stroke="#2BFF88" strokeWidth="3" fill="none" strokeLinejoin="round" /><path d="M0 100L30 80 60 90 90 50 120 62 150 25 200 10V120H0Z" fill="#2BFF88" opacity=".14" /></svg>
    {["Price", "Liquidity", "Holders"].map((k) => (<div key={k} className="mt-2 flex justify-between rounded-lg bg-white/6 px-3 py-3 text-[14px]"><span className="opacity-60">{k}</span><span className="font-mono">— —</span></div>))}
    <p className="mt-4 font-mono text-[10px] opacity-50">SAMPLE DATA</p>
  </div>
);

export const Frog = ({ s = 200 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden>
    <ellipse cx="50" cy="62" rx="40" ry="30" fill="#3DBE5B" />
    <circle cx="30" cy="36" r="15" fill="#3DBE5B" /><circle cx="70" cy="36" r="15" fill="#3DBE5B" />
    <circle cx="30" cy="36" r="9" fill="#fff" /><circle cx="70" cy="36" r="9" fill="#fff" />
    <circle cx="32" cy="37" r="4.5" fill="#111" /><circle cx="68" cy="37" r="4.5" fill="#111" />
    <path d="M28 66q22 16 44 0" stroke="#145A26" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </svg>
);
export const PondSite = () => (
  <div className="grid size-full grid-cols-[1fr_190px] gap-4 p-5" style={{ background: "#EAFF6B", color: "#102A12" }}>
    <div className="relative grid place-items-center overflow-hidden rounded-2xl" style={{ background: "#2A7DE1" }}>
      <p className="absolute top-3 w-full text-center text-[34px] font-black uppercase leading-none tracking-tight text-white [text-shadow:2px_2px_0_#000]">when the build passes</p>
      <Frog s={230} />
      <p className="absolute bottom-3 w-full text-center text-[34px] font-black uppercase leading-none tracking-tight text-white [text-shadow:2px_2px_0_#000]">first try</p>
    </div>
    <div className="flex flex-col gap-3">
      <b className="text-[20px]">pixel pond</b>
      <div className="grid grid-cols-2 gap-2">{["#3DBE5B", "#FF7A59", "#8C6BFF", "#102A12"].map((c) => (<div key={c} className="aspect-square rounded-lg" style={{ background: c }} />))}</div>
      <div className="rounded-lg bg-white px-3 py-2 text-[12px] ring-1 ring-black/10">Top text</div>
      <div className="rounded-lg bg-white px-3 py-2 text-[12px] ring-1 ring-black/10">Bottom text</div>
      <div className="mt-auto rounded-lg py-2.5 text-center text-[13px] font-bold" style={{ background: "#102A12", color: "#EAFF6B" }}>Download meme</div>
    </div>
  </div>
);
export const PondPhone = () => (
  <div className="size-full p-4" style={{ background: "#EAFF6B", color: "#102A12" }}>
    <b className="text-[18px]">pixel pond</b>
    <div className="relative mt-3 grid h-[270px] place-items-center overflow-hidden rounded-2xl" style={{ background: "#2A7DE1" }}>
      <p className="absolute top-2 w-full px-2 text-center text-[22px] font-black uppercase leading-none text-white [text-shadow:2px_2px_0_#000]">gm builders</p>
      <Frog s={150} />
    </div>
    <div className="mt-3 flex gap-2">{["#3DBE5B", "#FF7A59", "#8C6BFF"].map((c) => (<div key={c} className="size-12 rounded-lg" style={{ background: c }} />))}</div>
    <div className="mt-3 rounded-lg py-3 text-center text-[14px] font-bold" style={{ background: "#102A12", color: "#EAFF6B" }}>Download</div>
  </div>
);

export const ArcadeSite = () => (
  <div className="relative size-full overflow-hidden" style={{ background: "#160A33", color: "#fff" }}>
    <div className="flex items-center justify-between px-6 py-4 font-mono text-[12px] uppercase tracking-widest"><b style={{ color: "#3CF2FF" }}>night arcade</b><span style={{ color: "#FF4FD8" }}>score 0000</span></div>
    <svg viewBox="0 0 640 330" className="w-full">
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 10 }, (_, c) => (<rect key={`${r}-${c}`} x={28 + c * 58} y={20 + r * 26} width="52" height="18" rx="3" fill={["#FF4FD8", "#8C5BFF", "#3CF2FF", "#FFE45C"][r]} opacity={r === 3 && c % 3 === 1 ? 0 : 1} />)))}
      <circle cx="380" cy="220" r="9" fill="#fff" /><path d="M380 220L330 270" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
      <rect x="300" y="290" width="110" height="14" rx="7" fill="#3CF2FF" />
    </svg>
  </div>
);
export const ArcadePhone = () => (
  <div className="relative size-full overflow-hidden" style={{ background: "#160A33", color: "#fff" }}>
    <p className="px-4 pt-7 font-mono text-[11px] uppercase tracking-widest" style={{ color: "#3CF2FF" }}>night arcade</p>
    <svg viewBox="0 0 220 300" className="mt-3 w-full">
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => (<rect key={`${r}-${c}`} x={10 + c * 42} y={10 + r * 22} width="38" height="15" rx="3" fill={["#FF4FD8", "#8C5BFF", "#3CF2FF", "#FFE45C"][r]} />)))}
      <circle cx="120" cy="190" r="7" fill="#fff" /><rect x="75" y="262" width="70" height="11" rx="5" fill="#3CF2FF" />
    </svg>
    <p className="absolute inset-x-0 bottom-6 text-center font-mono text-[11px] uppercase tracking-widest" style={{ color: "#FF4FD8" }}>tap to play</p>
  </div>
);

