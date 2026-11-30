import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Art } from "@/components/foundry/art";

/** Closing: closing-ingot.png left, copy and the orange CTA right. */
export function Closing() {
  return (
    <section data-tone="charcoal" className="tone-charcoal relative isolate overflow-hidden border-t border-ash/10 bg-carbon">
      <div aria-hidden className="absolute inset-y-0 left-0 -z-10 w-full max-lg:h-[22rem] max-lg:bottom-auto lg:w-[62%]">
        <Art name="closing-ingot" className="size-full object-cover object-[30%_60%]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_55%,#111210_100%)] max-lg:bg-[linear-gradient(180deg,transparent_50%,#111210_100%)]" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-carbon to-transparent" />
      </div>
      <div className="page-grid grid min-h-[30rem] items-center lg:min-h-[34rem] lg:grid-cols-[1fr_1fr]">
        <div className="max-lg:h-[16rem] lg:order-none" aria-hidden />
        <div className="py-14 text-center lg:py-20">
          <h2 className="display-section !text-[clamp(2.4rem,4.4vw,4.2rem)]">Your idea is next.</h2>
          <p className="mt-4 text-lg text-ash/85">Enter the Foundry.</p>
          <Link href="/build" className="btn-molten mt-8 h-14 px-9 text-base shadow-[0_24px_60px_-20px_rgb(255_81_0/0.7)]">
            Start Forging <ArrowUpRight className="size-4" strokeWidth={2.4} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
