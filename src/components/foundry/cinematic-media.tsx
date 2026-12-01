"use client";

import { useEffect, useRef } from "react";
import { MEDIA, type MediaSlotName } from "@/lib/media";

/** Visitors who must keep the still: reduced motion or Save-Data / 2g. (No width gate: phones get the small encode.) */
function motionBlocked(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!(c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g");
}

/**
 * One cinematic slot from src/lib/media.ts: the still (avif/webp) is always rendered as the base; if the slot
 * has a video, a muted looping autoplay video (server-rendered, poster = still) is layered above it. Reduced-motion
 * / Save-Data visitors keep the still.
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
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !video) return;

    if (motionBlocked()) {
      // keep the still: drop the video (its poster is the same still)
      el.pause();
      el.removeAttribute("autoplay");
      el.querySelectorAll("source").forEach((x) => x.remove());
      el.removeAttribute("src");
      el.load();
      return;
    }

    // <source media> is not honoured by every browser, so make sure phones end up on the small encode
    const want = window.matchMedia("(max-width: 767px)").matches ? video.srcMobile : video.src;
    if (!(el.currentSrc || "").endsWith(want)) {
      el.querySelectorAll("source").forEach((x) => x.remove());
      el.src = want;
      el.load();
    }
    el.muted = true;

    const play = () => {
      if (el.paused && document.visibilityState !== "hidden") el.play().catch(() => undefined);
    };
    const onVis = () => document.visibilityState === "visible" && play();
    const onPause = () => window.setTimeout(play, 300);

    play();
    el.addEventListener("canplay", play);
    el.addEventListener("loadeddata", play);
    el.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointerdown", play, { once: true, passive: true });
    window.addEventListener("touchstart", play, { once: true, passive: true });

    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && play(), { rootMargin: "200px" });
      io.observe(el);
    }
    return () => {
      el.removeEventListener("canplay", play);
      el.removeEventListener("loadeddata", play);
      el.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("touchstart", play);
      io?.disconnect();
    };
  }, [video]);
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
      {video && (
        <video
          ref={ref}
          poster={video.poster}
          muted
          loop
          autoPlay
          playsInline
          webkit-playsinline=""
          preload="auto"
          aria-hidden
          tabIndex={-1}
          className={`${sizing} pointer-events-none motion-reduce:hidden ${className}`}
          style={{ ...pos, ...style }}
        >
          <source src={video.srcMobile} type="video/mp4" media="(max-width: 767px)" />
          <source src={video.src} type="video/mp4" />
        </video>
      )}
    </>
  );
}
