"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { CinematicMedia } from "@/components/foundry/cinematic-media";
import { WorkshopBackdrop } from "@/components/foundry/workshop-backdrop";
import { LaunchPanel } from "@/components/launch-panel";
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
  const [panel, setPanel] = useState<"configure" | "preview" | "agents">("configure");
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
  const running = busy === "Running agents";
  // While the advance request is in flight, the first agent that has not completed is the one the server is working on.
  const activeAgent = running ? AGENT_ORDER.find((agent) => stepByAgent.get(agent)?.status !== "completed") : undefined;
  const title = project?.brand?.name || preferredName || "Untitled project";

  return (
    <div className="relative isolate">
      <WorkshopBackdrop />
      <div className="relative z-10">
      {/* Toolbar */}
      <div data-tone="charcoal" className="tone-charcoal relative -mt-[68px] border-b border-hairline bg-carbon/20! pt-[68px] backdrop-blur-[2px] lg:bg-carbon/45! lg:backdrop-blur-md">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden lg:hidden"><CinematicMedia slot="workshop" className="brightness-[1.2] saturate-[1.15]" /><div className="absolute inset-0 bg-gradient-to-b from-carbon/40 via-carbon/40 to-carbon/65" /></div>
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-molten/70 via-molten/20 to-transparent" />
        <div className="page-grid relative flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
          <div className="min-w-0 flex-1 basis-56">
            <p className="kicker !gap-3">
              <LogoMark className="h-3.5 w-auto" />
              <span>{project ? "Workshop / Project" : "Workshop / New project"}</span>
            </p>
            <p className="eyebrow mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={`size-1.5 rounded-full ${persistence === "supabase" ? "bg-molten" : "bg-silver"}`} />
              {persistence === "local" ? "Local file store · not Supabase" : "Saved to your Supabase account"}
            </p>
            <h1 className="mt-2.5 truncate font-display text-2xl leading-none sm:text-3xl">{title}</h1>
          </div>
          <div className="order-last w-full lg:order-none lg:w-auto lg:min-w-[22rem]" role="group" aria-label={`${completed} of ${AGENT_ORDER.length} agents complete`}>
            <div className="flex gap-1">
              {AGENT_ORDER.map((agent) => {
                const status = stepByAgent.get(agent)?.status ?? "pending";
                const live = status === "running" || activeAgent === agent;
                return (
                  <span
                    key={agent}
                    title={`${agentLabel(agent)}: ${live ? "working" : status}`}
                    className={`relative h-1.5 flex-1 overflow-hidden rounded-full ${
                      status === "completed" ? "bg-orange" : status === "failed" || status === "blocked" ? "bg-destructive" : "bg-foreground/20"
                    }`}
                  >
                    {live ? <span className="ws-bar absolute inset-y-0 w-1/2 rounded-full bg-orange" /> : null}
                  </span>
                );
              })}
            </div>
            <p className="eyebrow mt-2">
              Production status ·{" "}
              {running
                ? `${activeAgent ? agentLabel(activeAgent) : "Agents"} working`
                : completed === AGENT_ORDER.length
                  ? "Finished project"
                  : `${completed} of ${AGENT_ORDER.length} agents complete`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => void save()} disabled={busy !== null}>
              Save
            </Button>
            <Button type="button" size="sm" onClick={() => void run()} disabled={busy !== null}>
              {running ? "Running…" : "Run agents"}
              {running ? null : <ArrowUpRight />}
            </Button>
          </div>
        </div>
        {notice ? (
          <div className="page-grid pb-4">
            <p role="status" className="flex items-start gap-3 rounded-md border border-molten/50 bg-molten/10 px-4 py-3 text-sm">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-orange" />
              <span className="min-w-0 break-words">{notice}</span>
            </p>
          </div>
        ) : null}
      </div>

      {/* Mobile panel switcher */}
      <div data-tone="charcoal" className="tone-charcoal sticky top-[68px] z-30 border-b border-hairline bg-carbon/85 backdrop-blur-md lg:hidden">
        <div className="page-grid flex gap-1 py-2" role="tablist" aria-label="Workspace panels">
          {(["configure", "preview", "agents"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={panel === item}
              onClick={() => setPanel(item)}
              className={`h-10 flex-1 rounded-md font-mono text-[0.6875rem] tracking-[0.12em] uppercase transition-colors ${panel === item ? "bg-orange text-charcoal" : "text-muted-foreground hover:bg-foreground/10"}`}
            >
              {item === "configure" ? "Brief" : item === "preview" ? "Preview" : "Production"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:h-[calc(100dvh-148px)] max-lg:pb-24 lg:min-h-[640px] lg:grid-cols-[320px_minmax(0,1fr)_320px] xl:grid-cols-[360px_minmax(0,1fr)_340px]">
        {/* Left: configuration */}
        <section
          aria-label="Project requirements"
          data-tone="charcoal"
          className={`tone-charcoal border-r border-hairline bg-carbon/60! backdrop-blur-md lg:bg-carbon/50! ${panel === "configure" ? "block" : "hidden"} min-h-[70vh] space-y-7 p-5 lg:block lg:min-h-0 lg:overflow-y-auto lg:p-6`}
        >
          <Group title="Requirements">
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
          <Group title="Token · Token-2022">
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
          <div className="sticky bottom-0 -mx-5 hidden gap-2 border-t border-hairline bg-carbon/90 p-4 backdrop-blur lg:-mx-6 lg:flex lg:px-6">
            <Button type="button" size="lg" className="flex-1" onClick={() => void run()} disabled={busy !== null}>
              {running ? "Running the next agent…" : "Run agents"}
              {running ? null : <ArrowUpRight />}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={() => void save()} disabled={busy !== null}>
              Save
            </Button>
          </div>
        </section>

        {/* Centre: live preview canvas */}
        <section
          aria-label="Preview"
          className={`relative ${panel === "preview" ? "block" : "hidden"} min-w-0 bg-[radial-gradient(70%_50%_at_50%_105%,rgb(255_81_0/0.12),transparent_70%),radial-gradient(85%_80%_at_50%_45%,transparent_40%,rgb(17_18_16/0.55)_100%)] p-4 lg:block lg:overflow-y-auto lg:p-8`}
        >
          {project ? (
            <div className="mx-auto max-w-[1100px]">
              <p className="eyebrow mb-3 flex items-center gap-2"><span className="size-1.5 rounded-full bg-molten" />Live preview · {project.visibility === "published" ? "Published" : "Draft"}</p>
              <div data-tone="ivory" className="tone-ivory overflow-hidden rounded-md border border-ash/25 bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85),0_0_90px_-40px_rgba(255,81,0,0.5)]">
                <div className="flex items-center gap-2 border-b border-carbon/15 bg-[#DAD5CB] px-3 py-2">
                  <span className="size-2.5 rounded-full bg-carbon/25" />
                  <span className="size-2.5 rounded-full bg-carbon/25" />
                  <span className="size-2.5 rounded-full bg-carbon/25" />
                  <span className="ml-3 truncate rounded bg-white/70 px-3 py-0.5 font-mono text-[0.6875rem] text-carbon/60">
                    /p/{project.slug}
                  </span>
                  <span className="ml-auto font-mono text-[0.625rem] tracking-[0.14em] text-carbon/50 uppercase">
                    {project.visibility === "published" ? "Published" : "Draft"}
                  </span>
                </div>
                <PublicSite project={project} market={null} marketDetail="Market data is loaded on the public URL." scores={[]} preview />
              </div>
              {cast && launch ? (
                <div className="mt-8">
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
            </div>
          ) : (
            <EmptyPreview />
          )}
        </section>

        {/* Right: agent activity + assets */}
        <aside
          aria-label="Production line and assets"
          data-tone="charcoal"
          className={`tone-charcoal border-l border-hairline bg-carbon/60! backdrop-blur-md lg:bg-carbon/50! ${panel === "agents" ? "block" : "hidden"} min-h-[70vh] space-y-8 p-5 lg:block lg:min-h-0 lg:overflow-y-auto lg:p-6`}
        >
          <div>
            <p className="eyebrow !text-molten">Production line</p>
            <ol aria-label="Production line" className="mt-4">
              {AGENT_ORDER.map((agent, index) => {
                const step = stepByAgent.get(agent);
                const status = step?.status ?? "pending";
                const live = status === "running" || activeAgent === agent;
                const text = step?.error || step?.detail;
                const bad = status === "failed" || status === "blocked";
                return (
                  <li key={agent} className="relative flex gap-4 pb-6 last:pb-0">
                    {index < AGENT_ORDER.length - 1 ? <span aria-hidden className="absolute top-7 bottom-0 left-[0.6875rem] w-px bg-hairline" /> : null}
                    <span
                      className={`relative mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[0.625rem] ${
                        status === "completed" ? "border-orange bg-orange text-charcoal" : bad ? "border-destructive text-destructive" : live ? "border-orange text-orange" : "border-hairline text-muted-foreground"
                      }`}
                    >
                      {live ? <span className="absolute inset-0 animate-ping rounded-full border border-orange" /> : null}
                      {status === "completed" ? "✓" : bad ? "!" : index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{agentLabel(agent)}</p>
                        <StatusChip status={live && status !== "running" ? "running" : status} />
                      </div>
                      {text ? (
                        <p className={`mt-1.5 text-xs leading-relaxed break-words ${bad ? "text-destructive" : "text-muted-foreground"}`}>{text}</p>
                      ) : (
                        <p className="mt-1.5 text-xs text-muted-foreground">{live ? "Request in flight." : "Waiting to run."}</p>
                      )}
                      {project && step && status !== "pending" ? (
                        <button
                          type="button"
                          onClick={() => void regenerate(agent)}
                          disabled={busy !== null}
                          className="mt-2 font-mono text-[0.6875rem] tracking-[0.1em] text-orange uppercase underline-offset-4 hover:underline disabled:opacity-50"
                        >
                          {busy === agent ? "Regenerating…" : "Regenerate"}
                        </button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
            {project?.brand?.artworkNote ? <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{project.brand.artworkNote}</p> : null}
          </div>

          {project?.brand ? (
            <div>
              <p className="eyebrow !text-molten">Generated assets</p>
              <ul className="mt-4 grid grid-cols-2 gap-2">
                {(["logo", "profile", "x", "dex", "metadata"] as const).map((kind) => (
                  <li key={kind}>
                    <a
                      href={`/api/projects/${project.id}/assets/${kind}`}
                      className="group block overflow-hidden rounded-md border border-hairline bg-card transition-colors hover:border-molten"
                    >
                      {kind !== "metadata" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`/api/projects/${project.id}/assets/${kind}`} alt={`${kind} asset`} className="aspect-[4/3] w-full bg-foreground/5 object-contain" />
                      ) : (
                        <span className="grid aspect-[4/3] place-items-center font-mono text-xs text-muted-foreground">{"{ JSON }"}</span>
                      )}
                      <span className="block border-t border-hairline px-2.5 py-1.5 font-mono text-[0.6875rem] tracking-[0.1em] uppercase group-hover:text-orange">{kind}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {project ? (
            <div>
              <p className="eyebrow !text-molten">Publishing</p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Publishing makes the site public at /p/{project.slug}. Token deployment is a separate wallet-signed step.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" onClick={() => void publish("published")} disabled={busy !== null}>
                  {busy === "published" ? "Publishing…" : "Publish"}
                </Button>
                <Button type="button" variant="outline" onClick={() => void publish("draft")} disabled={busy !== null}>
                  Unpublish
                </Button>
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {/* Mobile sticky action bar (same handlers as the toolbar) */}
      <div data-tone="charcoal" className="tone-charcoal fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-carbon/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-molten/70 via-molten/20 to-transparent" />
        <div className="page-grid flex gap-2 py-3">
          <Button type="button" size="lg" className="flex-1" onClick={() => void run()} disabled={busy !== null}>
            {running ? "Running the next agent…" : "Run agents"}
            {running ? null : <ArrowUpRight />}
          </Button>
          <Button type="button" size="lg" variant="outline" onClick={() => void save()} disabled={busy !== null}>
            Save
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="mx-auto grid min-h-[28rem] max-w-[900px] place-items-center rounded-md border border-dashed border-ash/25 bg-carbon/75 p-8 backdrop-blur-sm">
      <div className="w-full max-w-md text-center">
        <div aria-hidden className="mx-auto mb-8 grid gap-2 rounded-md border border-ash/15 bg-ash/5 p-4 text-left">
          <div className="flex items-center gap-2">
            <span className="size-6 rounded-sm bg-molten/80" />
            <span className="h-2 w-20 rounded bg-ash/15" />
          </div>
          <span className="mt-3 h-6 w-3/4 rounded bg-ash/15" />
          <span className="h-2 w-1/2 rounded bg-ash/10" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <span className="h-14 rounded bg-ash/10" />
            <span className="h-14 rounded bg-ash/10" />
            <span className="h-14 rounded bg-ash/10" />
          </div>
        </div>
        <p className="font-display text-2xl leading-tight">No project yet</p>
        <p className="mt-2 text-sm leading-relaxed text-ash/70">
          Describe the project on the left, then run the agents. The live preview opens once the project is saved.
        </p>
      </div>
    </div>
  );
}

type ProjectUtility = "analytics" | "meme" | "arcade";

const selectClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 [color-scheme:dark] text-sm text-foreground outline-none focus-visible:border-orange focus-visible:ring-1 focus-visible:ring-orange md:text-sm";

function StatusChip({ status }: { status: AgentStatus }) {
  if (status === "running") {
    return (
      <Badge variant="outline">
        <span className="size-1.5 animate-pulse rounded-full bg-orange" />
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
      <legend className="eyebrow float-left mb-4 w-full !text-molten">{title}</legend>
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
