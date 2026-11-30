import { Reveal } from "@/components/reveal";
import { LogoMark } from "@/components/logo";

const CHIPS = ["#FF5500", "#F5F1E9", "#A5A5A5", "#FF8A3D", "#F5F1E9", "#FF5500"];
const FROM: [string, string, string][] = [["-60px", "-40px", "-20deg"], ["60px", "-50px", "15deg"], ["-70px", "10px", "10deg"], ["70px", "20px", "-14deg"], ["-50px", "60px", "20deg"], ["50px", "70px", "-10deg"]];

export function HowItWorks() {
  return (
    <section id="how-it-works" data-tone="charcoal" className="tone-charcoal scroll-mt-16 border-t border-hairline">
      <div className="page-grid py-24 lg:py-36">
        <p className="eyebrow">04 / How it works</p>
        <h2 className="display-section mt-5">Imagine. Build. <em>Launch.</em></h2>

        <div className="mt-14 grid gap-4 lg:grid-cols-3 lg:gap-5">
          {/* 01 Imagine */}
          <Reveal>
            <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl bg-orange p-6 text-charcoal">
              <p className="font-mono text-xs tracking-[0.14em]">01</p>
              <div className="rounded-xl bg-charcoal p-4 text-ivory shadow-2xl">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ivory/50">Your prompt</p>
                <p className="mt-3 text-lg leading-snug">
                  <span className="hw-type">A frog token with a meme generator</span>
                  <span className="ml-0.5 inline-block h-5 w-[2px] translate-y-1 animate-pulse bg-orange" />
                </p>
                <div className="mt-4 flex justify-end"><span className="rounded-md bg-orange px-3 py-1.5 text-xs font-semibold text-charcoal">Start building</span></div>
              </div>
              <h3 className="font-display text-6xl leading-none">Imagine</h3>
            </div>
          </Reveal>

          {/* 02 Build */}
          <Reveal delay={0.08}>
            <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl bg-ivory p-6 text-charcoal">
              <p className="font-mono text-xs tracking-[0.14em]">02</p>
              <div className="relative mx-auto grid w-48 grid-cols-2 gap-2.5" aria-hidden>
                {CHIPS.map((c, i) => (
                  <i
                    key={i}
                    className="hw-chip aspect-[4/3] rounded-lg shadow-[0_10px_20px_-8px_rgba(0,0,0,0.5)] ring-1 ring-black/10"
                    style={{ background: i % 3 === 2 ? "linear-gradient(135deg,#f4f4f4,#8f8f8f 55%,#d8d8d8)" : c, ["--i" as string]: i, ["--dx" as string]: FROM[i]![0], ["--dy" as string]: FROM[i]![1], ["--r" as string]: FROM[i]![2] }}
                  />
                ))}
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-charcoal p-2"><LogoMark className="size-6" tone="orange" /></span>
              </div>
              <h3 className="font-display text-6xl leading-none">Build</h3>
            </div>
          </Reveal>

          {/* 03 Launch */}
          <Reveal delay={0.16}>
            <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl bg-[#d7d7d7] p-6 text-charcoal">
              <p className="font-mono text-xs tracking-[0.14em]">03</p>
              <div className="rounded-xl bg-charcoal p-4 text-ivory shadow-2xl">
                {["Review your project", "Publish the site", "Approve in your wallet"].map((t, i) => (
                  <div key={t} className="hw-tick flex items-center gap-3 border-b border-ivory/10 py-2.5 text-sm last:border-0" style={{ ["--i" as string]: i }}>
                    <span className="grid size-5 place-items-center rounded-full bg-orange text-[11px] font-bold text-charcoal">{i + 1}</span>{t}
                  </div>
                ))}
                <span className="hw-pulse mt-3 block rounded-md bg-orange py-2 text-center text-xs font-semibold text-charcoal">Phantom / Solflare</span>
              </div>
              <h3 className="font-display text-6xl leading-none">Launch</h3>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
