"use client";

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/cn";

interface FieldShellProps {
  label: string;
  error?: string | undefined;
  hint?: string;
  required?: boolean;
  /** Rendered under the control (e.g. character count). */
  footer?: ReactNode;
  children: (ids: { controlId: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

/**
 * Shared label + hint + error wiring for form controls.
 * Errors are linked via aria-describedby and announced with role="alert"
 * (WCAG 3.3.1 Error Identification, 3.3.3 Error Suggestion).
 */
export function FieldShell({ label, error, hint, required, footer, children }: FieldShellProps) {
  const baseId = useId();
  const controlId = `${baseId}-control`;
  const hintId = `${baseId}-hint`;
  const errorId = `${baseId}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={controlId} className="ui-label">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-danger-text">
            *
          </span>
        ) : null}
      </label>
      {hint ? (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {children({ controlId, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger-text">
          {error}
        </p>
      ) : null}
      {footer}
    </div>
  );
}

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  error?: string | undefined;
  hint?: string;
}

export function TextInput({ label, error, hint, required, className, ...rest }: TextInputProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required}>
      {({ controlId, describedBy, invalid }) => (
        <input
          id={controlId}
          className={cn("ui-input", className)}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          required={required}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string | undefined;
  hint?: string;
  /** Shows "X / Y characters" under the control. */
  showCount?: boolean;
}

export function TextArea({
  label,
  error,
  hint,
  required,
  className,
  showCount,
  value,
  maxLength,
  ...rest
}: TextAreaProps) {
  const text = typeof value === "string" ? value : "";
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={required}
      footer={
        showCount ? (
          <p className="text-xs text-muted" aria-hidden="true">
            {text.length}
            {maxLength ? ` / ${maxLength}` : ""} characters
          </p>
        ) : undefined
      }
    >
      {({ controlId, describedBy, invalid }) => (
        <textarea
          id={controlId}
          className={cn("ui-textarea", className)}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          required={required}
          value={value}
          maxLength={maxLength}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string | undefined;
  hint?: string;
  options: { value: string; label: string }[];
}

export function Select({
  label,
  error,
  hint,
  required,
  className,
  options,
  ...rest
}: SelectProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required}>
      {({ controlId, describedBy, invalid }) => (
        <select
          id={controlId}
          className={cn("ui-select", className)}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          required={required}
          {...rest}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  error?: string | undefined;
  hint?: string;
}

export function Checkbox({ label, error, hint, className, id, ...rest }: CheckboxProps) {
  const baseId = useId();
  const controlId = id ?? baseId;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-2.5">
        <input
          id={controlId}
          type="checkbox"
          className={cn(
            "mt-0.5 size-5 shrink-0 rounded border-border-strong accent-[var(--primary)]",
            className
          )}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        <label htmlFor={controlId} className="text-sm leading-snug text-text">
          {label}
        </label>
      </div>
      {hint ? (
        <p id={hintId} className="pl-7 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="pl-7 text-sm font-medium text-danger-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
