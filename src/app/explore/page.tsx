import { CastCard } from "@/components/cast-card";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { getStore } from "@/lib/store";
import type { Cluster } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Explore" };

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ cluster?: string }>;
}) {
  const params = await searchParams;
  const cluster: Cluster | undefined =
    params.cluster === "devnet" || params.cluster === "mainnet-beta" ? params.cluster : undefined;
  try {
    const store = await getStore();
    const casts = await store.listPublished(cluster);
    return (
      <SiteFrame>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl">Explore</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Only casts whose mint transaction was confirmed on chain.{" "}
              {store.mode === "local" ? "This list is the local file store." : "This list is Supabase."}
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            <Filter href="/explore" active={!cluster} label="All" />
            <Filter href="/explore?cluster=devnet" active={cluster === "devnet"} label="Devnet" />
            <Filter href="/explore?cluster=mainnet-beta" active={cluster === "mainnet-beta"} label="Mainnet" />
          </div>
        </div>
        {casts.length === 0 ? (
          <p className="mt-8 rounded-xl bg-card p-6 text-sm text-muted-foreground ring-1 ring-foreground/10">
            Nothing confirmed{cluster ? ` on ${cluster}` : ""} yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {casts.map((cast) => (
              <CastCard key={cast.id} cast={cast} />
            ))}
          </div>
        )}
      </SiteFrame>
    );
  } catch (error) {
    const message = isIntegrationError(error) ? error.message : "The explore list failed to load.";
    return (
      <SiteFrame>
        <h1 className="font-display text-4xl">Explore</h1>
        <p className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">{message}</p>
      </SiteFrame>
    );
  }
}

function Filter({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <a
      href={href}
      className={`rounded-full px-3 py-1 ring-1 ${active ? "bg-primary text-primary-foreground ring-primary" : "ring-foreground/15 text-muted-foreground"}`}
    >
      {label}
    </a>
  );
}
