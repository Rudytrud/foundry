import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Browser, ExampleTag, Phone } from "@/components/scaled";
import { Reveal } from "@/components/reveal";
import type { Project } from "@/lib/projects/model";

/* ───────── Five demonstration identities, all code-built ───────── */

function Mascot({ s = 120, body = "#fff", ink = "#7A1038", cheek = "#FF8FB5" }: { s?: number; body?: string; ink?: string; cheek?: string }) {
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden>
      <ellipse cx="50" cy="56" rx="42" ry="36" fill={body} />
      <circle cx="36" cy="52" r="4.5" fill={ink} />
      <circle cx="64" cy="52" r="4.5" fill={ink} />
      <ellipse cx="27" cy="62" rx="7" ry="4.5" fill={cheek} />
      <ellipse cx="73" cy="62" rx="7" ry="4.5" fill={cheek} />
      <path d="M43 62q7 8 14 0" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M22 28q8-14 22-6M78 28q-8-14-22-6" stroke={body} strokeWidth="9" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const MochiSite = () => (
  <div className="relative size-full overflow-hidden" style={{ background: "#FFD3E4", color: "#7A1038" }}>
    <div className="flex items-center justify-between px-8 py-5 text-[13px] font-semibold"><span className="text-[20px] font-extrabold">mochi moon</span><span>buy · lore · memes</span><span className="rounded-full px-4 py-2" style={{ background: "#7A1038", color: "#FFD3E4" }}>$MOCHI</span></div>
    <h3 className="px-8 pt-6 text-[96px] font-extrabold leading-[0.85] tracking-[-0.06em]">soft<br />coin,<br />big moon.</h3>
    <div className="absolute -right-6 top-14"><Mascot s={330} /></div>
    <div className="absolute right-[250px] top-[60px] size-14 rounded-full" style={{ background: "#FFF3A8" }} />
    <div className="absolute bottom-0 left-0 h-14 w-full" style={{ background: "#7A1038" }}>
      <p className="flex h-full items-center gap-10 whitespace-nowrap px-8 font-mono text-[12px] uppercase tracking-[0.2em]" style={{ color: "#FFD3E4" }}>★ mochi moon ★ example project ★ mochi moon ★ example project ★ mochi moon</p>
    </div>
  </div>
);
const MochiPhone = () => (
  <div className="relative size-full overflow-hidden" style={{ background: "#FFD3E4", color: "#7A1038" }}>
    <p className="px-5 pt-8 text-[22px] font-extrabold">mochi moon</p>
    <div className="mt-6 grid place-items-center"><Mascot s={190} /></div>
    <p className="mt-6 px-5 text-[44px] font-extrabold leading-[0.88] tracking-[-0.05em]">soft coin, big moon.</p>
    <div className="absolute inset-x-5 bottom-6 rounded-full py-4 text-center text-[16px] font-bold" style={{ background: "#7A1038", color: "#FFD3E4" }}>Connect wallet</div>
  </div>
);

