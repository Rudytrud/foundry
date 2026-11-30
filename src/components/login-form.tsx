"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBrowserSupabase } from "@/lib/supabase/client";

export function LoginForm({ url, publishableKey }: { url: string; publishableKey: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(mode: "in" | "up") {
    setBusy(true);
    setError(null);
    setMessage(null);
    const supabase = createBrowserSupabase(url, publishableKey);
    const credentials = { email, password };
    const result =
      mode === "in"
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp({
            ...credentials,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
          });
    setBusy(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    if (mode === "up" && !result.data.session) {
      setMessage("Supabase has not issued a session. Confirm the email, then sign in. Nothing was faked.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <form
      className="grid max-w-md gap-5 rounded-xl border border-hairline bg-card p-6"
      onSubmit={(event) => {
        event.preventDefault();
        void submit("in");
      }}
    >
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          autoComplete="email"
          className="mt-2"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="mt-2"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="lg" disabled={busy}>
          Sign in
        </Button>
        <Button type="button" size="lg" variant="outline" disabled={busy} onClick={() => void submit("up")}>
          Create account
        </Button>
      </div>
    </form>
  );
}
