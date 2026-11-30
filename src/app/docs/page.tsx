import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";

export const metadata = { title: "Documentation" };

export default function DocsPage() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[Docs] Reference" title="Documentation">
        <p>How Foundry builds, publishes, and deploys a project.</p>
      </PageHeader>
      <article className="page-grid pb-12">
        <div className="divide-y divide-hairline border-b border-hairline">
          <section id="what-foundry-builds" className="grid gap-4 py-8 md:grid-cols-12 md:gap-8">
            <p className="eyebrow md:col-span-3">[01]</p>
            <div className="md:col-span-9">
              <h2 className="font-display text-3xl leading-none">What Foundry builds</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                {"A project is a brand, a fixed website, one of three utilities, launch copy, and an optional Token-2022 mint. Agents write structured fields. They do not emit executable site code."}
              </p>
            </div>
          </section>
          <section id="agents" className="grid gap-4 py-8 md:grid-cols-12 md:gap-8">
            <p className="eyebrow md:col-span-3">[02]</p>
            <div className="md:col-span-9">
              <h2 className="font-display text-3xl leading-none">Agents</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                {"Brand, Design, Build, Content, Validation, then Launch. Each step is a server request. The activity list shows the status returned by that request. Design, Build, Validation, and Launch do not call a model. Brand and Content do, unless you have already entered the fields they would write."}
              </p>
            </div>
          </section>
          <section id="utilities" className="grid gap-4 py-8 md:grid-cols-12 md:gap-8">
            <p className="eyebrow md:col-span-3">[03]</p>
            <div className="md:col-span-9">
              <h2 className="font-display text-3xl leading-none">Utilities</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                {"Analytics reads DexScreener for mainnet mints and shows nothing when the API has no pair. Meme studio uses original layouts and images you upload. Arcade is a timing game with a server-checked score. There is no wagering."}
              </p>
            </div>
          </section>
          <section id="publishing-and-deployment" className="grid gap-4 py-8 md:grid-cols-12 md:gap-8">
            <p className="eyebrow md:col-span-3">[04]</p>
            <div className="md:col-span-9">
              <h2 className="font-display text-3xl leading-none">Publishing and deployment</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                {"Publish makes the site available at /p/project-name. Token deployment is separate. Phantom or Solflare signs a Token-2022 mint on the cluster you chose. Foundry records the mint only after the signature is confirmed and the supply, name, ticker, and metadata URI match. Pump.fun is not integrated: this environment does not have a verified official create API for it."}
              </p>
            </div>
          </section>
          <section id="foundry-token" className="grid gap-4 py-8 md:grid-cols-12 md:gap-8">
            <p className="eyebrow md:col-span-3">[05]</p>
            <div className="md:col-span-9">
              <h2 className="font-display text-3xl leading-none">Foundry token</h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                {"A future token could gate extra generation quota, templates, or project limits. That module is not enabled. The product does not pay rewards, share revenue, or promise a market."}
              </p>
            </div>
          </section>
        </div>
      </article>
    </SiteFrame>
  );
}
