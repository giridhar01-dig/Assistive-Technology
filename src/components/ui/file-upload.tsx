"use client";

/**
 * Accessible file upload control.
 * - Native <input type="file"> (keyboard + screen-reader friendly).
 * - Drag & drop as a progressive enhancement over the same input.
 * - Client-side type/size validation with linked error messages.
 * - Image thumbnails, size formatting, remove/replace controls.
 */

import { useRef, useState, type DragEvent } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils/cn";
import { formatBytes } from "@/lib/utils/format";

export interface FileUploadProps {
  label: string;
  /** e.g. "image/png,image/jpeg" or ".pdf,.txt" */
  accept: string;
  maxBytes: number;
  maxLabel: string;
  hint?: string;
  error?: string | undefined;
  disabled?: boolean;
  /** Currently selected file (controlled by parent). */
  file: File | null;
  onFileSelected: (file: File | null) => void;
  /** Extra validation beyond accept/maxBytes; return error text or null. */
  validate?: (file: File) => string | null;
}

function extensionError(file: File, accept: string): string | null {
  if (!accept) return null;
  const parts = accept.split(",").map((p) => p.trim().toLowerCase()).filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  const ok = parts.some((part) => {
    if (part.startsWith(".")) return name.endsWith(part);
    if (part.endsWith("/*")) return type.startsWith(part.slice(0, -1));
    return type === part;
  });
  return ok ? null : `"${file.name}" is not a supported file type here.`;
}

export function FileUpload({
  label,
  accept,
  maxBytes,
  maxLabel,
  hint,
  error,
  disabled = false,
  file,
  onFileSelected,
  validate,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hadFile, setHadFile] = useState(false);
  const inputId = `${label.replace(/\s+/g, "-").toLowerCase()}-file-input`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const showError = error ?? localError;
  const describedBy =
    [hint ? hintId : null, showError ? errorId : null].filter(Boolean).join(" ") || undefined;

  const processFile = (next: File | null) => {
    setLocalError(null);
    if (!next) {
      setPreviewUrl(null);
      setHadFile(false);
      onFileSelected(null);
      return;
    }
    const typeError = extensionError(next, accept);
    if (typeError) {
      setLocalError(typeError);
      return;
    }
    if (next.size > maxBytes) {
      setLocalError(`"${next.name}" is larger than ${maxLabel}.`);
      return;
    }
    if (validate) {
      const customError = validate(next);
      if (customError) {
        setLocalError(customError);
        return;
      }
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(next.type.startsWith("image/") ? URL.createObjectURL(next) : null);
    setHadFile(true);
    onFileSelected(next);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) processFile(dropped);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="ui-label" id={`${inputId}-label`}>
        {label}
      </span>
      {hint ? (
        <p id={hintId} className="text-sm text-muted">
          {hint} (max {maxLabel})
        </p>
      ) : (
        <p className="text-sm text-muted">Maximum {maxLabel}</p>
      )}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
          dragActive ? "border-primary bg-primary-soft" : "border-border bg-surface",
          disabled && "opacity-60"
        )}
      >
        <Icon name="upload" size={24} className="text-muted" />
        {hadFile && file ? (
          <div className="flex flex-col items-center gap-1">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
              <img
                src={previewUrl}
                alt=""
                className="max-h-28 rounded-lg border border-border object-contain"
              />
            ) : (
              <Icon name="file-text" size={28} className="text-primary-text" />
            )}
            <p className="text-sm font-semibold text-text">{file.name}</p>
            <p className="text-xs text-muted">{formatBytes(file.size)}</p>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Drag a file here, or use the button below
          </p>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={showError ? true : undefined}
          aria-labelledby={`${inputId}-label`}
          className="sr-only"
          onChange={(event) => {
            const next = event.target.files?.[0] ?? null;
            processFile(next);
            // Allow re-selecting the same file name.
            event.target.value = "";
          }}
        />
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="ui-btn ui-btn-secondary ui-btn-sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {hadFile ? "Choose a different file" : "Choose file"}
          </button>
          {hadFile ? (
            <button
              type="button"
              className="ui-btn ui-btn-ghost ui-btn-sm"
              disabled={disabled}
              onClick={() => {
                processFile(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              <Icon name="trash" size={16} />
              Remove
            </button>
          ) : null}
        </div>
      </div>

      {showError ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger-text">
          {showError}
        </p>
      ) : null}
    </div>
  );
}
