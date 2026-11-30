"use client";

import { SiteFrame } from "@/components/site-frame";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader eyebrow="[500] Error" title="The page" accent="failed." tone="charcoal">
        <p role="alert">{error.message}</p>
      </PageHeader>
      <div className="page-grid py-12 lg:py-16">
        <Button type="button" size="lg" onClick={reset}>
          Try again
        </Button>
      </div>
    </SiteFrame>
  );
}
