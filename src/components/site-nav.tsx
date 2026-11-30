"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { WalletButton } from "@/components/wallet-button";

type Surface = "dark" | "light";

/** s12: The Forge · Showcase · Documentation · Connect wallet · Start forging */
const links = [
  { href: "/#forge", label: "The Forge" },
  { href: "/#showcase", label: "Showcase" },
  { href: "/docs", label: "Documentation" },
];

/** Fixed top bar. Reads the [data-tone] section beneath it so it is always legible over art or paper. */
export function SiteNav() {
  const [surface, setSurface] = useState<Surface>("dark");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const probe = 34;
      let found: Surface = "light";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) found = el.dataset.tone === "ivory" ? "light" : "dark";
      });
      setSurface(found);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const dark = open || surface === "dark";
  const bar = scrolled || open
    ? dark
      ? "bg-carbon/88 backdrop-blur-md border-ash/12"
      : "bg-ash/90 backdrop-blur-md border-carbon/12"
    : dark
      ? "bg-gradient-to-b from-carbon/75 to-transparent border-transparent"
      : "bg-transparent border-transparent";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,color,border-color] duration-500 ${dark ? "text-ash" : "text-carbon"} ${bar}`}
    >
      <div className="page-grid flex h-[var(--nav-h)] items-center justify-between gap-4">
        <Link href="/" aria-label="Foundry home" className="inline-flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <LogoMark tone={dark ? "molten" : "charcoal"} className="size-8" />
          <span className="text-[1.2rem] leading-none font-semibold tracking-[-0.04em]">Foundry</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="relative font-mono text-[0.72rem] tracking-[0.14em] uppercase opacity-75 transition-opacity after:absolute after:inset-x-0 after:-bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-molten after:transition-transform hover:opacity-100 hover:after:scale-x-100"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <WalletButton />
          </div>
          <Link
            href="/build"
            className="hidden h-10 items-center gap-1.5 rounded-md bg-molten px-4 text-sm font-semibold text-carbon transition-[filter] hover:brightness-110 sm:inline-flex"
          >
            Start forging
            <ArrowUpRight className="size-4" />
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-md border border-current/30 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="carbon-surface page-grid flex h-[calc(100svh-var(--nav-h))] flex-col justify-between pb-8 text-ash md:hidden">
          <ul className="mt-4">
            {[...links, { href: "/account", label: "Account" }].map((l, i) => (
              <li key={l.href} className="border-b border-ash/12">
                <Link href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-5 text-4xl font-semibold tracking-[-0.04em]">
                  <span className="eyebrow !text-molten">0{i + 1}</span>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-3">
            <div className="[&_button]:h-12 [&_button]:w-full">
              <WalletButton />
            </div>
            <Link
              href="/build"
              onClick={() => setOpen(false)}
              className="flex h-14 items-center justify-center gap-2 rounded-md bg-molten text-base font-semibold text-carbon"
            >
              Start forging <ArrowUpRight className="size-5" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
