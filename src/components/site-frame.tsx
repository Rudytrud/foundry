import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { SiteNav } from "@/components/site-nav";

export function SiteFrame({ children, flush = false }: { children: React.ReactNode; flush?: boolean }) {
  const social = process.env.NEXT_PUBLIC_X_URL;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-charcoal px-4 py-2 text-sm text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="content" className={flush ? "" : "pt-[68px]"}>
        {children}
      </main>
      <footer data-tone="charcoal" className="tone-charcoal border-t-4 border-orange">
        <div className="page-grid grid gap-12 py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark tone="orange" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Imagine it. Build it. Launch it.
            </p>
          </div>
          <FooterColumn
            title="Product"
            items={[
              ["/build", "Build"],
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
        <div className="page-grid flex flex-col gap-2 border-t border-hairline py-5 sm:flex-row sm:justify-between">
          <p className="eyebrow">© Foundry</p>
          <p className="eyebrow">Token-2022 · Solana</p>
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
      <p className="eyebrow">{title}</p>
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
