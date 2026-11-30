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
      <div className="page-grid py-8 lg:py-12">
        <div className="overflow-hidden rounded-xl border border-hairline">
          <PublicSite
            project={project}
            market={market.listing}
            marketDetail={market.detail}
            scores={scores}
          />
        </div>
      </div>
    </SiteFrame>
  );
}
