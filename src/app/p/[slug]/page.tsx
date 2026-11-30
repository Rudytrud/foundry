import { notFound } from "next/navigation";
import { PublicSite } from "@/components/public-site";
import { SiteFrame } from "@/components/site-frame";
import { lookupMarket } from "@/lib/market";
import { getProjectStore } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await getProjectStore();
  const project = await store.getBySlug(slug);
  if (!project || project.visibility !== "published") notFound();
  const market = await lookupMarket(project.launch.mint, project.cluster);
  const scores = project.utility === "arcade" ? await store.listScores(project.id) : [];
  return (
    <SiteFrame>
      <div data-tone="charcoal" className="tone-charcoal border-b border-hairline">
        <div className="page-grid flex flex-wrap items-center justify-between gap-2 py-3">
          <p className="eyebrow flex items-center gap-2"><span className="size-1.5 rounded-full bg-orange" />Published on Foundry · /p/{slug}</p>
          <p className="eyebrow">{project.launch.mint ? "Token-2022 deployed" : "Token not deployed"}</p>
        </div>
      </div>
      <div className="steel-surface py-8 lg:py-12">
        <div className="page-grid">
        <div data-tone="ivory" className="tone-ivory overflow-hidden rounded-md border border-ash/20 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8),0_0_80px_-40px_rgba(255,81,0,0.35)]">
          <PublicSite
            project={project}
            market={market.listing}
            marketDetail={market.detail}
            scores={scores}
          />
        </div>
        </div>
      </div>
    </SiteFrame>
  );
}
