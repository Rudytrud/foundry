import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabasePublicConfig } from "@/lib/integrations";
import { IntegrationError } from "@/lib/errors";

export async function createClient() {
  const config = supabasePublicConfig();
  if (!config.configured || !config.url || !config.publishableKey) {
    throw new IntegrationError("Supabase auth is not configured.", "integration_unconfigured", {
      missing: config.missing,
    });
  }
  const cookieStore = await cookies();
  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies. The proxy/middleware refresh does.
        }
      },
    },
  });
}
