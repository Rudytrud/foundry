import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { SiteFrame } from "@/components/site-frame";
import { supabasePublicConfig } from "@/lib/integrations";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const config = supabasePublicConfig();
  return (
    <SiteFrame>
      <h1 className="font-display text-4xl sm:text-5xl">Sign in</h1>
      {params.error ? (
        <p className="mt-4 max-w-xl text-sm text-destructive">
          {params.error === "supabase"
            ? "Supabase is not configured, so the email link could not be exchanged."
            : params.error}
        </p>
      ) : null}
      {config.configured && config.url && config.publishableKey ? (
        <div className="mt-6">
          <LoginForm url={config.url} publishableKey={config.publishableKey} />
        </div>
      ) : (
        <div className="mt-6 max-w-xl rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          <p>Email sign-in needs Supabase. Foundry will not pretend a session exists.</p>
          <p className="mt-2 font-mono text-xs">Missing: {config.missing.join(", ")}</p>
          <p className="mt-3">
            You can still draft in the studio. Those casts stay in the local file store.{" "}
            <Link className="underline" href="/studio">
              Open the studio
            </Link>
          </p>
        </div>
      )}
    </SiteFrame>
  );
}
