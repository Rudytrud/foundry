"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { WalletButton } from "@/components/wallet-button";

type Tone = "orange" | "ivory" | "charcoal";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/docs", label: "Documentation" },
];

const toneClass: Record<Tone, string> = {
  orange: "text-charcoal",
  ivory: "text-charcoal",
  charcoal: "text-ivory",
};
const barBg: Record<Tone, string> = {
  orange: "bg-orange/90",
  ivory: "bg-ivory/90",
  charcoal: "bg-charcoal/90",
};
const ctaClass: Record<Tone, string> = {
  orange: "bg-charcoal text-ivory hover:bg-black",
  ivory: "bg-orange text-charcoal hover:brightness-110",
  charcoal: "bg-orange text-charcoal hover:brightness-110",
};

/** Fixed top bar. Reads the [data-tone] section under it and eases its colours to match. */
export function SiteNav() {
  const [tone, setTone] = useState<Tone>("orange");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const probe = 36;
      let found: Tone = "ivory";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) found = el.dataset.tone as Tone;
      });
      setTone(found);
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

  const t: Tone = open ? "orange" : tone;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,color,backdrop-filter,border-color] duration-500 ${toneClass[t]} ${
        scrolled || open ? `${barBg[t]} backdrop-blur-md` : "bg-transparent"
      } border-b ${scrolled ? "border-current/15" : "border-transparent"}`}
    >
      <div className="page-grid flex h-[68px] items-center justify-between gap-4">
        <Link href="/" aria-label="Foundry home" className="inline-flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <LogoMark tone={t === "charcoal" ? "orange" : "charcoal"} className="size-8 transition-transform duration-300 hover:rotate-90" />
          <span className="text-[1.3rem] leading-none font-bold tracking-[-0.05em]">Foundry</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-9 text-[0.9rem] font-medium md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="relative opacity-80 transition-opacity after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:opacity-100 hover:after:scale-x-100">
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
            className={`hidden h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-all duration-300 sm:inline-flex ${ctaClass[t]}`}
          >
            Start building
            <ArrowUpRight className="size-4" />
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-current/30 md:hidden"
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
        <div id="mobile-menu" className="page-grid flex h-[calc(100svh-68px)] flex-col justify-between bg-orange pb-8 text-charcoal md:hidden">
          <ul className="mt-6 space-y-1">
            {[...links, { href: "/account", label: "Account" }].map((l) => (
              <li key={l.href} className="border-b border-charcoal/20">
                <Link href={l.href} onClick={() => setOpen(false)} className="block py-4 text-5xl font-bold tracking-[-0.05em]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-3">
            <div className="[&_button]:h-12 [&_button]:w-full">
              <WalletButton />
            </div>
            <Link href="/build" onClick={() => setOpen(false)} className="flex h-14 items-center justify-center gap-2 rounded-lg bg-charcoal text-base font-semibold text-ivory">
              Start building <ArrowUpRight className="size-5" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
