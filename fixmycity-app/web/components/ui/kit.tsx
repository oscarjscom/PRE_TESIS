// Piezas pequeñas que se repiten en todas las vistas: tarjeta, campo de formulario,
// etiquetas de estado y urgencia, encabezado de página y estado vacío.

import type { HTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportStatus, ReportUrgency } from "@/lib/reports";

export const inputClass =
  "h-11 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-[15px] text-fg outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-fg-subtle focus:border-brand focus:ring-4 focus:ring-brand/15 aria-[invalid=true]:border-bad aria-[invalid=true]:focus:ring-bad/15";

export const cardClass = "rounded-2xl border border-line bg-surface shadow-card";

export function Card({
  className,
  children,
  as: Tag = "div",
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "div" | "section" | "aside" | "article" }) {
  return (
    <Tag className={cn(cardClass, className)} {...rest}>
      {children}
    </Tag>
  );
}

/** Etiqueta + control + ayuda o error, con los ids enlazados para lectores de pantalla. */
export function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-semibold text-fg">
        {label}
        {optional && <span className="text-xs font-normal text-fg-subtle">Opcional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] font-medium text-bad">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type Tone = "brand" | "ok" | "warn" | "bad" | "neutral";

const toneClass: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand-ink",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  neutral: "bg-surface-2 text-fg-muted",
};

export function Badge({
  tone = "neutral",
  dot,
  className,
  children,
}: {
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        toneClass[tone],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export const STATUS_TONE: Record<ReportStatus, Tone> = {
  Recibido: "neutral",
  "En proceso": "warn",
  Resuelto: "ok",
  Vencido: "bad",
};

export const URGENCY_TONE: Record<ReportUrgency, Tone> = {
  Alta: "bad",
  Media: "warn",
  Baja: "ok",
};

export function StatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  return (
    <Badge tone={STATUS_TONE[status]} dot className={className}>
      {status}
    </Badge>
  );
}

export function UrgencyBadge({
  urgency,
  className,
}: {
  urgency: ReportUrgency;
  className?: string;
}) {
  return (
    <Badge tone={URGENCY_TONE[urgency]} className={className}>
      Urgencia {urgency.toLowerCase()}
    </Badge>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[28px] font-extrabold leading-tight text-fg sm:text-[32px]">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-fg-muted">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid place-items-center rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-surface-2 text-fg-subtle">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <p className="mt-4 font-semibold text-fg">{title}</p>
      {children && <div className="mt-1 max-w-sm text-sm text-fg-muted">{children}</div>}
    </div>
  );
}

/** Aviso en línea: información, advertencia o error. */
export function Callout({
  tone = "brand",
  children,
  className,
  role,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  return (
    <div
      role={role}
      className={cn("rounded-xl px-4 py-3 text-sm leading-relaxed", toneClass[tone], className)}
    >
      {children}
    </div>
  );
}
