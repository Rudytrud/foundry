"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createBrowserSupabase } from "@/lib/supabase/client";

export function SignOutButton({ url, publishableKey }: { url: string; publishableKey: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        const supabase = createBrowserSupabase(url, publishableKey);
        await supabase.auth.signOut();
        router.refresh();
      }}
    >
      Sign out
    </Button>
  );
}
