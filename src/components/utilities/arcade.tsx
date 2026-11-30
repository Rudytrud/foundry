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
      <h2 className="text-3xl tracking-tight">Align</h2>
      <p className="mt-2 max-w-xl text-sm text-[#73736F]">
        Stop the bar inside the mark. Eight rounds. No entry fee.
      </p>
      <div className="relative mt-6 h-16 max-w-xl border border-[#DCDAD4] bg-white">
        <div className="absolute inset-y-0 left-[42%] w-[16%] bg-[#FF5A1F]/30" />
        <div className="absolute inset-y-1 w-1 bg-[#171717]" style={{ left: `${position}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={begin} className="border border-[#171717] px-3 py-2 text-sm">
          {round === 0 ? "Start" : "Replay"}
        </button>
        <button type="button" onClick={() => void stop()} className="bg-[#FF5A1F] px-3 py-2 text-sm">
          Stop
        </button>
        <input
          value={name}
          onChange={(event) => setName(event.target.value.slice(0, 16))}
          placeholder="Name"
          className="border border-[#DCDAD4] bg-transparent px-3 py-2 text-sm"
        />
      </div>
      <p className="mt-3 text-sm">
        Round {Math.min(round + (running ? 1 : 0), ROUNDS)} / {ROUNDS} · Hits {hits}
      </p>
      {message ? <p className="mt-2 text-sm text-[#73736F]">{message}</p> : null}
      <ol className="mt-6 max-w-sm text-sm">
        {board.length === 0 ? <li className="text-[#73736F]">No recorded scores.</li> : null}
        {board.map((entry) => (
          <li key={entry.nonce} className="flex justify-between border-b border-[#DCDAD4] py-2">
            <span>{entry.name}</span>
            <span>{entry.score}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
