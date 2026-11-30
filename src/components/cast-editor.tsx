"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { markSvg } from "@/lib/mark";
import { EMPTY_FORM, type CastForm } from "@/lib/types";

type ErrorBody = { error?: string; missing?: string[]; code?: string };

export function CastEditor({
  initial,
  initialPrompt = "",
  castId,
  persistence,
  signedIn,
}: {
  initial?: Partial<CastForm>;
  initialPrompt?: string;
  castId?: string;
  persistence: "local" | "supabase";
  signedIn: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState<CastForm>({ ...EMPTY_FORM, ...initial });
  const [prompt, setPrompt] = useState(initialPrompt);
  const [busy, setBusy] = useState<"ai" | "save" | null>(null);
  const [aiNote, setAiNote] = useState<ErrorBody | null>(null);
  const [modelFilled, setModelFilled] = useState(false);

  function set<K extends keyof CastForm>(key: K, value: CastForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function askModel() {
    setBusy("ai");
    setAiNote(null);
    try {
      const response = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt || form.description || form.name }),
      });
      const body = (await response.json()) as ErrorBody & {
        draft?: {
          name: string;
          ticker: string;
          tagline: string;
          description: string;
          lore: string;
        };
        provider?: string;
        model?: string;
      };
      if (!response.ok || !body.draft) {
        setAiNote(body);
        return;
      }
      setForm((current) => ({
        ...current,
        name: body.draft!.name,
        ticker: body.draft!.ticker,
        tagline: body.draft!.tagline,
        description: body.draft!.description,
        lore: body.draft!.lore,
      }));
      setModelFilled(true);
      toast.success(`Draft received from ${body.provider} (${body.model}). Review it before saving.`);
    } catch (error) {
      setAiNote({ error: error instanceof Error ? error.message : "The request failed." });
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    setBusy("save");
    try {
      const response = await fetch(castId ? `/api/casts/${castId}` : "/api/casts", {
        method: castId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, aiUsed: modelFilled }),
      });
      const body = (await response.json()) as ErrorBody & { cast?: { id: string }; persistence?: string };
      if (!response.ok || !body.cast) {
        toast.error(body.error || "Could not save.");
        if (body.missing?.length) toast.message(`Missing: ${body.missing.join(", ")}`);
        return;
      }
      toast.success(body.persistence === "local" ? "Saved in the local file store." : "Saved to Supabase.");
      router.push(`/cast/${body.cast.id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save.");
    } finally {
      setBusy(null);
    }
  }

  const preview = markSvg({ ticker: form.ticker || "FDRY", name: form.name || "Foundry" });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="rounded-md border border-hairline bg-card p-5 sm:p-6">
          <p className="eyebrow">[01] Draft</p>
          <h2 className="mt-3 font-display text-3xl leading-none">Ask a model</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This calls a configured provider and fills the form. If no key is set, nothing is invented.
          </p>
          <Label htmlFor="prompt" className="mt-4">
            Idea
          </Label>
          <Textarea
            id="prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="A lunch-counter token for night-shift line cooks. Brass, steam, no promises."
            className="mt-2 min-h-28"
          />
          <Button type="button" className="mt-3" onClick={askModel} disabled={busy !== null}>
            {busy === "ai" ? "Asking the provider…" : "Draft with the model"}
          </Button>
          {aiNote ? (
            <div className="mt-3 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <p>{aiNote.error}</p>
              {aiNote.missing?.length ? (
                <p className="mt-1 font-mono text-xs">Missing: {aiNote.missing.join(", ")}</p>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="grid gap-4 rounded-md border border-hairline bg-card p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={form.name} onChange={(value) => set("name", value)} maxLength={32} />
            <Field
              label="Ticker"
              value={form.ticker}
              onChange={(value) => set("ticker", value.toUpperCase())}
              maxLength={10}
            />
          </div>
          <Field label="Tagline" value={form.tagline} onChange={(value) => set("tagline", value)} maxLength={140} />
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              maxLength={500}
              onChange={(event) => set("description", event.target.value)}
              className="mt-2 min-h-24"
            />
          </div>
          <div>
            <Label htmlFor="lore">Lore</Label>
            <Textarea
              id="lore"
              value={form.lore}
              maxLength={2000}
              onChange={(event) => set("lore", event.target.value)}
              className="mt-2 min-h-28"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Website" value={form.website} onChange={(value) => set("website", value)} />
            <Field label="Twitter" value={form.twitter} onChange={(value) => set("twitter", value)} />
            <Field label="Telegram" value={form.telegram} onChange={(value) => set("telegram", value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="Supply"
              value={form.supplyHuman}
              onChange={(value) => set("supplyHuman", value)}
              inputMode="numeric"
            />
            <label className="grid gap-2 text-sm font-medium">
              Decimals
              <Input
                className="h-11"
                type="number"
                min={0}
                max={9}
                value={form.decimals}
                onChange={(event) => set("decimals", Number(event.target.value))}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Cluster
              <select
                className="h-11 rounded-md border border-input bg-card px-3 [color-scheme:dark] text-sm text-foreground outline-none focus-visible:border-orange focus-visible:ring-1 focus-visible:ring-orange"
                value={form.cluster}
                onChange={(event) =>
                  set("cluster", event.target.value === "mainnet-beta" ? "mainnet-beta" : "devnet")
                }
              >
                <option value="devnet">Devnet</option>
                <option value="mainnet-beta">Mainnet</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" size="lg" onClick={save} disabled={busy !== null}>
              {busy === "save" ? "Saving…" : castId ? "Update cast" : "Save cast"}
            </Button>
            <p className="text-sm text-muted-foreground">
              {persistence === "local"
                ? "Persistence is the local file store, not Supabase."
                : signedIn
                  ? "This account writes to Supabase."
                  : "Supabase is configured. Sign in before the save will stick."}
            </p>
          </div>
        </section>
      </div>
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-md border border-hairline bg-card p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            className="aspect-square w-full rounded-md border border-hairline"
            src={`data:image/svg+xml;utf8,${encodeURIComponent(preview)}`}
          />
          <p className="mt-4 font-display text-3xl leading-none">{form.name || "Untitled cast"}</p>
          <p className="text-sm text-muted-foreground">${form.ticker || "TICKER"}</p>
          <p className="mt-2 text-sm">{form.tagline || "The mark is drawn in SVG from the ticker."}</p>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  maxLength,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  inputMode?: "numeric" | "text";
}) {
  const id = label.toLowerCase();
  return (
    <label htmlFor={id} className="grid gap-2 text-sm font-medium">
      {label}
      <Input
        id={id}
        className="h-11"
        value={value}
        maxLength={maxLength}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
