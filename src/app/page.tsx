import { Assembly } from "@/components/foundry/assembly";
import { Closing } from "@/components/foundry/closing";
import { ForgeLine } from "@/components/foundry/forge-line";
import { Hero } from "@/components/foundry/hero";
import { Output, type Persistence } from "@/components/foundry/output";
import { Runner, SectionHead } from "@/components/foundry/section";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { isSupabaseConfigured } from "@/lib/integrations";
import { getProjectStore } from "@/lib/projects";
import type { Project } from "@/lib/projects/model";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let projects: Project[] = [];
  let error: string | null = null;
  try {
    projects = (await (await getProjectStore()).listPublished()).slice(0, 4);
  } catch (caught) {
    error = isIntegrationError(caught) ? caught.message : "Projects could not be loaded.";
  }
  const persistence: Persistence = isSupabaseConfigured() ? "supabase" : process.env.VERCEL ? "none" : "local";

  return (
    <SiteFrame flush>
      <Hero />

      <section id="forge" data-tone="charcoal" className="tone-charcoal carbon-surface relative scroll-mt-[var(--nav-h)] border-t border-ash/12">
        <div className="page-grid pt-[var(--section-y)]">
          <Runner />
          <div className="mt-10">
            <SectionHead n="02" name="The Forge" title="Ideas in." accent="Projects out.">
              Six AI agents run in a fixed order. Scroll the line to see what each station makes.
            </SectionHead>
          </div>
          <ForgeLine />
        </div>
      </section>

      <section id="assembly" data-tone="charcoal" className="tone-charcoal carbon-surface relative scroll-mt-[var(--nav-h)] border-t border-ash/12">
        <div className="page-grid section-y">
          <Runner />
          <div className="mt-10">
            <SectionHead n="03" name="The Assembly" title="Built with" accent="purpose." tag="Demonstrations · example projects">
              Not just a token. Identity, website, a working utility and launch assets, from one prompt.
            </SectionHead>
          </div>
          <div className="mt-12">
            <Assembly />
          </div>
        </div>
      </section>

      <section id="showcase" data-tone="charcoal" className="tone-charcoal carbon-surface relative scroll-mt-[var(--nav-h)] border-t border-ash/12">
        <div className="page-grid section-y">
          <Runner />
          <div className="mt-10">
            <SectionHead n="04" name="The Output" title="Forged by" accent="Foundry.">
              Finished projects that their owners have published. Live data only.
            </SectionHead>
          </div>
          <div className="mt-12">
            <Output projects={projects} error={error} persistence={persistence} />
          </div>
        </div>
      </section>

      <Closing />
    </SiteFrame>
  );
}
