"use client";

import { useEffect, useState } from "react";
import type { Project, ScoreEntry } from "@/lib/projects/model";

const ROUNDS = 8;

export function Arcade({
  project,
  scores,
  published,
}: {
  project: Project;
  scores: ScoreEntry[];
  published: boolean;
}) {
  const [position, setPosition] = useState(0);
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(0);
  const [hits, setHits] = useState(0);
  const [started, setStarted] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [board, setBoard] = useState(scores);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setPosition((current) => (current + 4) % 100);
    }, 30);
    return () => window.clearInterval(timer);
  }, [running]);

  function begin() {
    setRunning(true);
    setRound(0);
    setHits(0);
    setStarted(Date.now());
    setMessage(null);
    setPosition(0);
  }

  async function stop() {
    if (!running || !started) return;
    const aligned = position > 42 && position < 58;
    const nextHits = hits + (aligned ? 1 : 0);
    const nextRound = round + 1;
    setHits(nextHits);
    setRound(nextRound);
    if (nextRound < ROUNDS) return;
    setRunning(false);
    if (!published) {
      setMessage(`Score ${nextHits * 100}. Leaderboard recording starts after the site is published.`);
      return;
    }
    const session = await fetch(`/api/projects/${project.id}/play`);
    const tokenBody = (await session.json()) as { token?: string; error?: string };
    if (!session.ok || !tokenBody.token) {
      setMessage(tokenBody.error || "The game session could not be opened.");
      return;
    }
    const response = await fetch(`/api/projects/${project.id}/play`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: tokenBody.token,
        hits: nextHits,
        durationMs: Date.now() - started,
        name,
      }),
    });
    const body = (await response.json()) as { error?: string; score?: number; scores?: ScoreEntry[] };
    if (!response.ok) {
      setMessage(body.error || "The score was rejected.");
      return;
    }
    setBoard(body.scores ?? []);
    setMessage(`Recorded score ${body.score}.`);
  }

  return (
    <div>
      <p className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase opacity-70">[Utility] Arcade</p>
      <h2 className="mt-3 font-display text-4xl leading-none">Align</h2>
      <p className="mt-3 max-w-xl text-sm opacity-70">
        Stop the bar inside the mark. Eight rounds. No entry fee.
      </p>
      <div className="relative mt-6 h-16 max-w-xl overflow-hidden rounded-lg border border-current/25" role="img" aria-label={`Bar position ${position} percent. Target is the shaded zone in the middle.`}>
        <div className="absolute inset-y-0 left-[42%] w-[16%] bg-current/15" />
        <div className="absolute inset-y-1 w-1 rounded-full bg-current" style={{ left: `${position}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={begin} className={outlineBtn}>
          {round === 0 ? "Start" : "Replay"}
        </button>
        <button type="button" onClick={() => void stop()} className={solidBtn} style={solidStyle}>
          Stop
        </button>
        <input
          value={name}
          onChange={(event) => setName(event.target.value.slice(0, 16))}
          placeholder="Name"
          aria-label="Leaderboard name"
          className="h-10 rounded-full border border-current/25 bg-transparent px-4 text-sm outline-none placeholder:opacity-60 focus-visible:border-current"
        />
      </div>
      <p className="mt-4 font-mono text-xs tracking-[0.1em] uppercase">
        Round {Math.min(round + (running ? 1 : 0), ROUNDS)} / {ROUNDS} · Hits {hits}
      </p>
      {message ? <p role="status" className="mt-2 text-sm opacity-70">{message}</p> : null}
      <ol className="mt-6 max-w-sm border-t border-current/15 text-sm">
        {board.length === 0 ? <li className="py-2 opacity-70">No recorded scores.</li> : null}
        {board.map((entry, index) => (
          <li key={entry.nonce} className="flex justify-between gap-4 border-b border-current/15 py-2">
            <span><span className="mr-3 font-mono text-xs opacity-70">[{String(index + 1).padStart(2, "0")}]</span>{entry.name}</span>
            <span className="font-mono">{entry.score}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const outlineBtn =
  "h-10 rounded-full border border-current/40 px-5 text-sm font-medium transition-colors hover:border-current";
const solidBtn = "h-10 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-85";
const solidStyle = { background: "var(--pf)", color: "var(--pb)" };