const LedgerSite = () => {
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
const LedgerPhone = () => (
  <div className="size-full p-4" style={{ background: "#07130E", color: "#d6ffe8" }}>
    <b style={{ color: "#2BFF88" }}>ledger/mark</b>
    <p className="mt-5 text-[26px] font-semibold">$MARK</p>
    <svg viewBox="0 0 200 120" className="mt-3 w-full"><path d="M0 100L30 80 60 90 90 50 120 62 150 25 200 10" stroke="#2BFF88" strokeWidth="3" fill="none" strokeLinejoin="round" /><path d="M0 100L30 80 60 90 90 50 120 62 150 25 200 10V120H0Z" fill="#2BFF88" opacity=".14" /></svg>
    {["Price", "Liquidity", "Holders"].map((k) => (<div key={k} className="mt-2 flex justify-between rounded-lg bg-white/6 px-3 py-3 text-[14px]"><span className="opacity-60">{k}</span><span className="font-mono">— —</span></div>))}
    <p className="mt-4 font-mono text-[10px] opacity-50">SAMPLE DATA</p>
  </div>
);

const Frog = ({ s = 200 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden>
    <ellipse cx="50" cy="62" rx="40" ry="30" fill="#3DBE5B" />
    <circle cx="30" cy="36" r="15" fill="#3DBE5B" /><circle cx="70" cy="36" r="15" fill="#3DBE5B" />
    <circle cx="30" cy="36" r="9" fill="#fff" /><circle cx="70" cy="36" r="9" fill="#fff" />
    <circle cx="32" cy="37" r="4.5" fill="#111" /><circle cx="68" cy="37" r="4.5" fill="#111" />
    <path d="M28 66q22 16 44 0" stroke="#145A26" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  </svg>
);
const PondSite = () => (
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
const PondPhone = () => (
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

const HearthSite = () => (
  <div className="grid size-full grid-cols-[1.2fr_1fr] gap-6 p-7" style={{ background: "#FFEFD9", color: "#4A1D0C" }}>
    <div>
      <b className="text-[18px]">hearth</b>
      <h3 className="mt-6 text-[54px] font-extrabold leading-[0.9] tracking-[-0.05em]">Every holder<br />gets a <span style={{ color: "#E2481D" }}>vote.</span></h3>
      <div className="mt-6 flex gap-2">{["Poll", "Roles", "Events"].map((t, i) => (<span key={t} className="rounded-full px-4 py-1.5 text-[13px] font-semibold" style={i ? { boxShadow: "inset 0 0 0 1.5px #4A1D0C" } : { background: "#4A1D0C", color: "#FFEFD9" }}>{t}</span>))}</div>
    </div>
    <div className="rounded-2xl bg-white p-4 shadow-lg">
      <p className="font-mono text-[10px] uppercase tracking-widest opacity-50">Sample poll</p>
      <p className="mt-2 text-[17px] font-bold leading-tight">Next community event?</p>
      {[["Game night", 70], ["AMA", 45], ["Meme contest", 30]].map(([l, w]) => (<div key={l as string} className="mt-3"><p className="text-[12px]">{l}</p><div className="mt-1 h-3 rounded-full" style={{ background: "#FFEFD9" }}><div className="h-full rounded-full" style={{ width: `${w}%`, background: "#E2481D" }} /></div></div>))}
    </div>
  </div>
);
const HearthPhone = () => (
  <div className="size-full p-4" style={{ background: "#FFEFD9", color: "#4A1D0C" }}>
    <b>hearth</b>
    <p className="mt-5 text-[34px] font-extrabold leading-[0.9] tracking-[-0.04em]">Every holder gets a <span style={{ color: "#E2481D" }}>vote.</span></p>
    <div className="mt-5 rounded-2xl bg-white p-3 shadow-lg"><p className="font-mono text-[9px] uppercase opacity-50">Sample poll</p>{[["Game night", 70], ["AMA", 45]].map(([l, w]) => (<div key={l as string} className="mt-2"><p className="text-[12px]">{l}</p><div className="mt-1 h-2.5 rounded-full" style={{ background: "#FFEFD9" }}><div className="h-full rounded-full" style={{ width: `${w}%`, background: "#E2481D" }} /></div></div>))}</div>
  </div>
);

const ArcadeSite = () => (
  <div className="relative size-full overflow-hidden" style={{ background: "#160A33", color: "#fff" }}>
    <div className="flex items-center justify-between px-6 py-4 font-mono text-[12px] uppercase tracking-widest"><b style={{ color: "#3CF2FF" }}>night arcade</b><span style={{ color: "#FF4FD8" }}>score 0000</span></div>
    <svg viewBox="0 0 640 330" className="w-full">
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 10 }, (_, c) => (<rect key={`${r}-${c}`} x={28 + c * 58} y={20 + r * 26} width="52" height="18" rx="3" fill={["#FF4FD8", "#8C5BFF", "#3CF2FF", "#FFE45C"][r]} opacity={r === 3 && c % 3 === 1 ? 0 : 1} />)))}
      <circle cx="380" cy="220" r="9" fill="#fff" /><path d="M380 220L330 270" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
      <rect x="300" y="290" width="110" height="14" rx="7" fill="#3CF2FF" />
    </svg>
  </div>
);
const ArcadePhone = () => (
  <div className="relative size-full overflow-hidden" style={{ background: "#160A33", color: "#fff" }}>
    <p className="px-4 pt-7 font-mono text-[11px] uppercase tracking-widest" style={{ color: "#3CF2FF" }}>night arcade</p>
    <svg viewBox="0 0 220 300" className="mt-3 w-full">
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => (<rect key={`${r}-${c}`} x={10 + c * 42} y={10 + r * 22} width="38" height="15" rx="3" fill={["#FF4FD8", "#8C5BFF", "#3CF2FF", "#FFE45C"][r]} />)))}
      <circle cx="120" cy="190" r="7" fill="#fff" /><rect x="75" y="262" width="70" height="11" rx="5" fill="#3CF2FF" />
    </svg>
    <p className="absolute inset-x-0 bottom-6 text-center font-mono text-[11px] uppercase tracking-widest" style={{ color: "#FF4FD8" }}>tap to play</p>
  </div>
);

