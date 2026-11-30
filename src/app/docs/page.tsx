import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";
import { isSupabaseConfigured } from "@/lib/integrations";

export const dynamic = "force-dynamic";
export const metadata = { title: "Documentation" };

type Section = { id: string; title: string; body: React.ReactNode };

export default function DocsPage() {
  const supabase = isSupabaseConfigured();

  const sections: Section[] = [
    {
      id: "what-foundry-builds",
      title: "What Foundry builds",
      body: (
        <>
          <p>
            A project is a brand (name, ticker, palette, logo), a fixed website template, one of three utilities, launch copy, and an optional Token-2022 mint.
          </p>
          <p>
            Agents write structured fields. They do not emit executable site code, so a published site can only ever be the template filled with those fields.
          </p>
        </>
      ),
    },
    {
      id: "agents",
      title: "The six agents",
      body: (
        <>
          <p>
            The pipeline runs in this order: <b>Brand</b>, <b>Design</b>, <b>Build</b>, <b>Content</b>, <b>Validation</b>, <b>Launch</b>. Each step is one server request, and the builder shows the status that request returned. Nothing in the activity list is simulated.
          </p>
          <ul>
            <li><b>Brand</b> writes the name, ticker, tagline, description and palette. The logo is a geometric mark built in code unless an image model is explicitly configured. It calls the configured model unless you already filled those fields.</li>
            <li><b>Design</b> sets the editorial layout from the brand palette. It does not call a model.</li>
            <li><b>Build</b> configures the chosen utility template (analytics, meme studio or arcade); no arbitrary code is generated. It does not call a model.</li>
            <li><b>Content</b> writes the X bio, introduction post and announcement. It calls the model unless you entered them.</li>
            <li><b>Validation</b> checks name, ticker, supply, decimals, links and metadata length. It does not call a model.</li>
            <li><b>Launch</b> prepares the metadata URI and Token-2022 transaction inputs, and records any blockers (site URL, RPC, validation). It does not deploy anything by itself.</li>
          </ul>
          <p>Any agent can be regenerated after a run. A failed or blocked agent shows the error returned by the server.</p>
        </>
      ),
    },
    {
      id: "utilities",
      title: "Utilities",
      body: (
        <ul>
          <li><b>Token analytics</b> reads DexScreener for mainnet mints and shows nothing when the API has no pair. Devnet tokens have no market data.</li>
          <li><b>Meme studio</b> uses original layouts plus images you upload. Export is a PNG rendered in your browser.</li>
          <li><b>Arcade</b> is a timing game with a server-checked score. There is no wagering.</li>
        </ul>
      ),
    },
    {
      id: "publishing-and-deployment",
      title: "Publishing and deployment",
      body: (
        <>
          <p>
            <b>Publishing</b> makes the website available at <code>/p/project-name</code> and lists it in Explore. It is reversible with Unpublish.
          </p>
          <p>
            <b>Token deployment is separate.</b> Foundry deploys a <b>Token-2022</b> mint: your Phantom or Solflare wallet signs the transaction on the cluster you chose (devnet or mainnet). Foundry builds the transaction, simulates it, and asks the wallet to approve it. It never holds your keys.
          </p>
          <p>
            A mint is recorded as deployed only after the signature is confirmed on chain and the supply, name, ticker and metadata URI match what you prepared.
          </p>
          <p>
            <b>Pump.fun is not integrated.</b> Foundry does not have a verified official create API for it, so it does not claim to launch there.
          </p>
        </>
      ),
    },
    {
      id: "persistence",
      title: "Where projects are stored",
      body: (
        <>
          <p>
            This instance is currently using{" "}
            <b>{supabase ? "Supabase" : "the local file store"}</b>.
          </p>
          <ul>
            <li>
              <b>Supabase</b> (when configured): projects belong to your account and survive restarts. Publishing and scores also need the server-side secret key.
            </li>
            <li>
              <b>Local file store</b> (development fallback): projects are written to <code>.data/projects.json</code> on the machine running Foundry and are tied to a guest cookie. This is not Supabase and is not shared between machines. Production hosting without Supabase refuses to store projects instead of using temporary disk.
            </li>
          </ul>
          <p>
            The <Link href="/status">status page</Link> shows the live result of the persistence check.
          </p>
        </>
      ),
    },
    {
      id: "model-and-keys",
      title: "Model and keys",
      body: (
        <p>
          Brand and Content use whichever provider has a key on the server (OpenAI, an AI gateway, or Groq). Keys never reach the browser. With no key set the model-backed agents report a blocker; Foundry does not substitute a fake draft.
        </p>
      ),
    },
    {
      id: "foundry-token",
      title: "Foundry token",
      body: (
        <p>
          A future token could gate extra generation quota, templates or project limits. That module is not enabled. The product does not pay rewards, share revenue or promise a market.
        </p>
      ),
    },
  ];

  return (
    <SiteFrame>
      <PageHeader eyebrow="[Docs] Reference" title="How it" accent="works">
        <p>The detail behind the three steps: what each agent does, what publishing means, and exactly how a Token-2022 mint is deployed.</p>
      </PageHeader>
      <div className="page-grid grid gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
          <p className="eyebrow">On this page</p>
          <ol className="mt-4 space-y-1 border-l border-hairline">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="-ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-orange hover:text-foreground"
                >
                  <span className="font-mono text-xs text-orange">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="lg:col-span-9">
          <div className="divide-y divide-hairline border-b border-hairline">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24 py-10 first:pt-0">
                <p className="eyebrow !text-orange">[{String(index + 1).padStart(2, "0")}]</p>
                <h2 className="mt-3 text-3xl leading-none font-bold tracking-[-0.04em] sm:text-4xl">{section.title}</h2>
                <div className="docs-prose mt-5 max-w-2xl space-y-4 leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_b]:font-semibold [&_b]:text-foreground [&_code]:rounded [&_code]:bg-secondary [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8125rem] [&_code]:text-foreground [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-orange">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </SiteFrame>
  );
}
