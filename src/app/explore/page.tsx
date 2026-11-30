import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { SiteFrame } from "@/components/site-frame";
import { Badge } from "@/components/ui/badge";
import { isIntegrationError } from "@/lib/errors";
import { getProjectStore } from "@/lib/projects";

export const dynamic = "force-dynamic";
export const metadata = { title: "Explore" };

const HEADER_COPY =
  "Published Foundry projects. Contract addresses appear only after a confirmed deployment. Market figures are not shown here.";

export default async function ExplorePage() {
  try {
    const store = await getProjectStore();
    const projects = await store.listPublished();
    return (
      <SiteFrame>
        <PageHeader eyebrow="[Directory] Published" title="Explore" accent="projects">
          <p>{HEADER_COPY}</p>
        </PageHeader>
        <div className="page-grid py-12 lg:py-16">
          {projects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-ink/25 p-8 text-sm text-muted-foreground">
              No published projects yet.
            </p>
          ) : (
            <ul className="divide-y divide-hairline border-y border-hairline">
              {projects.map((project, index) => (
                <li key={project.id}>
                  <Reveal className="grid gap-4 py-6 md:grid-cols-[56px_72px_minmax(0,1fr)_220px] md:items-center md:gap-6">
                    <span className="hidden font-mono text-xs tracking-[0.1em] text-muted-foreground md:block">
                      [{String(index + 1).padStart(2, "0")}]
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/projects/${project.id}/assets/logo`} alt={`${project.brand?.name ?? "Project"} logo`} className="size-14 rounded-lg border border-hairline md:size-[72px]" />
                    <div className="min-w-0">
                      <Link href={`/p/${project.slug}`} className="font-display text-3xl leading-none hover:underline decoration-ink/30 underline-offset-4">
                        {project.brand?.name} <span className="font-sans text-sm text-muted-foreground">${project.brand?.ticker}</span>
                      </Link>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{project.brand?.description}</p>
                      <p className="eyebrow mt-3">
                        {project.utility} · {project.publishedAt ? new Date(project.publishedAt).toLocaleDateString("en-US") : ""}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 text-sm md:items-end md:text-right">
                      <Badge variant={project.launch.mint ? "default" : "outline"}>
                        {project.launch.mint ? "Deployed" : "Not deployed"}
                      </Badge>
                      {project.launch.mint ? <p className="break-all font-mono text-xs text-muted-foreground">{project.launch.mint}</p> : null}
                      <Link href={`/p/${project.slug}`} className="inline-flex items-center gap-1 underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                        Website <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-16 grid gap-6 lg:grid-cols-12">
            <p className="eyebrow lg:col-span-4">Demonstrations. Not live projects.</p>
            <ul className="divide-y divide-hairline border-y border-hairline text-sm lg:col-span-8">
              <li className="py-4">Ledger Mark · analytics · no contract</li>
              <li className="py-4">Night Arcade · arcade · no contract</li>
            </ul>
          </div>
        </div>
      </SiteFrame>
    );
  } catch (error) {
    const message = isIntegrationError(error) ? error.message : "The directory could not be loaded.";
    return (
      <SiteFrame>
        <PageHeader eyebrow="[Directory] Error" title="Explore">
          <p role="alert">{message}</p>
        </PageHeader>
      </SiteFrame>
    );
  }
}
