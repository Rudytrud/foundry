import Link from "next/link";
import { HeroPrompt } from "@/components/hero-prompt";
import { ProductDemo } from "@/components/product-demo";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { getProjectStore } from "@/lib/projects";
import type { Project } from "@/lib/projects/model";

export const dynamic = "force-dynamic";

const agents = [
  ["Brand Agent", "Names, palette, and the geometric mark. Artwork is requested only when an image provider is configured."],
  ["Design Agent", "Sets the type and the split layout used by every project site."],
  ["Build Agent", "Selects one of the three utility templates and the page sections."],
  ["Launch Agent", "Prepares metadata and the unsigned Token-2022 transaction. It does not sign."],
  ["Content Agent", "Writes the bio, introduction, and announcement when a model is configured."],
  ["Validation Agent", "Checks identity, links, supply, copy, and template consistency."],
];

export default async function HomePage() {
  let projects: Project[] = [];
  let error: string | null = null;
  try {
    projects = (await (await getProjectStore()).listPublished()).slice(0, 4);
  } catch (caught) {
    error = isIntegrationError(caught) ? caught.message : "Projects could not be loaded.";
  }

  return (
    <SiteFrame>
      <HeroPrompt />
      <ProductDemo />
      <section className="border-t border-[#DCDAD4]">
        <div className="mx-auto w-full max-w-6xl px-5 py-20">
          <h2 className="font-display max-w-xl text-5xl leading-[0.95]">One idea. An entire team.</h2>
          <p className="mt-4 max-w-lg text-[#73736F]">
            Foundry runs six agents in order. Each one writes structured project state. A step that needs a model stops if no provider is configured.
          </p>
          <ol className="mt-10 divide-y divide-[#DCDAD4] border-y border-[#DCDAD4]">
            {agents.map(([name, copy], index) => (
              <li key={name} className="grid gap-2 py-4 sm:grid-cols-[180px_1fr] sm:gap-8">
                <p className="text-sm text-[#73736F]">0{index + 1}</p>
                <div>
                  <h3 className="text-lg">{name}</h3>
                  <p className="mt-1 max-w-xl text-sm text-[#73736F]">{copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="how-it-works" className="border-t border-[#DCDAD4]">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-20 md:grid-cols-3">
          {[
            ["01 — Describe", "Tell Foundry what you want to create."],
            ["02 — Build", "Specialized agents generate and assemble the project's components."],
            ["03 — Launch", "Review the finished project, publish it, and approve the Solana token deployment."],
          ].map(([title, copy]) => (
            <div key={title}>
              <h2 className="text-2xl tracking-tight">{title}</h2>
              <p className="mt-3 text-[#73736F]">{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="border-t border-[#DCDAD4]">
        <div className="mx-auto w-full max-w-6xl px-5 py-20">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl">Explore projects</h2>
            <Link href="/explore" className="text-sm underline">
              Directory
            </Link>
          </div>
          {error ? <p className="mt-6 text-sm">{error}</p> : null}
          {!error && projects.length === 0 ? (
            <div className="mt-8">
              <p className="max-w-lg text-[#73736F]">No published projects yet. A draft is not listed until its owner publishes it.</p>
              <Demonstrations />
            </div>
          ) : (
            <ul className="mt-8 divide-y divide-[#DCDAD4] border-y border-[#DCDAD4]">
              {projects.map((project) => (
                <li key={project.id} className="grid gap-2 py-4 sm:grid-cols-[1fr_160px_160px]">
                  <Link href={`/p/${project.slug}`} className="text-lg">
                    {project.brand?.name} <span className="text-[#73736F]">${project.brand?.ticker}</span>
                  </Link>
                  <span className="text-sm text-[#73736F]">{project.utility}</span>
                  <span className="text-sm text-[#73736F]">{project.launch.mint ? "Deployed" : "Site only"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <section className="border-t border-[#DCDAD4]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-5 py-24">
          <h2 className="font-display max-w-xl text-5xl leading-[0.95] sm:text-7xl">Your next launch starts here.</h2>
          <Link href="/build" className="bg-[#FF5A1F] px-5 py-3 text-sm">
            Start building
          </Link>
        </div>
      </section>
    </SiteFrame>
  );
}

function Demonstrations() {
  const demos = [
    ["Ledger Mark", "Analytics", "A demonstration of the token dashboard. No contract, no market figures."],
    ["Night Arcade", "Arcade", "A demonstration of the score game. Scores are not recorded on this example."],
  ];
  return (
    <div className="mt-8">
      <p className="text-sm text-[#73736F]">Demonstrations. These are not projects and they are not deployed.</p>
      <ul className="mt-3 divide-y divide-[#DCDAD4] border-y border-[#DCDAD4]">
        {demos.map(([name, utility, copy]) => (
          <li key={name} className="grid gap-1 py-4 sm:grid-cols-[180px_120px_1fr]">
            <span>{name}</span>
            <span className="text-sm text-[#73736F]">{utility}</span>
            <span className="text-sm text-[#73736F]">{copy}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
