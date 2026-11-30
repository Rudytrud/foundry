import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DockNav } from "@/components/dock-nav";
import { Wordmark } from "@/components/logo";
import { WalletButton } from "@/components/wallet-button";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/#agents", label: "Agents" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/docs", label: "Docs" },
];

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const social = process.env.NEXT_PUBLIC_X_URL;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#content"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-sm text-stone focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="page-grid flex items-center justify-between gap-4 py-5">
          <Link href="/" aria-label="Foundry home" className="text-ink">
            <Wordmark />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-8 text-sm md:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="text-ink/70 transition-colors hover:text-ink">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <WalletButton />
            <Link
              href="/build"
              className="hidden h-10 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-medium text-stone transition-colors hover:bg-[#2a2a26] sm:inline-flex"
            >
              Start building
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>
      <main id="content" className="pt-[76px]">
        {children}
      </main>
      <footer className="border-t border-hairline pb-28">
        <div className="page-grid grid gap-12 py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              From idea to launch. A brand, a site, a utility and a Solana token, from one prompt.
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
      <DockNav />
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
            <Link href={href as string} className="text-ink/80 hover:text-ink">
              {label}
            </Link>
          </li>
        ))}
        {external.map(([href, label]) => (
          <li key={href}>
            <a href={href} className="text-ink/80 hover:text-ink">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
