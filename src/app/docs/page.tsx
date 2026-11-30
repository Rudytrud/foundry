import { SiteFrame } from "@/components/site-frame";

export const metadata = { title: "Documentation" };

export default function DocsPage() {
  return (
    <SiteFrame>
      <article className="mx-auto w-full max-w-3xl px-5 py-14">
        <h1 className="font-display text-5xl">Documentation</h1>
        <div className="mt-8 space-y-8 text-[15px] leading-relaxed">
          <section>
            <h2 className="text-2xl">What Foundry builds</h2>
            <p className="mt-2 text-[#73736F]">
              A project is a brand, a fixed website, one of three utilities, launch copy, and an optional Token-2022 mint. Agents write structured fields. They do not emit executable site code.
            </p>
          </section>
          <section>
            <h2 className="text-2xl">Agents</h2>
            <p className="mt-2 text-[#73736F]">
              Brand, Design, Build, Content, Validation, then Launch. Each step is a server request. The activity list shows the status returned by that request. Design, Build, Validation, and Launch do not call a model. Brand and Content do, unless you have already entered the fields they would write.
            </p>
          </section>
          <section>
            <h2 className="text-2xl">Utilities</h2>
            <p className="mt-2 text-[#73736F]">
              Analytics reads DexScreener for mainnet mints and shows nothing when the API has no pair. Meme studio uses original layouts and images you upload. Arcade is a timing game with a server-checked score. There is no wagering.
            </p>
          </section>
          <section>
            <h2 className="text-2xl">Publishing and deployment</h2>
            <p className="mt-2 text-[#73736F]">
              Publish makes the site available at /p/project-name. Token deployment is separate. Phantom or Solflare signs a Token-2022 mint on the cluster you chose. Foundry records the mint only after the signature is confirmed and the supply, name, ticker, and metadata URI match. Pump.fun is not integrated: this environment does not have a verified official create API for it.
            </p>
          </section>
          <section>
            <h2 className="text-2xl">Foundry token</h2>
            <p className="mt-2 text-[#73736F]">
              A future token could gate extra generation quota, templates, or project limits. That module is not enabled. The product does not pay rewards, share revenue, or promise a market.
            </p>
          </section>
        </div>
      </article>
    </SiteFrame>
  );
}
