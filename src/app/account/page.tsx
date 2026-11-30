import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { SiteFrame } from "@/components/site-frame";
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
        <div className="mx-auto w-full max-w-6xl px-5 py-14">
          <h1 className="font-display text-5xl">Account</h1>
          {configured ? (
            actor ? (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#73736F]">
                <span>Signed in{email ? ` as ${email}` : ""}.</span>
                {config.url && config.publishableKey ? (
                  <SignOutButton url={config.url} publishableKey={config.publishableKey} />
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-[#73736F]">
                <Link className="underline" href="/login">Sign in</Link> to keep projects on your account.
              </p>
            )
          ) : (
            <p className="mt-3 max-w-xl text-[#73736F]">
              Supabase is not configured. Drafts in this browser stay in the local file store.
            </p>
          )}
          <ul className="mt-8 divide-y divide-[#DCDAD4] border-y border-[#DCDAD4]">
            {projects.length === 0 ? <li className="py-4 text-sm text-[#73736F]">No projects yet.</li> : null}
            {projects.map((project) => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <Link href={`/build/${project.id}`} className="text-lg">
                  {project.brand?.name || project.preferredName || "Untitled"}
                </Link>
                <span className="text-sm text-[#73736F]">
                  {project.visibility === "published" ? "Published" : "Draft"}
                  {project.launch.mint ? " · deployed" : ""}
                </span>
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
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h1 className="font-display text-5xl">Account</h1>
          <p className="mt-4 text-sm">{message}</p>
        </div>
      </SiteFrame>
    );
  }
}
