import "server-only";

import { cookies } from "next/headers";
import { IntegrationError } from "@/lib/errors";
import { createGuestKey } from "@/lib/ids";
import { isSupabaseConfigured } from "@/lib/integrations";
import { createClient } from "@/lib/supabase/server";
import type { Actor } from "@/lib/types";

export const GUEST_COOKIE = "foundry_guest";

export async function readActor(): Promise<{ actor: Actor | null; email: string | null }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { actor: null, email: null };
    return { actor: { kind: "user", userId: data.user.id }, email: data.user.email ?? null };
  }
  const jar = await cookies();
  const key = jar.get(GUEST_COOKIE)?.value;
  if (!key) return { actor: null, email: null };
  return { actor: { kind: "guest", guestKey: key }, email: null };
}

export async function requireActor(): Promise<Actor> {
  const { actor } = await readActor();
  if (actor) return actor;
  if (isSupabaseConfigured()) {
    throw new IntegrationError("Sign in before saving a cast.", "forbidden");
  }
  const key = createGuestKey();
  const jar = await cookies();
  jar.set(GUEST_COOKIE, key, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return { kind: "guest", guestKey: key };
}
