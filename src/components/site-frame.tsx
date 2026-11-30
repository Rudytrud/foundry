import Link from "next/link";
import { Logo } from "@/components/logo";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/studio", label: "Studio" },
  { href: "/account", label: "Account" },
  { href: "/status", label: "Status" },
];

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border/80">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-xl tracking-tight">Foundry</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">{children}</main>
      <footer className="border-t border-border/80">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>Foundry builds a transaction. Your wallet signs it. The cluster confirms it.</p>
          <p>Not an exchange. Not custody. Devnet tokens have no market value.</p>
        </div>
      </footer>
    </div>
  );
}
