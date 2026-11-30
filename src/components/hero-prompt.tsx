"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AssemblyStill } from "@/components/assembly";

const Assembly = dynamic(() => import("@/components/assembly").then((mod) => mod.Assembly), {
  ssr: false,
  loading: () => <AssemblyStill />,
});

const examples = [
  "A Solana wallet tracking utility.",
  "A multiplayer arcade memecoin.",
  "A community-powered meme generator.",
];

export function HeroPrompt() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  return (
    <section className="mx-auto grid w-full max-w-6xl items-end gap-10 px-5 pb-16 pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.95fr)] lg:pt-20">
      <div className="rise">
        <h1 className="font-display max-w-xl text-6xl leading-[0.92] text-[#171717] sm:text-8xl">
          From idea
          <br />
          to launch.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-[#73736F]">
          Build your brand, website, utility and Solana token from a single prompt. Foundry brings your entire launch together.
        </p>
        <form
          className="mt-8"
          onSubmit={(event) => {
            event.preventDefault();
            const value = prompt.trim();
            router.push(value ? `/build?prompt=${encodeURIComponent(value)}` : "/build");
          }}
        >
          <label htmlFor="idea" className="sr-only">
            Describe what you want to launch
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="idea"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe what you want to launch…"
              className="h-12 flex-1 border border-[#DCDAD4] bg-white px-3 text-base outline-none focus:border-[#171717]"
            />
            <button type="submit" className="h-12 bg-[#FF5A1F] px-5 text-sm text-[#171717]">
              Start building
            </button>
          </div>
        </form>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setPrompt(example)}
              className="text-left text-sm text-[#73736F] underline-offset-4 hover:text-[#171717] hover:underline"
            >
              {example}
            </button>
          ))}
        </div>
        <a href="/explore" className="mt-6 inline-block text-sm text-[#171717] underline-offset-4 hover:underline">
          Explore projects
        </a>
      </div>
      <Assembly />
    </section>
  );
}
