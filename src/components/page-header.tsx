type Tone = "orange" | "charcoal" | "ivory";

/**
 * v3 page header: the same carbon bench as the homepage, lit by a molten under-glow, with the molten runner rule
 * and a mono station label. Content is server-rendered and visible; the entrance only enhances (.forge-in).
 */
export function PageHeader({
  eyebrow,
  title,
  accent,
  children,
  aside,
  tone = "charcoal",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  tone?: Tone;
}) {
  return (
    <header data-tone={tone} className={`tone-${tone} relative -mt-[68px] overflow-hidden border-b border-hairline pt-[68px]`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_85%_115%,rgb(255_81_0/0.22),transparent_65%),radial-gradient(40%_60%_at_10%_-10%,rgb(232_228_220/0.07),transparent_70%)]" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-molten via-molten/40 to-transparent" />
      <div className="page-grid relative grid gap-8 pt-14 pb-12 lg:grid-cols-12 lg:items-end lg:pt-20 lg:pb-16">
        <div className="forge-in lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 !text-current">
            <span className="inline-block h-px w-8 bg-molten" />
            {eyebrow}
          </p>
          <h1 className="display-section mt-6">
            {title}
            {accent ? <> <em>{accent}</em></> : null}
          </h1>
          {children ? (
            <div className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">{children}</div>
          ) : null}
        </div>
        {aside ? <div className="forge-in lg:col-span-4 lg:justify-self-end" style={{ "--d": 0.12 } as React.CSSProperties}>{aside}</div> : null}
      </div>
    </header>
  );
}

/** Hairline surface used for panels across app pages. */
export function Panel({
  children,
  className = "",
  ...rest
}: React.ComponentProps<"section">) {
  return (
    <section className={`rounded-md border border-hairline bg-card p-5 sm:p-6 ${className}`} {...rest}>
      {children}
    </section>
  );
}
