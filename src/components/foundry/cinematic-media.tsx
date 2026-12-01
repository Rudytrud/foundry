import { MEDIA, type MediaSlotName } from "@/lib/media";

/**
 * One cinematic slot from src/lib/media.ts: the still (avif/webp).
 * `fit="cover"` fills the parent (absolute, object-cover). `fit="natural"` keeps the image's own
 * aspect ratio and width (parent crops/positions it via className/style).
 */
export function CinematicMedia({
  slot,
  alt = "",
  priority = false,
  fit = "cover",
  className = "",
  style,
}: {
  slot: MediaSlotName;
  alt?: string;
  priority?: boolean;
  fit?: "cover" | "natural";
  className?: string;
  style?: React.CSSProperties;
}) {
  const { image } = MEDIA[slot];
  const cover = fit === "cover";
  const sizing = cover ? "absolute inset-0 size-full object-cover" : "w-full max-w-none";
  const pos = cover && image.position ? { objectPosition: image.position } : undefined;

  return (
    <>
      <picture>
        {image.avif && <source type="image/avif" srcSet={image.avif} media="(min-width: 900px)" />}
        <source
          type="image/webp"
          srcSet={image.webp900 ? `${image.webp900} 900w, ${image.webp} ${image.width}w` : image.webp}
          sizes="100vw"
        />
        <img
          src={image.webp}
          alt={alt}
          width={image.width}
          height={image.height}
          decoding={priority ? "sync" : "async"}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className={`${sizing} ${className}`}
          style={{ ...pos, ...style }}
        />
      </picture>
    </>
  );
}
