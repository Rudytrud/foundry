import { Reveal } from "@/components/reveal";

/** Shared editorial page header: mono eyebrow, serif title with optional italic accent, muted lede. */
export function PageHeader({
  eyebrow,
  title,
  accent,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <header className="border-b border-hairline">
      <div className="page-grid grid gap-8 pt-14 pb-12 lg:grid-cols-12 lg:items-end lg:pt-20 lg:pb-16">
        <Reveal className="lg:col-span-8">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display-section mt-5">
            {title}
            {accent ? <> <em className="italic">{accent}</em></> : null}
          </h1>
          {children ? (
            <div className="mt-6 max-w-xl text-[0.9375rem] leading-relaxed text-muted-foreground">{children}</div>
          ) : null}
        </Reveal>
        {aside ? <div className="lg:col-span-4 lg:justify-self-end">{aside}</div> : null}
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
    <section className={`rounded-xl border border-hairline bg-card p-5 sm:p-6 ${className}`} {...rest}>
      {children}
    </section>
  );
}
