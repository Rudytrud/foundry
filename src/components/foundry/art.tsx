/** Supplied cinematic art (public/media). avif → webp, with a 900px webp for small screens. Static; this is also the reduced-motion baseline. */
export function Art({
  name,
  alt = "",
  priority = false,
  className = "",
  style,
}: {
  name: "hero-pour" | "forge-stations" | "assembly-platform" | "closing-ingot";
  alt?: string;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/media/${name}.avif`} media="(min-width: 900px)" />
      <source type="image/webp" srcSet={`/media/${name}-900.webp 900w, /media/${name}.webp 1672w`} sizes="100vw" />
      <img
        src={`/media/${name}.webp`}
        alt={alt}
        width={1672}
        height={941}
        decoding={priority ? "sync" : "async"}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={className}
        style={style}
      />
    </picture>
  );
}
