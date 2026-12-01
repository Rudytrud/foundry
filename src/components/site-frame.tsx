import Link from "next/link";
import { ContractAddress } from "@/components/contract-address";
import { Wordmark } from "@/components/logo";
import { SiteNav } from "@/components/site-nav";

export function SiteFrame({ children, flush = false }: { children: React.ReactNode; flush?: boolean }) {
  const social = process.env.NEXT_PUBLIC_X_URL;
  return (
    <div data-tone="charcoal" className="tone-charcoal carbon-surface min-h-screen">
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-carbon px-4 py-2 text-sm text-ash focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="content" className={flush ? "" : "pt-[var(--nav-h)]"}>
        {children}
      </main>
      <footer data-tone="charcoal" className="tone-charcoal relative border-t border-ash/10 bg-[#0d0e0c]">
        <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-molten to-transparent opacity-70" />
        <div className="page-grid grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark tone="molten" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Where ideas are forged.
            </p>
          </div>
          <FooterColumn
            title="Product"
            items={[
              ["/build", "Start forging"],
              ["/explore", "Explore"],
              ["/studio", "Studio"],
            ]}
          />
          <FooterColumn
            title="Resources"
            items={[
              ["/docs", "Documentation"],
              ["/status", "Status"],
            ]}
            external={social ? [[social, "X"]] : []}
          />
          <FooterColumn
            title="Legal"
            items={[
              ["/terms", "Terms"],
              ["/privacy", "Privacy"],
            ]}
          />
        </div>
        <div className="page-grid border-t border-hairline py-5">
          <ContractAddress label="Contract Address" />
        </div>
        <div className="page-grid flex flex-col gap-2 border-t border-hairline py-5 sm:flex-row sm:justify-between">
          <p className="eyebrow">© Foundry</p>
          <p className="eyebrow">Solana · Token-2022 via Phantom or Solflare</p>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({
  title,
  items,
  external = [],
}: {
  title: string;
  items: string[][];
  external?: string[][];
}) {
  return (
    <div className="md:col-span-2">
      <p className="text-sm font-semibold text-ash">{title}</p>
      <ul className="mt-5 space-y-3 text-sm">
        {items.map(([href, label]) => (
          <li key={href}>
            <Link href={href as string} className="text-foreground/80 transition-colors hover:text-orange">
              {label}
            </Link>
          </li>
        ))}
        {external.map(([href, label]) => (
          <li key={href}>
            <a href={href} className="text-foreground/80 transition-colors hover:text-orange">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
