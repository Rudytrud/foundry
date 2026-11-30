import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/integrations";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const destination = new URL("/account", url.origin);
  if (!isSupabaseConfigured()) {
    destination.pathname = "/login";
    destination.searchParams.set("error", "supabase");
    return NextResponse.redirect(destination);
  }
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect(destination);
  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    destination.pathname = "/login";
    destination.searchParams.set("error", error.message);
  }
  return NextResponse.redirect(destination);
}
