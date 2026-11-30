import Link from "next/link";
import { Logo } from "@/components/logo";
import { WalletButton } from "@/components/wallet-button";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/docs", label: "Documentation" },
];

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const social = process.env.NEXT_PUBLIC_X_URL;
  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#171717]">
      <header className="sticky top-0 z-20 border-b border-[#DCDAD4] bg-[#F5F4F0]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-[15px] font-medium tracking-tight">Foundry</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-x-1 text-sm">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="px-2.5 py-2 text-[#171717]">
                {link.label}
              </Link>
            ))}
            <WalletButton />
            <Link href="/build" className="ml-1 bg-[#FF5A1F] px-3 py-2 text-sm text-[#171717]">
              Launch project
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-[#DCDAD4]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-[#73736F] sm:flex-row sm:items-center sm:justify-between">
          <p>From idea to launch.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/docs">Documentation</Link>
            {social ? (
              <a href={social}>X</a>
            ) : null}
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/status">Status</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
