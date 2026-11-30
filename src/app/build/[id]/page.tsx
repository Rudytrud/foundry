import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/site-frame";
import { Workspace } from "@/components/workspace";
import { isSupabaseConfigured, metadataUri, resolveSiteUrl, rpcForCluster } from "@/lib/integrations";
import { ownsProject } from "@/lib/projects/model";
import { getProjectStore } from "@/lib/projects";
import { readActor } from "@/lib/session";
import { formIssues } from "@/lib/validate";

export const dynamic = "force-dynamic";

function hostOf(url: string | null): string {
  if (!url) return "unconfigured";
  try {
    return new URL(url).host;
  } catch {
    return "unparseable";
  }
}

export default async function BuildProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await getProjectStore();
  const project = await store.get(id);
  const { actor } = await readActor();
  if (!project || !actor || !ownsProject(project, actor)) notFound();
  const rpc = rpcForCluster(project.cluster);
  const site = resolveSiteUrl();
  const uri = site.url ? metadataUri(site.url, project.id) : null;
  const identity = project.brand
    ? formIssues(
        {
          name: project.brand.name,
          ticker: project.brand.ticker,
          tagline: project.brand.tagline,
          description: project.brand.description,
          lore: "",
          website: project.website,
          twitter: project.twitter,
          telegram: project.telegram,
          decimals: project.decimals,
          supplyHuman: "1",
          cluster: project.cluster,
        },
        "launch",
      ).filter((issue) => !issue.startsWith("Supply"))
    : ["Run the agents before signing a mint."];
  const blockers = [
    ...identity,
    ...rpc.missingForBrowser.map((item) => `Browser RPC is missing ${item}.`),
    ...(uri ? [] : ["Set NEXT_PUBLIC_SITE_URL before building the mint."]),
    ...(project.launch.blockers ?? []),
  ];
  return (
    <SiteFrame>
      <Workspace
        initial={project}
        persistence={isSupabaseConfigured() ? "supabase" : "local"}
        launch={{
          rpcUrl: rpc.browserUrl,
          rpcNote: rpc.usingPublicDefault
            ? "Using the public devnet RPC at api.devnet.solana.com. It is rate limited."
            : `RPC host: ${hostOf(rpc.browserUrl)}.`,
          metadataUri: project.launch.metadataUri || uri,
          siteWarning: site.warning,
          blockers: [...new Set(blockers)],
        }}
      />
    </SiteFrame>
  );
}
