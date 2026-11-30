import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";

export default function ExploreLoading() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[Directory] Loading" title="Explore">
        <p className="flex items-center gap-2"><span className="size-2 animate-pulse rounded-full bg-charcoal" />Loading published projects…</p>
      </PageHeader>
    </SiteFrame>
  );
}