type Entry = { name: string; kind: string; url: string; panel: string; fg: string; site: React.ReactNode; phone: React.ReactNode; dark?: boolean; wide?: boolean };
const ENTRIES: Entry[] = [
  { name: "Mochi Moon", kind: "Memecoin website", url: "mochimoon.example/", panel: "#FF8FB5", fg: "#3b0a1e", site: <MochiSite />, phone: <MochiPhone />, wide: true },
  { name: "Ledger Mark", kind: "Token analytics", url: "ledgermark.example/", panel: "#1f3a2c", fg: "#d6ffe8", site: <LedgerSite />, phone: <LedgerPhone />, dark: true },
  { name: "Pixel Pond", kind: "Meme generator", url: "pixelpond.example/", panel: "#3DBE5B", fg: "#06240e", site: <PondSite />, phone: <PondPhone /> },
  { name: "Hearth", kind: "Community utility", url: "hearth.example/", panel: "#E2481D", fg: "#2a0d03", site: <HearthSite />, phone: <HearthPhone /> },
  { name: "Night Arcade", kind: "Browser game", url: "nightarcade.example/", panel: "#4b2a9a", fg: "#ffffff", site: <ArcadeSite />, phone: <ArcadePhone />, dark: true },
];

function Panel({ e, index }: { e: Entry; index: number }) {
  return (
    <Reveal className={e.wide ? "lg:col-span-2" : ""}>
      <article
        className={`group relative isolate overflow-hidden rounded-2xl ${e.wide ? "aspect-[5/4.6] sm:aspect-[16/8]" : "aspect-[5/4.6]"}`}
        style={{ background: e.panel, color: e.fg }}
      >
        <div className="absolute left-5 top-5 z-10 sm:left-8 sm:top-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-70">0{index + 1} / {e.kind}</p>
          <h3 className={`font-display mt-2 leading-none ${e.wide ? "text-4xl sm:text-6xl" : "text-3xl sm:text-5xl"}`}>{e.name}</h3>
        </div>
        <ExampleTag className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">Example</ExampleTag>
        <div className={`absolute transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 ${e.wide ? "left-[6%] top-[30%] w-[72%] sm:left-[34%] sm:top-[22%] sm:w-[52%]" : "left-[6%] top-[30%] w-[80%]"}`}>
          <Browser url={e.url} dark={e.dark}>{e.site}</Browser>
        </div>
        <div className={`absolute transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-4 ${e.wide ? "right-[4%] top-[48%] w-[28%] sm:right-[8%] sm:top-[40%] sm:w-[17%]" : "right-[4%] top-[52%] w-[28%]"}`}>
          <Phone>{e.phone}</Phone>
        </div>
      </article>
    </Reveal>
  );
}

export function Showcase({ projects, error }: { projects: Project[]; error: string | null }) {
  return (
    <section id="showcase" data-tone="ivory" className="tone-ivory scroll-mt-16">
      <div className="page-grid py-24 lg:py-36">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">03 / What you can make</p>
            <h2 className="display-section mt-5">Built from<br />an <em>idea.</em></h2>
          </div>
          <ExampleTag>Demonstrations · not real launches</ExampleTag>
        </div>
        <div className="mt-14 grid gap-4 lg:grid-cols-2 lg:gap-5">
          {ENTRIES.map((e, i) => (<Panel key={e.name} e={e} index={i} />))}
        </div>

        <div className="mt-20 border-t border-hairline pt-8">
          <div className="flex items-end justify-between gap-4">
            <p className="eyebrow">Published on Foundry</p>
            <Link href="/explore" className="inline-flex items-center gap-1 text-sm underline decoration-charcoal/30 underline-offset-4 hover:decoration-charcoal">
              Full directory <ArrowUpRight className="size-4" />
            </Link>
          </div>
          {error ? <p className="mt-6 text-sm text-destructive">{error}</p> : null}
          {!error && projects.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">No projects published yet. A draft is not listed until its owner publishes it.</p>
          ) : (
            <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link href={`/p/${project.slug}`} className="grid items-baseline gap-2 py-5 transition-colors hover:bg-charcoal/[0.03] sm:grid-cols-[1fr_160px_160px]">
                    <span className="font-display text-3xl leading-none">
                      {project.brand?.name} <span className="font-mono text-sm text-muted-foreground">${project.brand?.ticker}</span>
                    </span>
                    <span className="text-sm text-muted-foreground">{project.utility}</span>
                    <span className="text-sm text-muted-foreground">{project.launch.mint ? "Deployed" : "Site only"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
