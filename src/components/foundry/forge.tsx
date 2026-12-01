import type { LucideIcon } from "lucide-react";
import { Code, FileText, Image as ImageIcon, Rocket, ShieldCheck, Tag } from "lucide-react";
import { CinematicMedia } from "@/components/foundry/cinematic-media";
import { LogoMark } from "@/components/logo";

/**
 * Visual order follows the approved mockup (Brand, Content, Design, Build, Validation, Launch).
 * This is presentation only; the backend run order stays AGENT_ORDER in src/lib/projects/model.ts.
 * x/y = centre of each machine window in forge-stations.png, as % of the (cropped) art box.
 */
const STATIONS: { n: string; name: string; role: string; Icon: LucideIcon; x: number; y: number }[] = [
  { n: "01", name: "Brand", role: "Names the project and sets its ticker, tagline and palette.", Icon: Tag, x: 18.6, y: 55.7 },
  { n: "02", name: "Content", role: "Writes the X bio, introduction post and announcement.", Icon: FileText, x: 38.9, y: 56 },
  { n: "03", name: "Design", role: "Sets the editorial layout from the brand palette.", Icon: ImageIcon, x: 55.5, y: 56.7 },
  { n: "04", name: "Build", role: "Configures the utility template: analytics, meme or arcade.", Icon: Code, x: 69.8, y: 57.1 },
  { n: "05", name: "Validation", role: "Checks identity, links and supply before anything is signed.", Icon: ShieldCheck, x: 82, y: 57.3 },
  { n: "06", name: "Launch", role: "Prepares the wallet-signed Token-2022 mint.", Icon: Rocket, x: 93, y: 57.3 },
];

const CROP_TOP = 100; // px of the 941px-tall source cropped off the top
const CROP_H = 700; // px of source height shown

/** 02 — The Forge. forge-stations.png is the machinery; the six labels are real HTML on the machine windows. */
export function Forge() {
  return (
    <section id="forge" data-tone="charcoal" className="tone-charcoal relative scroll-mt-[var(--nav-h)] overflow-hidden border-t border-ash/10 bg-carbon">
      <div className="page-grid relative pt-[var(--section-y)] max-lg:pb-6 lg:min-h-[34rem] lg:py-0">
        <div className="relative z-10 lg:absolute lg:top-1/2 lg:left-[var(--gutter)] lg:-translate-y-1/2">
          <p className="kicker">02 / The Forge</p>
          <h2 className="display-section mt-5 whitespace-nowrap">
            Ideas in.
            <br />
            Projects out.
          </h2>
          <p className="mt-5 max-w-[19rem] text-base leading-relaxed text-ash/80">
            Six specialized AI agents work together to transform your idea into a complete, launch-ready project.
          </p>
        </div>

        {/* lg+: the line sits right of the copy, labels on the machine windows */}
        <div
          className="absolute top-1/2 right-0 hidden w-[72%] -translate-y-1/2 lg:block"
          aria-label="The six stations of the forge"
        >
          <div className="relative w-full [container-type:inline-size]" style={{ aspectRatio: `1672 / ${CROP_H}` }}>
            <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_97%,transparent),linear-gradient(to_bottom,transparent,#000_9%,#000_91%,transparent)] [mask-composite:intersect]">
              <CinematicMedia
                slot="forge"
                fit="natural"
                alt="Six connected industrial machines on a production line"
                className="absolute left-0"
                style={{ top: `-${(CROP_TOP / CROP_H) * 100}%` }}
              />
            </div>
            <ol className="absolute inset-0 m-0 list-none p-0">
              {STATIONS.map(({ n, name, Icon, x, y }, i) => (
                <li key={n} className="station" style={{ left: `${x}%`, top: `${y}%`, "--i": i } as React.CSSProperties}>
                  <span aria-hidden className="station-glow" />
                  <Icon className="station-icon" strokeWidth={1.6} aria-hidden />
                  <span className="station-label">
                    <span className="text-ash/70">{n}</span> {name}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* < lg: full-bleed cropped environment + instrument-panel station list (no sideways scrolling) */}
      <div className="relative lg:hidden">
        <div className="relative -mt-6 h-[26rem] overflow-hidden sm:h-[30rem]">
          <CinematicMedia slot="forge" alt="Six connected industrial machines on a production line" className="!object-[60%_60%] sm:!object-[50%_62%]" />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_58%,transparent_35%,rgb(17_18_16/0.7)_100%)]" />
          <div aria-hidden className="absolute inset-0 bg-carbon/25" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-carbon via-carbon/60 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-carbon via-carbon/85 to-transparent" />
          <div className="page-grid absolute inset-x-0 top-12 flex items-center justify-between">
            <span className="font-mono text-[0.6875rem] tracking-[0.2em] text-ash/80 uppercase tabular-nums">Line 01 · 06 stations</span>
            <span aria-hidden className="h-px w-16 bg-gradient-to-r from-molten to-transparent" />
          </div>
        </div>

        <div className="page-grid relative -mt-28 pb-[var(--section-y)] sm:-mt-32">
          <div className="relative overflow-hidden rounded-xl border border-ash/12 bg-carbon/80 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-md">
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-molten/80 via-molten/20 to-transparent" />
            <LogoMark className="pointer-events-none absolute -top-5 -right-5 h-36 w-auto opacity-[0.06]" />
            <div className="flex items-center justify-between px-5 pt-5 pb-4 sm:px-7">
              <p className="kicker">Production line</p>
              <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-ash/60 uppercase tabular-nums">06 / 06</p>
            </div>
            <ol className="forge-rail m-0 grid list-none p-0 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-3" aria-label="The six stations of the forge">
              {STATIONS.map(({ n, name, role, Icon }, i) => (
                <li key={n} className="forge-rail-row" style={{ "--i": i } as React.CSSProperties}>
                  <span aria-hidden className="forge-rail-seg" />
                  <span className="forge-rail-node">
                    <Icon className="size-[1.1rem]" strokeWidth={1.6} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[1.05rem] leading-tight font-semibold tracking-tight text-ash">{name}</p>
                      <p className="font-mono text-xs tracking-[0.12em] text-molten tabular-nums">{n}</p>
                    </div>
                    <p className="mt-1.5 text-[0.8125rem] leading-snug text-ash/70">{role}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
