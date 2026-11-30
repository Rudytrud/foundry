import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { clusterLabel, formatSupply, shortAddress } from "@/lib/format";
import type { Cast } from "@/lib/types";

export function CastCard({ cast }: { cast: Cast }) {
  const href = cast.status === "published" && cast.mint ? `/t/${cast.mint}` : `/cast/${cast.id}`;
  return (
    <Link
      href={href}
      className="group flex gap-4 rounded-md border border-hairline bg-card p-3 transition-colors hover:border-orange"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/mark/${cast.id}`}
        alt={`${cast.name} mark`}
        className="size-20 shrink-0 rounded-md border border-hairline bg-background"
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-display text-xl">{cast.name}</h3>
          <Badge variant="secondary">${cast.ticker}</Badge>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {cast.tagline || cast.description || "No description yet."}
        </p>
        <p className="eyebrow mt-3 leading-snug">
          {clusterLabel(cast.cluster)} · {formatSupply(cast.supplyBaseUnits, cast.decimals)} ·{" "}
          {cast.mint ? shortAddress(cast.mint) : cast.status}
        </p>
      </div>
    </Link>
  );
}
