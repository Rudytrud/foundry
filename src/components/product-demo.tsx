"use client";

import { useState } from "react";

const stages = [
  {
    title: "Idea received",
    body: "A wallet tracker for people who want the mint, the pool, and nothing else on the page.",
  },
  {
    title: "Brand generated",
    body: "Name, ticker, palette, and a geometric mark. Copy stays editable.",
  },
  {
    title: "Website constructed",
    body: "A fixed layout: hero, story, utility, contract, links. No generated server code.",
  },
  {
    title: "Utility configured",
    body: "The analytics template is selected. Charts appear only when a market API returns a pair.",
  },
  {
    title: "Project validated",
    body: "Name length, ticker, links, supply, logo, and launch copy are checked.",
  },
  {
    title: "Ready to launch",
    body: "Metadata is prepared. The wallet still has to sign. Nothing is marked deployed before confirmation.",
  },
];

export function ProductDemo() {
  const [index, setIndex] = useState(0);
  const stage = stages[index] ?? stages[0];
  return (
    <section className="border-t border-[#DCDAD4]">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm text-[#73736F]">Demonstration</p>
          <h2 className="font-display mt-3 text-4xl tracking-tight sm:text-5xl">One prompt, shown as stages.</h2>
          <p className="mt-4 max-w-sm text-[#73736F]">
            These panels are examples of the interface. They are not a live project and they do not show market data.
          </p>
        </div>
        <div>
          <div className="flex gap-4 overflow-x-auto border-b border-[#DCDAD4] text-sm">
            {stages.map((item, itemIndex) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setIndex(itemIndex)}
                className={`shrink-0 border-b-2 py-3 ${itemIndex === index ? "border-[#FF5A1F] text-[#171717]" : "border-transparent text-[#73736F]"}`}
              >
                {item.title}
              </button>
            ))}
          </div>
          <div className="mt-6 border border-[#DCDAD4] bg-white p-6">
            <p className="text-xs text-[#73736F]">0{index + 1}</p>
            <h3 className="mt-2 text-2xl">{stage?.title}</h3>
            <p className="mt-3 max-w-lg text-[#73736F]">{stage?.body}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-[96px_1fr]">
              <div className="grid size-24 place-items-center border border-[#DCDAD4]">
                <span className="size-4 bg-[#FF5A1F]" />
              </div>
              <div className="border border-[#DCDAD4] p-4 text-sm">
                <p className="text-[#171717]">Ledger Mark</p>
                <p className="text-[#73736F]">$MARK · analytics template</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
