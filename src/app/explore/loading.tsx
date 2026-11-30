import { SiteFrame } from "@/components/site-frame";

export default function ExploreLoading() {
  return (
    <SiteFrame>
      <h1 className="font-display text-4xl">Explore</h1>
      <p className="mt-3 text-sm text-muted-foreground">Loading confirmed casts…</p>
    </SiteFrame>
  );
}
