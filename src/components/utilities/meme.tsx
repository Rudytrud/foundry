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
    const accent = "#FF5A1F";
    context.fillStyle = "#F5F4F0";
    context.fillRect(0, 0, 800, 800);
    if (image) {
      const height = layout === "caption" ? 560 : 800;
      context.drawImage(image, 0, 0, 800, height);
    } else {
      context.fillStyle = accent;
      context.fillRect(layout === "split" ? 0 : 80, layout === "split" ? 80 : 80, layout === "split" ? 360 : 160, 160);
    }
    context.fillStyle = layout === "caption" ? "#171717" : "rgba(245,244,240,0.92)";
    if (layout === "caption") context.fillRect(0, 600, 800, 200);
    context.fillStyle = "#171717";
    context.font = "600 42px Geist, sans-serif";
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

  return (
    <div>
      <h2 className="text-3xl tracking-tight">Meme studio</h2>
      <p className="mt-2 text-sm text-[#73736F]">Original layouts only. Upload your own image. Nothing here is a licensed meme template.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {layouts.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setLayout(item)}
            className={`border px-3 py-1.5 text-sm ${layout === item ? "border-[#171717] bg-[#171717] text-[#F5F4F0]" : "border-[#DCDAD4]"}`}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm">
        Line
        <input
          value={line}
          onChange={(event) => setLine(event.target.value.slice(0, 80))}
          className="mt-1 w-full border border-[#DCDAD4] bg-transparent px-3 py-2"
        />
      </label>
      <label className="mt-3 block text-sm">
        Image
        <input
          type="file"
          accept="image/*"
          className="mt-1 block text-sm"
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
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={draw} className="bg-[#FF5A1F] px-3 py-2 text-sm">
          Preview
        </button>
        <button type="button" onClick={exportPng} className="border border-[#171717] px-3 py-2 text-sm">
          Export PNG
        </button>
      </div>
      <canvas ref={canvasRef} width={800} height={800} className="mt-4 w-full max-w-md border border-[#DCDAD4]" />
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
