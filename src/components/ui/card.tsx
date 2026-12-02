import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-card p-5", className)} {...rest} />;
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: "h2" | "h3" | "h4";
}

export function CardTitle({ as: Tag = "h3", className, ...rest }: CardTitleProps) {
  return <Tag className={cn("text-lg font-bold", className)} {...rest} />;
}

export function CardDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1 text-sm text-muted", className)} {...rest} />;
}

/* ------------------------- Page-level pieces ------------------------- */

export interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, icon, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        {icon ? (
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
          >
            <Icon name={icon} size={22} />
          </span>
        ) : null}
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {description ? <p className="mt-1 max-w-2xl text-muted">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

/* --------------------------- Status states --------------------------- */

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon = "sparkles", title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="mb-3 flex size-12 items-center justify-center rounded-full bg-surface-2 text-muted"
      >
        <Icon name={icon} size={24} />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      {description ? <p className="mt-1 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border-2 border-danger-text bg-danger-soft px-6 py-10 text-center"
    >
      <span aria-hidden="true" className="mb-3 text-danger-text">
        <Icon name="alert" size={28} />
      </span>
      <h2 className="text-lg font-bold text-text">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-text">{message}</p>
      {onRetry ? (
        <button type="button" className="ui-btn ui-btn-secondary mt-4" onClick={onRetry}>
          <Icon name="refresh" size={18} />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-10" role="status">
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-[3px] border-primary border-t-transparent"
      />
      <span className="text-sm font-medium text-muted">{label}</span>
    </div>
  );
}

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-text border-border",
  success: "bg-success-soft text-success-text border-success-text",
  warning: "bg-warning-soft text-warning-text border-warning-text",
  danger: "bg-danger-soft text-danger-text border-danger-text",
  info: "bg-info-soft text-info-text border-info-text",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        BADGE_TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
