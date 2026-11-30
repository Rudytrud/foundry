import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { getProjectStore } from "@/lib/projects";

export const dynamic = "force-dynamic";
export const metadata = { title: "Explore" };

export default async function ExplorePage() {
  try {
    const store = await getProjectStore();
    const projects = await store.listPublished();
    return (
      <SiteFrame>
        <div className="mx-auto w-full max-w-6xl px-5 py-14">
          <h1 className="font-display text-5xl">Explore</h1>
          <p className="mt-3 max-w-xl text-[#73736F]">
            Published Foundry projects. Contract addresses appear only after a confirmed deployment. Market figures are not shown here.
          </p>
          {projects.length === 0 ? (
            <p className="mt-10 border border-[#DCDAD4] bg-white p-6 text-sm text-[#73736F]">
              No published projects yet.
            </p>
          ) : (
            <ul className="mt-10 divide-y divide-[#DCDAD4] border-y border-[#DCDAD4]">
              {projects.map((project) => (
                <li key={project.id} className="grid gap-2 py-5 md:grid-cols-[72px_1fr_140px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/projects/${project.id}/assets/logo`} alt="" className="size-14 border border-[#DCDAD4]" />
                  <div>
                    <Link href={`/p/${project.slug}`} className="text-xl">
                      {project.brand?.name} <span className="text-[#73736F]">${project.brand?.ticker}</span>
                    </Link>
                    <p className="mt-1 text-sm text-[#73736F]">{project.brand?.description}</p>
                    <p className="mt-2 text-xs text-[#73736F]">
                      {project.utility} · {project.publishedAt ? new Date(project.publishedAt).toLocaleDateString("en-US") : ""}
                    </p>
                  </div>
                  <div className="text-sm">
                    <p>{project.launch.mint ? "Deployed" : "Not deployed"}</p>
                    {project.launch.mint ? <p className="mt-1 break-all text-[#73736F]">{project.launch.mint}</p> : null}
                    <Link href={`/p/${project.slug}`} className="mt-2 inline-block underline">
                      Website
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-12">
            <p className="text-sm text-[#73736F]">Demonstrations. Not live projects.</p>
            <ul className="mt-3 text-sm">
              <li className="border-t border-[#DCDAD4] py-3">Ledger Mark · analytics · no contract</li>
              <li className="border-t border-[#DCDAD4] py-3">Night Arcade · arcade · no contract</li>
            </ul>
          </div>
        </div>
      </SiteFrame>
    );
  } catch (error) {
    const message = isIntegrationError(error) ? error.message : "The directory could not be loaded.";
    return (
      <SiteFrame>
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h1 className="font-display text-5xl">Explore</h1>
          <p className="mt-4 text-sm">{message}</p>
        </div>
      </SiteFrame>
    );
  }
}
