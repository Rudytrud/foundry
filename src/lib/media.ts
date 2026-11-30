/**
 * Foundry media slots.
 *
 * Every cinematic visual on the site is built in code by default (src/components/foundry/*).
 * To replace one with a rendered image or a video loop, drop the file in /public/media and set the
 * path here — nothing else changes. `null` = use the code-built scene.
 *
 *   hero: { src: "/media/hero.mp4", poster: "/media/hero.jpg" }
 *
 * Video: muted, looping, playsInline, autoplay; the code scene stays underneath until the first frame
 * plays (and is kept for reduced-motion / save-data users, who get the poster instead).
 * Image: any path ending in .jpg/.jpeg/.png/.webp/.avif/.svg.
 */
export type MediaSource = { src: string; poster?: string } | null;

export const MEDIA_SLOTS = [
  "hero",
  "brand",
  "design",
  "build",
  "content",
  "validation",
  "launch",
  "closing",
] as const;
export type MediaSlot = (typeof MEDIA_SLOTS)[number];

export const FOUNDRY_MEDIA: Record<MediaSlot, MediaSource> = {
  hero: null,
  // production-line stations, in real agent order (src/lib/projects/model.ts AGENT_ORDER)
  brand: null,
  design: null,
  build: null,
  content: null,
  validation: null,
  launch: null,
  // closing finished-casting shot
  closing: null,
};
