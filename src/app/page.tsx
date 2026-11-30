import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AgentAssembly } from "@/components/agent-assembly";
import { HeroPrompt } from "@/components/hero-prompt";
import { HowItWorks } from "@/components/how-it-works";
import { ProductDemo } from "@/components/product-demo";
import { Reveal } from "@/components/reveal";
import { Sculpture } from "@/components/sculpture";
import { Showcase } from "@/components/showcase";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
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

  return (
    <SiteFrame flush>
      <HeroPrompt />
      <ProductDemo />
      <AgentAssembly />
      <Showcase projects={projects} error={error} />
      <HowItWorks />

      <section data-tone="orange" className="tone-orange relative overflow-hidden">
        <div className="page-grid grid items-center gap-8 py-24 lg:grid-cols-12 lg:py-32">
          <div className="lg:col-span-7 lg:pr-0">
            <Reveal>
              <h2 className="display-hero" style={{ fontSize: "clamp(3rem, 6.4vw, 7rem)" }}>
                Your next project<br />
                <em>starts here.</em>
              </h2>
              <p className="mt-8 max-w-md text-lg text-charcoal/80">Everything you need to go from an idea to a launch.</p>
              <Link
                href="/build"
                className="mt-10 inline-flex h-14 items-center gap-2 rounded-lg bg-charcoal px-8 text-base font-semibold text-ivory transition-transform hover:-translate-y-0.5"
              >
                Start building <ArrowUpRight className="size-5" />
              </Link>
            </Reveal>
          </div>
          <div className="relative h-[380px] sm:h-[520px] lg:col-span-5 lg:h-[620px]">
            <Sculpture className="absolute inset-0 lg:-inset-x-16" assembled intro={false} />
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
