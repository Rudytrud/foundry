/** Cinematic media slots (frontend config only): stills only. */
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
};

const still = (name: string, position?: string): MediaSlot["image"] => ({
  avif: `/media/${name}.avif`,
  webp: `/media/${name}.webp`,
  webp900: `/media/${name}-900.webp`,
  width: 1672,
  height: 941,
  position,
});

export const MEDIA: Record<MediaSlotName, MediaSlot> = {
  hero: { image: still("hero-pour", "72% 50%") },
  forge: { image: still("forge-stations") },
  assembly: { image: still("assembly-platform") },
  closing: { image: still("closing-ingot", "30% 60%") },
  workshop: { image: still("forge-stations", "50% 40%") },
};
