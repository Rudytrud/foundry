import Link from "next/link";
import { CastCard } from "@/components/cast-card";
import { SignOutButton } from "@/components/sign-out-button";
import { SiteFrame } from "@/components/site-frame";
import { isIntegrationError } from "@/lib/errors";
import { isSupabaseConfigured, supabasePublicConfig } from "@/lib/integrations";
import { readActor } from "@/lib/session";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account" };

export default async function AccountPage() {
  const configured = isSupabaseConfigured();
  try {
    const store = await getStore();
    const { actor, email } = await readActor();
    const casts = actor ? await store.listForActor(actor) : [];
    return (
      <SiteFrame>
        <h1 className="font-display text-4xl sm:text-5xl">Account</h1>
        {configured ? (
          actor ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span>Signed in{email ? ` as ${email}` : ""}.</span>
              <SignOutButton url={supabasePublicConfig().url!} publishableKey={supabasePublicConfig().publishableKey!} />
            </div>
          ) : (
            <p className="mt-3 text-muted-foreground">
              Supabase auth is configured. <Link className="underline" href="/login">Sign in</Link> to keep casts on your account.
            </p>
          )
        ) : (
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Supabase is not configured, so this browser has a local guest session stored in{" "}
            <span className="font-mono">.data/casts.json</span>. It is not an account and it will not follow you to another machine.
          </p>
        )}
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {casts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No casts for this session yet.</p>
          ) : (
            casts.map((cast) => <CastCard key={cast.id} cast={cast} />)
          )}
        </div>
      </SiteFrame>
    );
  } catch (error) {
    const message = isIntegrationError(error) ? error.message : "Account data could not be loaded.";
    return (
      <SiteFrame>
        <h1 className="font-display text-4xl">Account</h1>
        <p className="mt-4 text-sm text-destructive">{message}</p>
      </SiteFrame>
    );
  }
}
