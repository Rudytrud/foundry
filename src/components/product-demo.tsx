"use client";

import { useState } from "react";

const stages = [
  { title: "Idea", body: "A wallet tracker for people who want the mint, the pool, and nothing else on the page." },
  { title: "Brand", body: "Name, ticker, palette, and a geometric mark. Copy stays editable." },
  { title: "Website", body: "A fixed layout: hero, story, utility, contract, links. No generated server code." },
  { title: "Utility", body: "The analytics template is selected. Charts appear only when a market API returns a pair." },
  { title: "Validation", body: "Name length, ticker, links, supply, logo, and launch copy are checked." },
  { title: "Launch", body: "Metadata is prepared. The wallet still has to sign. Nothing is marked deployed before confirmation." },
];

export function ProductDemo() {
  const [index, setIndex] = useState(0);
  const stage = stages[index] ?? stages[0];
  return (
    <div>
      <div role="tablist" aria-label="Example stages" className="flex gap-6 overflow-x-auto border-b border-hairline">
        {stages.map((item, itemIndex) => (
          <button
            key={item.title}
            role="tab"
            id={`stage-tab-${itemIndex}`}
            aria-selected={itemIndex === index}
            aria-controls="stage-panel"
            type="button"
            onClick={() => setIndex(itemIndex)}
            className={`-mb-px shrink-0 border-b-2 py-3 font-mono text-[0.6875rem] tracking-[0.12em] uppercase transition-colors ${
              itemIndex === index ? "border-ink text-ink" : "border-transparent text-muted-foreground hover:text-ink"
            }`}
          >
            [0{itemIndex + 1}] {item.title}
          </button>
        ))}
      </div>
      <div
        id="stage-panel"
        role="tabpanel"
        aria-labelledby={`stage-tab-${index}`}
        className="mt-6 grid gap-8 rounded-xl border border-hairline bg-card p-6 sm:p-8 md:grid-cols-[1fr_220px]"
      >
        <div>
          <p className="eyebrow">Stage 0{index + 1} / 06</p>
          <h3 className="display-section mt-4 !text-4xl sm:!text-5xl">{stage?.title}</h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">{stage?.body}</p>
        </div>
        <div className="flex items-center gap-4 rounded-[10px] border border-hairline p-4 md:flex-col md:items-start md:justify-between">
          <span className="grid size-12 place-items-center rounded-full bg-ink font-display text-2xl text-stone">L</span>
          <div className="text-sm">
            <p className="text-ink">Ledger Mark</p>
            <p className="font-mono text-xs text-muted-foreground">$MARK · analytics</p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        An illustration of the interface. Not a live project; no market data is shown.
      </p>
    </div>
  );
}
