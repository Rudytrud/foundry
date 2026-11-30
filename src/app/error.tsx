"use client";

import { SiteFrame } from "@/components/site-frame";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <SiteFrame>
      <h1 className="font-display text-4xl">The page failed.</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">{error.message}</p>
      <Button type="button" className="mt-4" onClick={reset}>
        Try again
      </Button>
    </SiteFrame>
  );
}
