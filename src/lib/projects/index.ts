import "server-only";

import path from "node:path";
import { IntegrationError } from "@/lib/errors";
import { isSupabaseConfigured, supabasePublicConfig } from "@/lib/integrations";
import { FileProjectStore } from "@/lib/projects/file";
import { SupabaseProjectStore } from "@/lib/projects/supabase";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

let fileStore: FileProjectStore | null = null;

export async function getProjectStore(): Promise<FileProjectStore | SupabaseProjectStore> {
  if (isSupabaseConfigured()) {
    return new SupabaseProjectStore(await createClient(), createAdminClient());
  }
  if (process.env.VERCEL) {
    throw new IntegrationError(
      "This deployment has no Supabase project, so Foundry will not store projects on ephemeral disk.",
      "integration_unconfigured",
      { missing: supabasePublicConfig().missing },
    );
  }
  if (!fileStore) {
    fileStore = new FileProjectStore(path.join(process.cwd(), ".data", "projects.json"));
  }
  return fileStore;
}
