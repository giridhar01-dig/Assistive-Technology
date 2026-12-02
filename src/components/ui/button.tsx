import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables interaction while true. */
  loading?: boolean;
  iconLeft?: string;
  iconRight?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "ui-btn-primary",
  secondary: "ui-btn-secondary",
  ghost: "ui-btn-ghost",
  danger: "ui-btn-danger",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "ui-btn-sm",
  md: "",
  lg: "ui-btn-lg",
};

/**
 * Primary interactive control. Renders a native <button> so keyboard
 * behaviour and focus come for free. `loading` sets aria-busy and
 * prevents double submission.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  iconLeft,
  iconRight,
  className,
  disabled,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn("ui-btn", VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : iconLeft ? (
        <Icon name={iconLeft} size={18} />
      ) : null}
      {children}
      {!loading && iconRight ? <Icon name={iconRight} size={18} /> : null}
    </button>
  );
}
