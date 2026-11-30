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
    <div className="grid items-end gap-x-6 gap-y-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <p className="eyebrow flex items-center gap-3 !text-ash/70">
          <span className="inline-block size-1.5 bg-molten" />
          {n} — {name}
        </p>
        <h2 className="display-section mt-6 text-ash">
          {title}
          <br />
          <span className="molten-text">{accent}</span>
        </h2>
      </div>
      <div className="lg:col-span-4">
        {children ? <p className="max-w-sm text-base leading-relaxed text-ash/70">{children}</p> : null}
        {tag ? <ExampleTag className={children ? "mt-5" : ""}>{tag}</ExampleTag> : null}
      </div>
    </div>
  );
}

/** Thin molten rule: the metal handed from one section to the next. */
export function Runner() {
  return <span aria-hidden className="block h-px w-full bg-gradient-to-r from-molten via-molten/40 to-transparent" />;
}
