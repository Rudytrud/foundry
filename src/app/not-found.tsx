import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <h1 className="font-display text-5xl">Nothing on the floor.</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        That cast is not in this store, or it belongs to another session.
      </p>
      <Link href="/explore" className="mt-6 inline-block underline">
        Back to explore
      </Link>
    </SiteFrame>
  );
}
