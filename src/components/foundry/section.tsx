import { ExampleTag } from "@/components/scaled";

/** Shared section opener: mono label, headline, copy and the molten runner that carries the line between sections. */
export function SectionHead({
  n,
  name,
  title,
  accent,
  children,
  tag,
}: {
  n: string;
  name: string;
  title: string;
  accent: string;
  children?: React.ReactNode;
  tag?: string;
}) {
  return (
    <div className="max-w-xl">
      <p className="kicker">
        {n} / {name}
      </p>
      <h2 className="display-section mt-5">
        {title}
        <br />
        {accent}
      </h2>
      {children ? <p className="mt-5 max-w-sm text-base leading-relaxed text-ash/80">{children}</p> : null}
      {tag ? <ExampleTag className="mt-5">{tag}</ExampleTag> : null}
    </div>
  );
}

/** Thin molten rule: the metal handed from one section to the next. */
export function Runner() {
  return <span aria-hidden className="block h-px w-full bg-gradient-to-r from-molten via-molten/40 to-transparent" />;
}
