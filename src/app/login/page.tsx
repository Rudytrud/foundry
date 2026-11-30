import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader eyebrow="[Account] Access" title="Sign" accent="in">
        <p>Sign in to keep projects on your account and publish them to the directory.</p>
      </PageHeader>
      <div className="page-grid py-12 pb-24 lg:py-16">
        {params.error ? (
          <p role="alert" className="mb-6 max-w-xl text-sm text-destructive">
            {params.error === "supabase"
              ? "Supabase is not configured, so the email link could not be exchanged."
              : params.error}
          </p>
        ) : null}
        {config.configured && config.url && config.publishableKey ? (
          <LoginForm url={config.url} publishableKey={config.publishableKey} />
        ) : (
          <div role="alert" className="max-w-xl rounded-md border border-destructive/40 bg-destructive/5 p-5 text-sm">
            <p>Email sign-in needs Supabase. Foundry will not pretend a session exists.</p>
            <p className="mt-2 font-mono text-xs text-destructive">Missing: {config.missing.join(", ")}</p>
            <p className="mt-3 text-muted-foreground">
              You can still draft in the builder. Those projects stay in the local file store.{" "}
              <Link className="text-foreground underline decoration-current/40 underline-offset-4 hover:decoration-current" href="/build">
                Open the builder
              </Link>
            </p>
          </div>
        )}
      </div>
    </SiteFrame>
  );
}
