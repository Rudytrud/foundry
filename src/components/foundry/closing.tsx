import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FoundryMedia } from "@/components/foundry/media";
import { FinishedCasting } from "@/components/foundry/station-scenes";

/** Closing CTA: the finished casting from the last station, same room and light as the hero. */
export function Closing() {
  return (
    <section data-tone="charcoal" className="tone-charcoal carbon-surface relative isolate overflow-hidden border-t border-ash/12">
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_30%)]">
        <FoundryMedia slot="closing" fallback={<FinishedCasting />} className="absolute inset-0" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(17_18_16/0.85),rgb(17_18_16/0.2)_55%,transparent)]" />
      <div className="page-grid relative flex min-h-[78svh] flex-col justify-end py-[var(--section-y)]">
        <p className="eyebrow flex items-center gap-3 !text-ash/70"><span className="inline-block size-1.5 bg-molten" />05 — Launch</p>
        <h2 className="display-hero mt-6 text-ash">
          Your idea
          <br />
          <span className="molten-text">is next.</span>
        </h2>
        <p className="mt-6 max-w-md text-lg text-ash/75">Enter the Foundry.</p>
        <div>
          <Link
            href="/build"
            className="mt-9 inline-flex h-14 items-center gap-2 rounded-md bg-molten px-8 text-base font-semibold text-carbon shadow-[0_24px_60px_-20px_rgb(255_81_0/0.7)] transition-[filter,transform] hover:brightness-110 active:translate-y-px"
          >
            Start forging <ArrowRight className="size-5" strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    </section>
  );
}
