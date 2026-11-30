import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { SignOutButton } from "@/components/sign-out-button";
import { SiteFrame } from "@/components/site-frame";
import { Badge } from "@/components/ui/badge";
import { isIntegrationError } from "@/lib/errors";
import { isSupabaseConfigured, supabasePublicConfig } from "@/lib/integrations";
import { getProjectStore } from "@/lib/projects";
import { readActor } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account" };

export default async function AccountPage() {
  const configured = isSupabaseConfigured();
  const config = supabasePublicConfig();
  try {
    const store = await getProjectStore();
    const { actor, email } = await readActor();
    const projects = actor ? await store.listForActor(actor) : [];
    return (
      <SiteFrame>
        <PageHeader eyebrow="[Account]" title="Your" accent="projects">
          {configured ? (
            actor ? (
              <div className="flex flex-wrap items-center gap-3">
                <span>Signed in{email ? ` as ${email}` : ""}.</span>
                {config.url && config.publishableKey ? (
                  <SignOutButton url={config.url} publishableKey={config.publishableKey} />
                ) : null}
              </div>
            ) : (
              <p>
                <Link className="underline decoration-current/40 underline-offset-4 hover:decoration-current" href="/login">Sign in</Link> to keep projects on your account.
              </p>
            )
          ) : (
            <p>Supabase is not configured. Drafts in this browser stay in the local file store.</p>
          )}
        </PageHeader>
        <div className="page-grid py-12 lg:py-16">
          <ul className="divide-y divide-hairline border-y border-hairline">
            {projects.length === 0 ? <li className="py-8 text-sm text-muted-foreground">No projects yet. <Link className="text-foreground underline underline-offset-4" href="/build">Start building</Link>.</li> : null}
            {projects.map((project, index) => (
              <li key={project.id}>
                <Link href={`/build/${project.id}`} className="group -mx-3 flex flex-wrap items-center justify-between gap-3 px-3 py-5 transition-colors hover:bg-orange/10">
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-xs tracking-[0.1em] text-muted-foreground">[{String(index + 1).padStart(2, "0")}]</span>
                    <span className="font-display text-3xl leading-none group-hover:underline decoration-current/40 underline-offset-4">
                      {project.brand?.name || project.preferredName || "Untitled"}
                    </span>
                  </span>
                  <span className="flex gap-2">
                    <Badge variant={project.visibility === "published" ? "default" : "outline"}>
                      {project.visibility === "published" ? "Published" : "Draft"}
                    </Badge>
                    {project.launch.mint ? <Badge variant="secondary">Deployed</Badge> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </SiteFrame>
    );
  } catch (error) {
    const message = isIntegrationError(error) ? error.message : "Account data could not be loaded.";
    return (
      <SiteFrame>
        <PageHeader eyebrow="[Account] Error" title="Account">
          <p role="alert">{message}</p>
        </PageHeader>
      </SiteFrame>
    );
  }
}
