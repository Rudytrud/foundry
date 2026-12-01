"use client";

import { useEffect, useRef, useState } from "react";
import { MEDIA, type MediaSlotName } from "@/lib/media";

/** True when a looping video is acceptable for this visitor. */
function canPlayVideo(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.matchMedia("(min-width: 768px)").matches) return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g") return false;
  return true;
}

/**
 * One cinematic slot from src/lib/media.ts: the still (avif/webp) is always rendered; if the slot has a
 * video and the visitor allows motion, a muted looping video fades in over it on its first frame.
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
  const { image, video } = MEDIA[slot];
  const [allow, setAllow] = useState(false);
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);

  // Only attach the video once the slot is near the viewport (and motion/size/data rules allow it).
  useEffect(() => {
    if (!video || !canPlayVideo()) return;
    const el = anchor.current;
    if (!el || typeof IntersectionObserver === "undefined") return setAllow(true);
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setAllow(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [video]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.readyState >= 2) setReady(true);
    el.play().catch(() => undefined);
  }, [allow]);

  const cover = fit === "cover";
  const sizing = cover ? "absolute inset-0 size-full object-cover" : "w-full max-w-none";
  const pos = cover && image.position ? { objectPosition: image.position } : undefined;

  return (
    <>
      <span ref={anchor} aria-hidden className="pointer-events-none absolute inset-0 -z-10" />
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
      {video && allow && (
        <video
          ref={ref}
          src={video.src}
          poster={video.poster}
          muted
          loop
          autoPlay
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          onLoadedData={() => setReady(true)}
          className={`${sizing} pointer-events-none transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"} ${className}`}
          style={{ ...pos, ...style }}
          />
      )}
    </>
  );
}
