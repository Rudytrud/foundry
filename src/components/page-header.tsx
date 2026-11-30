import { Reveal } from "@/components/reveal";

type Tone = "orange" | "charcoal" | "ivory";

/**
 * Shared v2 page header: a full-bleed tone band (orange by default) that slides under the fixed nav,
 * mono eyebrow, heavy display title with an accent word, and a short lede.
 */
export function PageHeader({
  eyebrow,
  title,
  accent,
  children,
  aside,
  tone = "orange",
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
      <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 size-[28rem] rounded-full border-[3rem] border-current opacity-[0.07]" />
      <div className="page-grid relative grid gap-8 pt-14 pb-12 lg:grid-cols-12 lg:items-end lg:pt-20 lg:pb-16">
        <Reveal className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 !text-current">
            <span className="inline-block h-px w-8 bg-current" />
            {eyebrow}
          </p>
          <h1 className="display-section mt-6">
            {title}
            {accent ? <> <em>{accent}</em></> : null}
          </h1>
          {children ? (
            <div className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">{children}</div>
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
    <section className={`rounded-lg border border-hairline bg-card p-5 sm:p-6 ${className}`} {...rest}>
      {children}
    </section>
  );
}
