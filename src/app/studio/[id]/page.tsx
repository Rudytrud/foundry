import { notFound } from "next/navigation";
import { CastEditor } from "@/components/cast-editor";
import { SiteFrame } from "@/components/site-frame";
import { isSupabaseConfigured } from "@/lib/integrations";
import { readActor } from "@/lib/session";
import { getStore } from "@/lib/store";
import { castToForm } from "@/lib/validate";

export const dynamic = "force-dynamic";

export default async function EditCastPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await getStore();
  const { actor } = await readActor();
  const cast = await store.get(id);
  const owns =
    cast &&
    actor &&
    (actor.kind === "user" ? cast.ownerId === actor.userId : cast.guestKey === actor.guestKey);
  if (!cast || !owns || cast.status === "published") notFound();
  return (
    <SiteFrame>
      <h1 className="font-display text-4xl">Edit {cast.name}</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Changes stay off chain until you sign a mint.</p>
      <CastEditor
        castId={cast.id}
        initial={castToForm(cast)}
        persistence={isSupabaseConfigured() ? "supabase" : "local"}
        signedIn={actor?.kind === "user"}
      />
    </SiteFrame>
  );
}
