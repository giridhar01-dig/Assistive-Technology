"use client";

/**
 * Accessible dropdown menu (button + popover list).
 * Keyboard: Enter/Space/ArrowDown open, Arrow keys move, Escape closes,
 * Tab/outside click dismisses. Uses aria-expanded + aria-controls.
 */

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownProps {
  /** Rendered trigger; receives toggle props. */
  trigger: (props: {
    onClick: () => void;
    "aria-expanded": boolean;
    "aria-haspopup": "menu";
    "aria-controls": string;
    ref: React.Ref<HTMLButtonElement>;
  }) => ReactNode;
  items: DropdownItem[];
  align?: "start" | "end";
  label?: string;
}

export function Dropdown({ trigger, items, align = "end", label = "Menu" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const close = useCallback(
    (restoreFocus = false) => {
      setOpen(false);
      if (restoreFocus) triggerRef.current?.focus();
    },
    []
  );

  // Close on outside click / Escape at document level.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Move focus to first item when opened via keyboard-ish interaction.
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => itemRefs.current[0]?.focus(), 0);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const enabledIndexes = items
      .map((item, index) => (item.disabled ? -1 : index))
      .filter((index) => index >= 0);
    const currentIndex = enabledIndexes.findIndex(
      (index) => itemRefs.current[index] === document.activeElement
    );

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (enabledIndexes.length === 0) return;
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const nextPos =
        currentIndex < 0
          ? delta > 0
            ? 0
            : enabledIndexes.length - 1
          : (currentIndex + delta + enabledIndexes.length) % enabledIndexes.length;
      itemRefs.current[enabledIndexes[nextPos]]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      itemRefs.current[enabledIndexes[0]]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      itemRefs.current[enabledIndexes[enabledIndexes.length - 1]]?.focus();
    } else if (event.key === "Tab") {
      close();
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      {trigger({
        onClick: () => setOpen((prev) => !prev),
        "aria-expanded": open,
        "aria-haspopup": "menu",
        "aria-controls": menuId,
        ref: triggerRef,
      })}
      {open ? (
        <div
          id={menuId}
          ref={menuRef}
          role="menu"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            "absolute z-30 mt-2 min-w-56 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-lg",
            align === "end" ? "right-0" : "left-0"
          )}
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                close(true);
                item.onSelect();
              }}
              className={cn(
                "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium disabled:opacity-50",
                item.danger
                  ? "text-danger-text hover:bg-danger-soft"
                  : "text-text hover:bg-surface-2"
              )}
            >
              {item.icon ? <Icon name={item.icon} size={16} /> : null}
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
