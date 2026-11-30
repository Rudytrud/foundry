"use client";

import { useRef, useState } from "react";
import type { Project } from "@/lib/projects/model";

const layouts = ["poster", "caption", "split"] as const;

export function MemeStudio({ project }: { project: Project }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<(typeof layouts)[number]>("poster");
  const [line, setLine] = useState(project.brand?.tagline || project.brand?.name || "");
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const accent = "#C2410C";
    context.fillStyle = "#F4F2EE";
    context.fillRect(0, 0, 800, 800);
    if (image) {
      const height = layout === "caption" ? 560 : 800;
      context.drawImage(image, 0, 0, 800, height);
    } else {
      context.fillStyle = accent;
      context.fillRect(layout === "split" ? 0 : 80, layout === "split" ? 80 : 80, layout === "split" ? 360 : 160, 160);
    }
    context.fillStyle = layout === "caption" ? "#0E0E0C" : "rgba(244,242,238,0.92)";
    if (layout === "caption") context.fillRect(0, 600, 800, 200);
    context.fillStyle = "#0E0E0C";
    context.font = '600 42px "Inter Tight", Inter, sans-serif';
    const text = line || project.brand?.ticker || "Foundry";
    wrap(context, text, layout === "split" ? 420 : 48, layout === "caption" ? 660 : layout === "split" ? 120 : 640, 700);
  }

  function exportPng() {
    draw();
    const url = canvasRef.current?.toDataURL("image/png");
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.slug}-meme.png`;
    link.click();
  }

  const field = "h-11 w-full rounded-[10px] border border-current/25 bg-transparent px-3.5 text-sm outline-none focus-visible:border-current";
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <p className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase opacity-70">[Utility] Meme studio</p>
        <h2 className="mt-3 font-display text-4xl leading-none">Meme studio</h2>
        <p className="mt-3 max-w-md text-sm opacity-70">Original layouts only. Upload your own image. Nothing here is a licensed meme template.</p>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Layout">
          {layouts.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={layout === item}
              onClick={() => setLayout(item)}
              className="h-9 rounded-full border border-current/30 px-4 text-sm capitalize transition-colors"
              style={layout === item ? { background: "var(--pf)", color: "var(--pb)" } : undefined}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="mt-5 grid gap-2 text-sm font-medium">
          Line
          <input value={line} onChange={(event) => setLine(event.target.value.slice(0, 80))} className={field} />
        </label>
        <label className="mt-4 grid gap-2 text-sm font-medium">
          Image
          <input
            type="file"
            accept="image/*"
            className="block text-sm file:mr-3 file:h-9 file:rounded-full file:border file:border-current/30 file:bg-transparent file:px-4 file:text-sm"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const url = URL.createObjectURL(file);
              const next = new Image();
              next.onload = () => setImage(next);
              next.src = url;
            }}
          />
        </label>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={draw} className="h-10 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-85" style={{ background: "var(--pf)", color: "var(--pb)" }}>
            Preview
          </button>
          <button type="button" onClick={exportPng} className="h-10 rounded-full border border-current/40 px-5 text-sm font-medium transition-colors hover:border-current">
            Export PNG
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} width={800} height={800} aria-label="Meme preview" className="w-full max-w-md rounded-lg border border-current/15" />
    </div>
  );
}

function wrap(context: CanvasRenderingContext2D, text: string, x: number, y: number, max: number) {
  const words = text.split(" ");
  let line = "";
  let top = y;
  for (const word of words) {
    const trial = `${line}${word} `;
    if (context.measureText(trial).width > max) {
      context.fillText(line, x, top);
      line = `${word} `;
      top += 48;
    } else line = trial;
  }
  context.fillText(line, x, top);
}
