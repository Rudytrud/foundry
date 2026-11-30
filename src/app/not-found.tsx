import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[404] Not found" title="Nothing on the" accent="floor.">
        <p>That page is not in this store, or it belongs to another session.</p>
      </PageHeader>
      <div className="page-grid py-12 lg:py-16">
        <Link href="/explore" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[0.9375rem] font-medium text-stone transition-colors hover:bg-[#2a2a26]">
          Back to explore <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </SiteFrame>
  );
}
