import { CinematicMedia } from "@/components/foundry/cinematic-media";

/**
 * Fixed cinematic atmosphere behind the workshop (slot "workshop" in src/lib/media.ts).
 * Darkened with a vignette and scrims so panels on top stay readable; pointer-events off.
 */
export function WorkshopBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-carbon">
      <CinematicMedia slot="workshop" priority className="scale-[1.04] brightness-[1.25] saturate-[1.15]" />
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_45%,transparent_0%,rgb(17_18_16/0.05)_55%,rgb(17_18_16/0.5)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-carbon/15 via-transparent to-carbon/40" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[radial-gradient(60%_100%_at_50%_100%,rgb(255_81_0/0.14),transparent)]" />
      <div className="absolute inset-0 opacity-[0.02] [background-image:repeating-linear-gradient(0deg,#fff_0_1px,transparent_1px_3px)]" />
    </div>
  );
}
