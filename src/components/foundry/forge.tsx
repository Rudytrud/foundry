import type { LucideIcon } from "lucide-react";
import { Code, FileText, Image as ImageIcon, Rocket, ShieldCheck, Tag } from "lucide-react";
import { Art } from "@/components/foundry/art";

/**
 * Visual order follows the approved mockup (Brand, Content, Design, Build, Validation, Launch).
 * This is presentation only; the backend run order stays AGENT_ORDER in src/lib/projects/model.ts.
 * x/y = centre of each machine window in forge-stations.png, as % of the (cropped) art box.
 */
const STATIONS: { n: string; name: string; Icon: LucideIcon; x: number; y: number }[] = [
  { n: "01", name: "Brand", Icon: Tag, x: 18.6, y: 55.7 },
  { n: "02", name: "Content", Icon: FileText, x: 38.9, y: 56 },
  { n: "03", name: "Design", Icon: ImageIcon, x: 55.5, y: 56.7 },
  { n: "04", name: "Build", Icon: Code, x: 69.8, y: 57.1 },
  { n: "05", name: "Validation", Icon: ShieldCheck, x: 82, y: 57.3 },
  { n: "06", name: "Launch", Icon: Rocket, x: 93, y: 57.3 },
];

const CROP_TOP = 100; // px of the 941px-tall source cropped off the top
const CROP_H = 700; // px of source height shown

/** 02 — The Forge. forge-stations.png is the machinery; the six labels are real HTML on the machine windows. */
export function Forge() {
  return (
    <section id="forge" data-tone="charcoal" className="tone-charcoal relative scroll-mt-[var(--nav-h)] overflow-hidden border-t border-ash/10 bg-carbon">
      <div className="page-grid relative pt-[var(--section-y)] pb-12 lg:min-h-[34rem] lg:py-0">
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

        {/* small screens: the line scrolls sideways (full bleed). lg: it sits right of the copy. */}
        <div
          className="forge-scroll -mx-[var(--gutter)] mt-8 overflow-x-auto overscroll-x-contain pb-3 lg:absolute lg:top-1/2 lg:right-0 lg:mx-0 lg:mt-0 lg:w-[72%] lg:-translate-y-1/2 lg:overflow-visible lg:pb-0"
          aria-label="The six stations of the forge"
        >
          <div className="relative w-[900px] [container-type:inline-size] max-lg:mx-[var(--gutter)] lg:w-full" style={{ aspectRatio: `1672 / ${CROP_H}` }}>
            <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_97%,transparent),linear-gradient(to_bottom,transparent,#000_9%,#000_91%,transparent)] [mask-composite:intersect]">
              <Art
                name="forge-stations"
                alt="Six connected industrial machines on a production line"
                className="absolute left-0 w-full max-w-none"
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
        <p className="eyebrow mt-3 lg:hidden">Swipe along the line →</p>
      </div>
    </section>
  );
}
