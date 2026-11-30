"use client";

import { useEffect, useRef, useState } from "react";
import { FOUNDRY_MEDIA, type MediaSlot, type MediaSource } from "@/lib/media";

const IMAGE = /\.(jpe?g|png|webp|avif|svg)$/i;

type Props = {
  /** Named slot from src/lib/media.ts. */
  slot?: MediaSlot;
  /** Or pass a source directly (overrides the slot). */
  media?: MediaSource;
  /** Code-built scene. Always rendered by default; stays underneath media until it is ready. */
  fallback: React.ReactNode;
  className?: string;
};

/**
 * One prop swaps a code scene for rendered media:
 *   <FoundryMedia slot="hero" fallback={<HeroScene />} />
 * With no configured source (default) it renders only the fallback.
 */
export function FoundryMedia({ slot, media, fallback, className = "" }: Props) {
  const source = media !== undefined ? media : slot ? FOUNDRY_MEDIA[slot] : null;
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setStill(Boolean(reduce || save));
  }, []);

  const isImage = source ? IMAGE.test(source.src) : false;
  // reduced-motion / save-data users never load the video; without a poster they keep the code scene
  if (!source || (still && !isImage && !source.poster)) return <div className={className}>{fallback}</div>;
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0" aria-hidden={ready}>{fallback}</div>
      {isImage || still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={isImage ? source.src : (source.poster ?? "")}
          alt=""
          onLoad={() => setReady(true)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      ) : (
        <video
          ref={video}
          src={source.src}
          poster={source.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onPlaying={() => setReady(true)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
