import { clsx } from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink-soft",
  secondary: "border border-ink/20 bg-white text-ink hover:bg-paper-deep",
  ghost: "text-ink hover:bg-paper-deep",
  danger: "border border-accent/40 bg-white text-accent-dark hover:bg-accent-soft",
};

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export function Button({ variant = "primary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={clsx(base, variants[variant], className)} {...props} />;
}

export function ButtonLink({ variant = "primary", className, ...props }: LinkProps & { variant?: Variant }) {
  return <Link className={clsx(base, variants[variant], className)} {...props} />;
}

export function Alert({ tone = "info", children, className }: { tone?: "info" | "warn" | "ok" | "error"; children: ReactNode; className?: string }) {
  const tones = {
    info: "border-paper-line bg-paper-deep text-ink",
    warn: "border-warn/30 bg-warn-soft text-ink",
    ok: "border-ok/30 bg-ok-soft text-ink",
    error: "border-accent/40 bg-accent-soft text-ink",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={clsx("rounded-md border px-4 py-3 text-sm", tones[tone], className)}>
      {children}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "draft" | "complete" | "accent"; children: ReactNode }) {
  const tones = {
    neutral: "bg-paper-deep text-ink-soft",
    draft: "bg-warn-soft text-warn",
    complete: "bg-ok-soft text-ok",
    accent: "bg-accent-soft text-accent-dark",
  };
  return <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full overflow-hidden rounded-full bg-paper-deep">
      <div className="h-full rounded-full bg-ok transition-all" style={{ width: `${v}%` }} />
    </div>
  );
}

export function PageHeader({ eyebrow, title, lead, actions }: { eyebrow?: ReactNode; title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1>
        {lead && <p className="mt-2 max-w-prose text-ink-soft">{lead}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <p className="py-10 text-center text-ink-mute" role="status">
      {label}
    </p>
  );
}

export function StatusBadge({ status, label }: { status: "not_started" | "draft" | "complete" | "pending" | "in_progress"; label: string }) {
  const tone = status === "complete" ? "complete" : status === "draft" || status === "in_progress" ? "draft" : "neutral";
  return <Badge tone={tone}>{label}</Badge>;
}
