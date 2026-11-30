import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";

export default function ExploreLoading() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[Directory] Loading" title="Explore">
        <p>Loading published projects…</p>
      </PageHeader>
    </SiteFrame>
  );
}
