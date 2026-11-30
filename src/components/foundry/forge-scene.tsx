"use client";

import { useEffect, useRef, useState } from "react";
import { FRAG, VERT } from "@/components/foundry/forge-shader";

/** Static, server-rendered stand-in: the same composition as a CSS/SVG still. Always sits under the canvas. */
export function ForgeStill() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-carbon">
      <svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id="fs-glow" cx="50%" cy="62%" r="55%">
            <stop offset="0" stopColor="#FF5100" stopOpacity="0.55" />
            <stop offset="0.45" stopColor="#FF5100" stopOpacity="0.12" />
            <stop offset="1" stopColor="#111210" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fs-stream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFAD42" />
            <stop offset="0.6" stopColor="#FF6A10" />
            <stop offset="1" stopColor="#FFD59A" />
          </linearGradient>
          <linearGradient id="fs-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c2e2d" />
            <stop offset="1" stopColor="#141514" />
          </linearGradient>
          <linearGradient id="fs-beam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E8E4DC" stopOpacity="0.14" />
            <stop offset="1" stopColor="#E8E4DC" stopOpacity="0" />
          </linearGradient>
          <filter id="fs-blur"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <rect width="600" height="720" fill="#111210" />
        <polygon points="0,0 190,0 520,720 250,720" fill="url(#fs-beam)" />
        <rect width="600" height="720" fill="url(#fs-glow)" />
        {/* gantry arm + ladle */}
        <rect x="372" y="0" width="30" height="220" fill="url(#fs-steel)" />
        <g transform="rotate(26 330 250)">
          <rect x="190" y="205" width="270" height="95" rx="26" fill="url(#fs-steel)" />
        </g>
        {/* bench */}
        <rect y="568" width="600" height="152" fill="#171817" />
        <ellipse cx="292" cy="590" rx="150" ry="20" fill="#FF5100" opacity="0.4" filter="url(#fs-blur)" />
        {/* stream */}
        <rect x="270" y="190" width="20" height="298" rx="9" fill="#FF5100" opacity="0.45" filter="url(#fs-blur)" />
        <path d="M279 188 C 276 260 270 400 268 484 H 286 C 286 400 286 260 290 188 Z" fill="url(#fs-stream)" />
        {/* mold */}
        <rect x="104" y="468" width="384" height="104" rx="6" fill="url(#fs-steel)" />
        <rect x="118" y="498" width="356" height="2" fill="#FF8A3D" opacity="0.8" />
        <polygon points="132,468 462,468 452,448 142,448" fill="#2d2f2e" />
        <ellipse cx="280" cy="458" rx="28" ry="7" fill="#FFAD42" />
        <circle cx="290" cy="470" r="46" fill="#FF5100" opacity="0.35" filter="url(#fs-blur)" />
      </svg>
      <div className="heat-pulse absolute inset-0 bg-[radial-gradient(40%_30%_at_48%_64%,rgb(255_81_0/0.28),transparent_70%)]" />
    </div>
  );
}

type Mode = "idle" | "live" | "frame" | "off";

/**
 * Hero canvas. Desktop: live shader, paused off-screen/hidden tab, resolution steps down if frames run long.
 * Mobile, low-power, save-data, reduced-motion: one rendered frame of the same scene (no loop).
 * No WebGL / context lost: the CSS/SVG still underneath stays visible.
 */
export function ForgeScene({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("idle");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) {
      setMode("off");
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const small = window.matchMedia("(max-width: 899px)").matches || window.matchMedia("(pointer: coarse)").matches;
    const weak = (navigator.hardwareConcurrency ?? 8) <= 3 || (nav.deviceMemory ?? 8) <= 2;
    const animated = !(reduce || small || weak || nav.connection?.saveData);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      setMode("off");
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setMode("off");
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");

    let quality = 1; // resolution multiplier, stepped down if the GPU struggles
    const maxDpr = 1.5;
    const STILL_TIME = 4.3;
    let raf = 0;
    let visible = true;
    let frames = 0;
    let acc = 0;
    let last = 0;
    const t0 = performance.now();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * quality;
      const w = Math.max(2, Math.round(r.width * dpr));
      const h = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    const draw = (t: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (last) {
        acc += now - last;
        frames++;
        if (frames === 40) {
          const avg = acc / frames;
          if (avg > 26 && quality > 0.55) {
            quality = quality > 0.8 ? 0.75 : 0.55;
            resize();
          }
          frames = 0;
          acc = 0;
        }
      }
      last = now;
      draw((now - t0) / 1000 + 2);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && animated) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    draw(animated ? 2 : STILL_TIME);
    setMode(animated ? "live" : "frame");

    const ro = new ResizeObserver(() => {
      resize();
      draw(animated ? (performance.now() - t0) / 1000 + 2 : STILL_TIME);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const vis = () => (document.hidden ? undefined : start());
    document.addEventListener("visibilitychange", vis);
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      setMode("off");
    };
    canvas.addEventListener("webglcontextlost", lost);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`size-full transition-opacity duration-1000 ${mode === "live" || mode === "frame" ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
