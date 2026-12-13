import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PlugZap, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-semibold text-primary md:text-4xl">{title}</h1>
        {description && (
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  children,
  className,
  aside,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  aside?: ReactNode;
}) {
  return (
    <section className={cn("rounded-xl border bg-card p-6 shadow-card", className)}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-primary">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function NotConnected({ feature, detail }: { feature: string; detail?: string }) {
  return (
    <div
      role="status"
      className="flex gap-3 rounded-lg border border-gold bg-gold-soft p-4 text-sm text-gold-foreground"
    >
      <PlugZap className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{feature} is not yet connected</p>
        <p className="mt-0.5 opacity-90">
          {detail ??
            "This interface is in place, but no AI model or backend is connected yet. No output shown here is real."}
        </p>
      </div>
    </div>
  );
}

export function NotConnectedTag() {
  return (
    <span className="inline-flex items-center rounded-full border border-gold bg-gold-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gold-foreground">
      Not connected
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  cta,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  cta?: { to: "/studio" | "/designer" | "/evaluation" | "/review"; label: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
      <div className="mb-4 rounded-full bg-teal-soft p-3 text-accent">{icon}</div>
      <h3 className="text-lg font-semibold text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{body}</p>
      {cta && (
        <Link
          to={cta.to}
          className="mt-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {cta.label}
        </Link>
      )}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2 text-xs text-muted-foreground">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}
