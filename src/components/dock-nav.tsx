"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Compass, Hammer, House, UserRound } from "lucide-react";
import { LogoMark } from "@/components/logo";

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/build", label: "Build", icon: Hammer },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/docs", label: "Documentation", icon: BookOpen },
  { href: "/account", label: "Account", icon: UserRound },
];

export function DockNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Quick navigation"
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 sm:bottom-6"
    >
      <ul className="flex items-center gap-1 rounded-full bg-ink p-1.5 pr-2 text-stone shadow-[0_8px_24px_-12px_rgb(14_14_12/0.5)]">
        <li>
          <Link href="/" aria-label="Foundry home" className="flex h-10 items-center pr-3 pl-2 text-stone">
            <LogoMark className="size-6 [&_path]:fill-ink" />
          </Link>
        </li>
        <li aria-hidden="true" className="h-5 w-px bg-stone/20" />
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                title={label}
                className={`grid size-10 place-items-center rounded-full transition-colors focus-visible:outline-stone ${
                  active ? "bg-stone/15 text-stone" : "text-stone/60 hover:text-stone"
                }`}
              >
                <Icon className="size-[18px]" strokeWidth={1.6} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
