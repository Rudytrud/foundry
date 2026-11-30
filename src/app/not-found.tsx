import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { SiteFrame } from "@/components/site-frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[404] Not found" title="Nothing on the" accent="floor.">
        <p>That page does not exist, or it belongs to another session.</p>
      </PageHeader>
      <div className="page-grid flex flex-wrap gap-3 py-12 lg:py-16">
        <Link href="/explore" className={buttonVariants({ size: "lg" })}>
          Back to explore <ArrowUpRight />
        </Link>
        <Link href="/build" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Start building
        </Link>
      </div>
    </SiteFrame>
  );
}
