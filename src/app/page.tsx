import { Assembly } from "@/components/foundry/assembly";
import { Closing } from "@/components/foundry/closing";
import { Forge } from "@/components/foundry/forge";
import { Hero } from "@/components/foundry/hero";
import { Output, type Persistence } from "@/components/foundry/output";
import { SectionHead } from "@/components/foundry/section";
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
    projects = (await (await getProjectStore()).listPublished()).slice(0, 3);
  } catch (caught) {
    error = isIntegrationError(caught) ? caught.message : "Projects could not be loaded.";
  }
  const persistence: Persistence = isSupabaseConfigured() ? "supabase" : process.env.VERCEL ? "none" : "local";

  return (
    <SiteFrame flush>
      <Hero />

      <Forge />

      <section id="assembly" data-tone="charcoal" className="tone-charcoal relative scroll-mt-[var(--nav-h)] overflow-hidden border-t border-ash/10 bg-carbon">
        <div className="page-grid grid items-center gap-10 py-[var(--section-y)] lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:py-20">
          <SectionHead n="03" name="The Assembly" title="Built with" accent="purpose.">
            More than a token. Foundry creates a complete project with real utility.
          </SectionHead>
          <Assembly />
        </div>
      </section>

      <section id="showcase" data-tone="charcoal" className="tone-charcoal relative scroll-mt-[var(--nav-h)] border-t border-ash/10 bg-carbon">
        <div className="page-grid grid items-center gap-10 py-[var(--section-y)] lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:py-20">
          <SectionHead n="04" name="The Output" title="Forged by" accent="Foundry.">
            Live projects built, published and running on Solana.
          </SectionHead>
          <Output projects={projects} error={error} persistence={persistence} />
        </div>
      </section>

      <Closing />
    </SiteFrame>
  );
}
