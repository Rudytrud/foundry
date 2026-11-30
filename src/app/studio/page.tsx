import { CastEditor } from "@/components/cast-editor";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { isSupabaseConfigured } from "@/lib/integrations";
import { readActor } from "@/lib/session";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio" };

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string }>;
}) {
  const params = await searchParams;
  let storeError: string | null = null;
  let actor = null as Awaited<ReturnType<typeof readActor>>["actor"];
  try {
    await getStore();
    actor = (await readActor()).actor;
  } catch (error) {
    storeError = isIntegrationError(error) ? error.message : "Persistence is unavailable.";
  }
  return (
    <SiteFrame>
      <h1 className="font-display text-4xl sm:text-5xl">Studio</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted-foreground">
        Write the cast by hand, or ask a model when one is configured. Saving does not touch Solana.
      </p>
      {storeError ? (
        <p className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">{storeError}</p>
      ) : null}
      <CastEditor
        initialPrompt={params.prompt ?? ""}
        persistence={isSupabaseConfigured() ? "supabase" : "local"}
        signedIn={Boolean(actor)}
      />
    </SiteFrame>
  );
}
