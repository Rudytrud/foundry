import Link from "next/link";
import { CastCard } from "@/components/cast-card";
import { SiteFrame } from "@/components/site-frame";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isIntegrationError } from "@/lib/errors";
import { getStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let casts: Awaited<ReturnType<Awaited<ReturnType<typeof getStore>>["listPublished"]>> = [];
  let storeError: string | null = null;
  let persistence: string | null = null;
  try {
    const store = await getStore();
    persistence = store.mode;
    casts = (await store.listPublished()).slice(0, 4);
  } catch (error) {
    storeError = isIntegrationError(error) ? error.message : "The cast list could not be read.";
  }

  return (
    <SiteFrame>
      <section className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <div>
          <p className="text-xs tracking-[0.18em] text-primary uppercase">Solana token foundry</p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight sm:text-7xl">
            Melt a ticker into a mint.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Describe a token, edit the draft, and sign a Token-2022 mint from your own wallet.
            Foundry records a launch only after Solana confirms the signature and the supply is fixed.
          </p>
          <form action="/studio" className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="idea">
              Token idea
            </label>
            <Input
              id="idea"
              name="prompt"
              className="h-11"
              placeholder="A token for the night shift at the brass works"
            />
            <button type="submit" className={cn(buttonVariants({ size: "lg" }), "h-11")}>
              Open the studio
            </button>
          </form>
        </div>
        <aside className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <ol className="space-y-4">
            {[
              ["01", "Describe", "Write it yourself, or ask a configured model for a draft."],
              ["02", "Review", "Name, ticker, supply, and cluster stay editable until you sign."],
              ["03", "Sign", "Your wallet pays the rent. Foundry never holds the mint key."],
            ].map(([step, title, copy]) => (
              <li key={step}>
                <p className="font-mono text-xs text-primary">{step}</p>
                <h2 className="font-display text-2xl">{title}</h2>
                <p className="text-sm text-muted-foreground">{copy}</p>
              </li>
            ))}
          </ol>
          <Link href="/status" className="mt-4 inline-block text-sm underline-offset-4 hover:underline">
            See which integrations are actually configured
          </Link>
        </aside>
      </section>

      <section className="mt-14">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-display text-3xl">Latest confirmed casts</h2>
          <Link href="/explore" className="text-sm text-muted-foreground hover:text-foreground">
            Explore
          </Link>
        </div>
        {storeError ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">{storeError}</p>
        ) : casts.length === 0 ? (
          <p className="rounded-xl bg-card p-6 text-sm text-muted-foreground ring-1 ring-foreground/10">
            No confirmed casts yet{persistence === "local" ? " in the local file store" : ""}. A draft is not listed
            here until a wallet signs and the cluster agrees.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {casts.map((cast) => (
              <CastCard key={cast.id} cast={cast} />
            ))}
          </div>
        )}
      </section>
    </SiteFrame>
  );
}
