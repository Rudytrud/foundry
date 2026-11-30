"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LaunchPanel } from "@/components/launch-panel";
import { PublicSite } from "@/components/public-site";
import { agentLabel, type Project } from "@/lib/projects/model";
import { baseUnitsToHuman } from "@/lib/validate";
import type { Cast, Cluster } from "@/lib/types";

type ErrorBody = { error?: string; missing?: string[]; project?: Project; done?: boolean };

const utilities = [
  ["analytics", "Token analytics"],
  ["meme", "Meme generator"],
  ["arcade", "Community arcade"],
] as const;

export function Workspace({
  initial,
  initialPrompt = "",
  persistence,
  launch,
}: {
  initial?: Project | null;
  initialPrompt?: string;
  persistence: "local" | "supabase";
  launch?: {
    rpcUrl: string | null;
    rpcNote: string;
    metadataUri: string | null;
    siteWarning: string | null;
    blockers: string[];
  } | null;
}) {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(initial ?? null);
  const [prompt, setPrompt] = useState(initial?.prompt || initialPrompt);
  const [preferredName, setPreferredName] = useState(initial?.preferredName || "");
  const [preferredTicker, setPreferredTicker] = useState(initial?.preferredTicker || "");
  const [utility, setUtility] = useState(initial?.utility || "analytics");
  const [visualNotes, setVisualNotes] = useState(initial?.visualNotes || "");
  const [website, setWebsite] = useState(initial?.website || "");
  const [twitter, setTwitter] = useState(initial?.twitter || "");
  const [telegram, setTelegram] = useState(initial?.telegram || "");
  const [supplyHuman, setSupplyHuman] = useState(
    initial ? baseUnitsToHuman(initial.supplyBaseUnits, initial.decimals) : "1000000000",
  );
  const [decimals, setDecimals] = useState(initial?.decimals ?? 6);
  const [cluster, setCluster] = useState<Cluster>(initial?.cluster || "devnet");
  const [bio, setBio] = useState(initial?.content?.bio || "");
  const [introPost, setIntroPost] = useState(initial?.content?.introPost || "");
  const [announcement, setAnnouncement] = useState(initial?.content?.announcement || "");
  const [panel, setPanel] = useState<"configure" | "preview" | "activity">("configure");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const payload = useMemo(
    () => ({
      prompt,
      preferredName,
      preferredTicker,
      utility,
      visualNotes,
      website,
      twitter,
      telegram,
      supplyHuman,
      decimals,
      cluster,
      content: { bio, introPost, announcement },
    }),
    [prompt, preferredName, preferredTicker, utility, visualNotes, website, twitter, telegram, supplyHuman, decimals, cluster, bio, introPost, announcement],
  );

  async function save(redirect = true): Promise<Project | null> {
    const response = await fetch(project ? `/api/projects/${project.id}` : "/api/projects", {
      method: project ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json()) as ErrorBody;
    if (!response.ok || !body.project) {
      setNotice(body.error || "Could not save.");
      return null;
    }
    setProject(body.project);
    if (!project && redirect) router.replace(`/build/${body.project.id}`);
    return body.project;
  }

  async function run() {
    setBusy("Running agents");
    setNotice(null);
    const saved = await save(false);
    if (!saved) {
      setBusy(null);
      return;
    }
    let current = saved;
    for (let step = 0; step < 8; step += 1) {
      const response = await fetch(`/api/projects/${current.id}/advance`, { method: "POST" });
      const body = (await response.json()) as ErrorBody;
      if (body.project) {
        current = body.project;
        setProject(body.project);
      }
      if (!response.ok) {
        setNotice(body.missing?.length ? `${body.error} Missing ${body.missing.join(", ")}.` : body.error || "An agent stopped.");
        break;
      }
      if (body.done) break;
    }
    setBusy(null);
    if (!window.location.pathname.includes(current.id)) router.replace(`/build/${current.id}`);
    else router.refresh();
  }

  async function regenerate(agent: string) {
    if (!project) return;
    setBusy(agent);
    await save();
    const response = await fetch(`/api/projects/${project.id}/agents/${agent}`, { method: "POST" });
    const body = (await response.json()) as ErrorBody;
    if (body.project) setProject(body.project);
    setNotice(response.ok ? null : body.error || "Regeneration failed.");
    setBusy(null);
  }

  async function publish(visibility: "published" | "draft") {
    if (!project) return;
    setBusy(visibility);
    const response = await fetch(`/api/projects/${project.id}/visibility`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility }),
    });
    const body = (await response.json()) as ErrorBody & { url?: string };
    if (body.project) setProject(body.project);
    setNotice(response.ok ? (body.url ? `Published at ${body.url}` : "Unpublished.") : body.error || "Could not change visibility.");
    setBusy(null);
    router.refresh();
  }

  const cast = project ? toCast(project) : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Project</h1>
          <p className="mt-1 text-sm text-[#73736F]">
            {persistence === "local"
              ? "Saved in the local file store, not Supabase."
              : "Saved to your Supabase account."}
          </p>
        </div>
        <div className="flex gap-2 text-sm lg:hidden">
          {(["configure", "preview", "activity"] as const).map((item) => (
            <button key={item} type="button" onClick={() => setPanel(item)} className={`border px-3 py-1.5 ${panel === item ? "border-[#171717]" : "border-[#DCDAD4] text-[#73736F]"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>
      {notice ? <p className="mb-4 border border-[#DCDAD4] bg-white px-3 py-2 text-sm">{notice}</p> : null}
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)_260px]">
        <section className={`${panel === "configure" ? "block" : "hidden"} space-y-3 lg:block`}>
          <Field label="Description" value={prompt} onChange={setPrompt} area />
          <Field label="Name" value={preferredName} onChange={setPreferredName} />
          <Field label="Ticker" value={preferredTicker} onChange={(value) => setPreferredTicker(value.toUpperCase())} />
          <label className="block text-sm">
            Utility
            <select value={utility} onChange={(event) => setUtility(event.target.value as ProjectUtility)} className="mt-1 w-full border border-[#DCDAD4] bg-white px-2 py-2">
              {utilities.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>
          <Field label="Visual notes" value={visualNotes} onChange={setVisualNotes} />
          <Field label="Website" value={website} onChange={setWebsite} />
          <Field label="X" value={twitter} onChange={setTwitter} />
          <Field label="Telegram" value={telegram} onChange={setTelegram} />
          <Field label="Supply" value={supplyHuman} onChange={setSupplyHuman} />
          <label className="block text-sm">
            Decimals
            <input type="number" min={0} max={9} value={decimals} onChange={(event) => setDecimals(Number(event.target.value))} className="mt-1 w-full border border-[#DCDAD4] bg-white px-2 py-2" />
          </label>
          <label className="block text-sm">
            Cluster
            <select value={cluster} onChange={(event) => setCluster(event.target.value === "mainnet-beta" ? "mainnet-beta" : "devnet")} className="mt-1 w-full border border-[#DCDAD4] bg-white px-2 py-2">
              <option value="devnet">Devnet</option>
              <option value="mainnet-beta">Mainnet</option>
            </select>
          </label>
          <Field label="X bio" value={bio} onChange={setBio} />
          <Field label="Introduction post" value={introPost} onChange={setIntroPost} area />
          <Field label="Announcement" value={announcement} onChange={setAnnouncement} area />
          <button type="button" onClick={() => void run()} disabled={busy !== null} className="w-full bg-[#FF5A1F] px-3 py-2 text-sm disabled:opacity-50">
            {busy === "Running agents" ? "Running the next agent…" : "Run agents"}
          </button>
          <button type="button" onClick={() => void save()} className="w-full border border-[#171717] px-3 py-2 text-sm">
            Save
          </button>
        </section>
        <section className={`${panel === "preview" ? "block" : "hidden"} min-w-0 lg:block`}>
          {project ? (
            <PublicSite project={project} market={null} marketDetail="Market data is loaded on the public URL." scores={[]} preview />
          ) : (
            <p className="text-sm text-[#73736F]">Save the project to open the preview.</p>
          )}
          {project?.brand ? (
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {(["logo", "profile", "x", "dex", "metadata"] as const).map((kind) => (
                <a key={kind} href={`/api/projects/${project.id}/assets/${kind}`} className="underline">
                  {kind}
                </a>
              ))}
            </div>
          ) : null}
          {project ? (
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => void publish("published")} className="bg-[#171717] px-3 py-2 text-sm text-[#F5F4F0]">
                Publish
              </button>
              <button type="button" onClick={() => void publish("draft")} className="border border-[#171717] px-3 py-2 text-sm">
                Unpublish
              </button>
            </div>
          ) : null}
          {project && cast && launch ? (
            <div className="mt-6">
              <LaunchPanel
                cast={cast}
                publishPath={`/api/projects/${project.id}/confirm`}
                rpcUrl={launch.rpcUrl}
                rpcNote={launch.rpcNote}
                metadataUri={launch.metadataUri}
                siteWarning={launch.siteWarning}
                blockers={launch.blockers}
              />
            </div>
          ) : null}
        </section>
        <aside className={`${panel === "activity" ? "block" : "hidden"} lg:block`}>
          <h2 className="text-sm text-[#73736F]">Agent activity</h2>
          <ol className="mt-3 space-y-3">
            {(project?.steps ?? []).map((step) => (
              <li key={step.agent} className="border border-[#DCDAD4] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm">{agentLabel(step.agent)}</p>
                  <span className="text-xs text-[#73736F]">{step.status}</span>
                </div>
                {step.detail ? <p className="mt-2 text-xs text-[#73736F]">{step.detail}</p> : null}
                {project && step.status !== "pending" ? (
                  <button type="button" onClick={() => void regenerate(step.agent)} className="mt-2 text-xs underline">
                    Regenerate
                  </button>
                ) : null}
              </li>
            ))}
          </ol>
          {project?.brand ? (
            <p className="mt-4 text-xs text-[#73736F]">{project.brand.artworkNote}</p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

type ProjectUtility = "analytics" | "meme" | "arcade";

function Field({
  label,
  value,
  onChange,
  area = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  area?: boolean;
}) {
  const className = "mt-1 w-full border border-[#DCDAD4] bg-white px-2 py-2 text-sm";
  return (
    <label className="block text-sm">
      {label}
      {area ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} className={`${className} min-h-20`} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} className={className} />
      )}
    </label>
  );
}

function toCast(project: Project): Cast {
  return {
    id: project.id,
    ownerId: project.ownerId,
    guestKey: project.guestKey,
    status: project.launch.mint ? "published" : "draft",
    name: project.brand?.name || project.preferredName || "Untitled",
    ticker: project.brand?.ticker || project.preferredTicker || "MARK",
    tagline: project.brand?.tagline || "",
    description: project.brand?.description || project.prompt,
    lore: "",
    website: project.website,
    twitter: project.twitter,
    telegram: project.telegram,
    decimals: project.decimals,
    supplyBaseUnits: project.supplyBaseUnits,
    cluster: project.cluster,
    metadataUri: project.launch.metadataUri,
    mint: project.launch.mint,
    signature: project.launch.signature,
    creatorWallet: project.launch.creatorWallet,
    error: project.launch.error,
    aiUsed: project.brand?.source === "model",
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    publishedAt: project.publishedAt,
  };
}
