import { cn } from "@/src/lib/utils";
import { ReactNode } from "react";

/** White bordered card with an optional title row + right-side actions. */
export default function SectionCard({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("overflow-clip rounded-lg border border-light-dark bg-white", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          {title && <h2 className="text-base font-semibold text-secondary">{title}</h2>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/** Label/value grid rows used by summary panels. */
export function InfoGrid({
  rows,
  cols = 3,
}: {
  rows: { label: string; value: ReactNode }[];
  cols?: 1 | 2 | 3;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 text-sm",
        cols === 3 ? "md:grid-cols-3" : cols === 2 ? "md:grid-cols-2" : ""
      )}
    >
      {rows.map((r) => (
        <div key={r.label} className="flex items-start gap-3 border-b border-light-dark/60 py-1.5">
          <dt className="w-44 shrink-0 font-semibold text-secondary">{r.label}</dt>
          <dd className="min-w-0 flex-1 text-secondary-gary">{r.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
