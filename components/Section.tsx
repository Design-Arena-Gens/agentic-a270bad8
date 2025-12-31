import { PropsWithChildren } from "react";
import clsx from "clsx";

export function Section({
  title,
  subtitle,
  className,
  children
}: PropsWithChildren<{ title: string; subtitle?: string; className?: string }>) {
  return (
    <section className={clsx("rounded-2xl border border-slate-800 bg-slate-900/70 p-8", className)}>
      <header className="mb-6 space-y-2">
        <h2 className="text-2xl font-semibold text-slate-50">{title}</h2>
        {subtitle ? <p className="text-sm text-slate-400">{subtitle}</p> : null}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
