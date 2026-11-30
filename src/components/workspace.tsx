"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { LaunchPanel } from "@/components/launch-panel";
import { PageHeader } from "@/components/page-header";
import { PublicSite } from "@/components/public-site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AGENT_ORDER, agentLabel, type AgentStatus, type Project } from "@/lib/projects/model";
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
  const [panel, setPanel] = useState<"configure" | "preview">("configure");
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
  const stepByAgent = new Map((project?.steps ?? []).map((step) => [step.agent, step]));
  const completed = AGENT_ORDER.filter((agent) => stepByAgent.get(agent)?.status === "completed").length;

  return (
    <>
      <PageHeader
        eyebrow="[Build] Project workspace"
        title={project?.brand?.name || "New"}
        accent={project?.brand?.name ? undefined : "project"}
        aside={
          <p className="eyebrow max-w-[16rem] leading-relaxed lg:text-right">
            {persistence === "local" ? "Local file store · not Supabase" : "Saved to your Supabase account"}
          </p>
        }
      >
        <p>
          Six agents run in order and write structured state you can edit. {completed} of {AGENT_ORDER.length} complete.
        </p>
      </PageHeader>

      <div className="page-grid pt-10 pb-28">
        {notice ? (
          <p role="status" className="mb-8 rounded-xl border border-hairline bg-card px-4 py-3 text-sm">
            {notice}
          </p>
        ) : null}

        {/* Agent pipeline */}
        <ol aria-label="Agent pipeline" className="grid gap-px overflow-hidden rounded-xl border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-6">
          {AGENT_ORDER.map((agent, index) => {
            const step = stepByAgent.get(agent);
            const status = step?.status ?? "pending";
            const text = step?.error || step?.detail;
            return (
              <li key={agent} className="flex flex-col gap-3 bg-background p-4 lg:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs tracking-[0.1em] text-muted-foreground">[0{index + 1}]</span>
                  <StatusChip status={status} />
                </div>
                <p className="font-display text-2xl leading-none">{agentLabel(agent)}</p>
                {text ? (
                  <p className={`text-xs leading-relaxed ${status === "failed" || status === "blocked" ? "text-destructive" : "text-muted-foreground"}`}>
                    {text}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">Waiting to run.</p>
                )}
                {project && step && status !== "pending" ? (
                  <button
                    type="button"
                    onClick={() => void regenerate(agent)}
                    disabled={busy !== null}
                    className="mt-auto self-start text-xs underline decoration-ink/30 underline-offset-4 hover:decoration-ink disabled:opacity-50"
                  >
                    {busy === agent ? "Regenerating…" : "Regenerate"}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ol>
        {project?.brand?.artworkNote ? (
          <p className="mt-3 text-xs text-muted-foreground">{project.brand.artworkNote}</p>
        ) : null}

        <div className="mt-6 flex gap-2 lg:hidden" role="tablist" aria-label="Workspace panels">
          {(["configure", "preview"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={panel === item}
              onClick={() => setPanel(item)}
              className={`h-9 flex-1 rounded-full border text-sm capitalize transition-colors ${panel === item ? "border-ink bg-ink text-stone" : "border-ink/25 text-muted-foreground"}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[360px_minmax(0,1fr)]">
          <section aria-label="Configure" className={`${panel === "configure" ? "block" : "hidden"} space-y-8 lg:block`}>
            <Group title="Brief">
              <Field label="Description" value={prompt} onChange={setPrompt} area />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name" value={preferredName} onChange={setPreferredName} />
                <Field label="Ticker" value={preferredTicker} onChange={(value) => setPreferredTicker(value.toUpperCase())} />
              </div>
              <label className="grid gap-2 text-sm font-medium">
                Utility
                <select value={utility} onChange={(event) => setUtility(event.target.value as ProjectUtility)} className={selectClass}>
                  {utilities.map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
              </label>
              <Field label="Visual notes" value={visualNotes} onChange={setVisualNotes} />
            </Group>
            <Group title="Links">
              <Field label="Website" value={website} onChange={setWebsite} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="X" value={twitter} onChange={setTwitter} />
                <Field label="Telegram" value={telegram} onChange={setTelegram} />
              </div>
            </Group>
            <Group title="Token">
              <Field label="Supply" value={supplyHuman} onChange={setSupplyHuman} />
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-2 text-sm font-medium">
                  Decimals
                  <Input type="number" min={0} max={9} value={decimals} onChange={(event) => setDecimals(Number(event.target.value))} />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Cluster
                  <select value={cluster} onChange={(event) => setCluster(event.target.value === "mainnet-beta" ? "mainnet-beta" : "devnet")} className={selectClass}>
                    <option value="devnet">Devnet</option>
                    <option value="mainnet-beta">Mainnet</option>
                  </select>
                </label>
              </div>
            </Group>
            <Group title="Launch copy">
              <Field label="X bio" value={bio} onChange={setBio} />
              <Field label="Introduction post" value={introPost} onChange={setIntroPost} area />
              <Field label="Announcement" value={announcement} onChange={setAnnouncement} area />
            </Group>
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
              <Button type="button" size="lg" className="flex-1" onClick={() => void run()} disabled={busy !== null}>
                {busy === "Running agents" ? "Running the next agent…" : "Run agents"}
                <ArrowUpRight />
              </Button>
              <Button type="button" size="lg" variant="outline" onClick={() => void save()} disabled={busy !== null}>
                Save
              </Button>
            </div>
          </section>

          <section aria-label="Preview" className={`${panel === "preview" ? "block" : "hidden"} min-w-0 lg:block`}>
            {project ? (
              <div className="overflow-hidden rounded-xl border border-hairline">
                <PublicSite project={project} market={null} marketDetail="Market data is loaded on the public URL." scores={[]} preview />
              </div>
            ) : (
              <div className="grid min-h-64 place-items-center rounded-xl border border-dashed border-ink/25 p-8 text-center">
                <p className="max-w-xs text-sm text-muted-foreground">
                  Describe the project, then run the agents. Save the project to open the preview.
                </p>
              </div>
            )}
            {project?.brand ? (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-hairline pb-4 text-sm">
                <span className="eyebrow">Assets</span>
                {(["logo", "profile", "x", "dex", "metadata"] as const).map((kind) => (
                  <a key={kind} href={`/api/projects/${project.id}/assets/${kind}`} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                    {kind}
                  </a>
                ))}
              </div>
            ) : null}
            {project ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" onClick={() => void publish("published")} disabled={busy !== null}>
                  Publish
                </Button>
                <Button type="button" variant="outline" onClick={() => void publish("draft")} disabled={busy !== null}>
                  Unpublish
                </Button>
              </div>
            ) : null}
            {project && cast && launch ? (
              <div className="mt-10">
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
        </div>
      </div>
    </>
  );
}

type ProjectUtility = "analytics" | "meme" | "arcade";

const selectClass =
  "h-11 w-full rounded-[10px] border border-input bg-card px-3 text-sm outline-none focus-visible:border-ink focus-visible:ring-1 focus-visible:ring-ink md:text-sm";

function StatusChip({ status }: { status: AgentStatus }) {
  if (status === "running") {
    return (
      <Badge variant="outline">
        <span className="size-1.5 animate-pulse rounded-full bg-forge" />
        running
      </Badge>
    );
  }
  if (status === "completed") return <Badge>done</Badge>;
  if (status === "failed" || status === "blocked") return <Badge variant="destructive">{status}</Badge>;
  return <Badge variant="ghost">pending</Badge>;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid min-w-0 gap-4 border-t border-hairline pt-4">
      <legend className="eyebrow float-left mb-4 w-full">{title}</legend>
      {children}
    </fieldset>
  );
}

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
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      {area ? (
        <Textarea value={value} onChange={(event) => onChange(event.target.value)} className="min-h-24" />
      ) : (
        <Input value={value} onChange={(event) => onChange(event.target.value)} />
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
