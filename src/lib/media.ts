/**
 * Cinematic media slots (frontend config only).
 *
 * HOW TO DROP IN A VIDEO
 * 1. Put the files in /public/media/, e.g. forge-loop.mp4 (H.264, muted-friendly, ~6-12s seamless loop,
 *    ideally < 4 MB) and a poster frame forge-loop-poster.webp (same framing as the still).
 * 2. In the slot below, set:   video: { src: "/media/forge-loop.mp4", poster: "/media/forge-loop-poster.webp" }
 * 3. That is all. <CinematicMedia slot="forge" /> keeps the still as the base layer and fades the video
 *    in over it on the first frame. It never loads or plays the video when the visitor prefers reduced
 *    motion or Save-Data, or is on a 2g/slow-2g connection; those visitors keep the still.
 * Leave `video: null` to stay on the still. Nothing else in the code needs to change.
 */
export type MediaSlotName = "hero" | "forge" | "assembly" | "closing" | "workshop";

export type MediaSlot = {
  image: {
    avif?: string;
    webp: string;
    /** 900px-wide webp for small screens */
    webp900?: string;
    width: number;
    height: number;
    /** CSS object-position for the cover crop */
    position?: string;
  };
  video?: { src: string; srcMobile: string; poster: string } | null;
};

const still = (name: string, position?: string): MediaSlot["image"] => ({
  avif: `/media/${name}.avif`,
  webp: `/media/${name}.webp`,
  webp900: `/media/${name}-900.webp`,
  width: 1672,
  height: 941,
  position,
});

/** 8s seamless (1440w desktop + 720w -m mobile) H.264 loops rendered from the stills (see notes); poster = the matching still. */
const loop = (name: string, poster: string) => ({ src: `/media/loops/${name}.mp4`, srcMobile: `/media/loops/${name}-m.mp4`, poster: `/media/${poster}.webp` });

export const MEDIA: Record<MediaSlotName, MediaSlot> = {
  hero: { image: still("hero-pour", "72% 50%"), video: loop("hero", "hero-pour") },
  forge: { image: still("forge-stations"), video: loop("forge", "forge-stations") },
  assembly: { image: still("assembly-platform"), video: loop("assembly", "assembly-platform") },
  closing: { image: still("closing-ingot", "30% 60%"), video: loop("closing", "closing-ingot") },
  workshop: { image: still("forge-stations", "50% 40%"), video: loop("workshop", "forge-stations") },
};
