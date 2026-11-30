import { SiteFrame } from "@/components/site-frame";
import { Workspace } from "@/components/workspace";
import { isSupabaseConfigured } from "@/lib/integrations";

export const dynamic = "force-dynamic";
export const metadata = { title: "Build" };

export default async function BuildPage({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string }>;
}) {
  const params = await searchParams;
  return (
    <SiteFrame>
      <Workspace
        initialPrompt={params.prompt ?? ""}
        persistence={isSupabaseConfigured() ? "supabase" : "local"}
      />
    </SiteFrame>
  );
}
