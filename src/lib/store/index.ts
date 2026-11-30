import "server-only";

import path from "node:path";
import { IntegrationError } from "@/lib/errors";
import { isSupabaseConfigured, supabasePublicConfig } from "@/lib/integrations";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { FileCastStore } from "@/lib/store/file";
import type { CastStore } from "@/lib/store/memory";
import { SupabaseCastStore } from "@/lib/store/supabase";

let fileStore: FileCastStore | null = null;

export async function getStore(): Promise<CastStore> {
  if (isSupabaseConfigured()) {
    return new SupabaseCastStore(await createClient(), createAdminClient());
  }
  if (process.env.VERCEL) {
    const missing = supabasePublicConfig().missing;
    throw new IntegrationError(
      "This deployment has no Supabase project. Foundry will not store drafts on the ephemeral server disk.",
      "integration_unconfigured",
      { missing },
    );
  }
  if (!fileStore) {
    fileStore = new FileCastStore(path.join(process.cwd(), ".data", "casts.json"));
  }
  return fileStore;
}
