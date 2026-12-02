"use client";

/**
 * Quick accessibility controls: text size, high contrast, reduced
 * motion, theme. Exposed as a compact toolbar in the navbar and as
 * full controls on the Settings page (which uses the same context).
 *
 * Toggle buttons use aria-pressed so their state is announced.
 */

import { Icon } from "@/components/icons";
import { useAccessibility } from "@/contexts/accessibility-context";
import { cn } from "@/lib/utils/cn";

export interface AccessibilityToolbarProps {
  /** Compact icon-only presentation (navbar) or labelled (settings). */
  compact?: boolean;
  className?: string;
}

function ToolbarButton({
  active,
  onClick,
  label,
  icon,
  compact,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: string;
  compact: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        "flex items-center justify-center rounded-lg border transition-colors",
        compact ? "size-10" : "gap-2 px-3 py-2 text-sm font-semibold",
        active
          ? "border-primary bg-primary-soft text-primary-text"
          : "border-border bg-surface text-text hover:bg-surface-2"
      )}
    >
      <Icon name={icon} size={18} />
      {!compact ? <span>{label}</span> : null}
    </button>
  );
}

export function AccessibilityToolbar({ compact = false, className }: AccessibilityToolbarProps) {
  const { prefs, theme, setTheme, updatePrefs, resolvedTheme } = useAccessibility();

  return (
    <div
      role="group"
      aria-label="Accessibility quick settings"
      className={cn("flex items-center gap-1.5", className)}
    >
      <ToolbarButton
        compact={compact}
        active={prefs.textScale > 1}
        label="Increase text size"
        icon="text-size"
        onClick={() =>
          updatePrefs({
            textScale: prefs.textScale >= 1.5 ? 1 : Math.round((prefs.textScale + 0.1) * 100) / 100,
          })
        }
      />
      <ToolbarButton
        compact={compact}
        active={prefs.contrastMode === "high"}
        label={prefs.contrastMode === "high" ? "Use normal contrast" : "Use high contrast"}
        icon="contrast"
        onClick={() =>
          updatePrefs({ contrastMode: prefs.contrastMode === "high" ? "normal" : "high" })
        }
      />
      <ToolbarButton
        compact={compact}
        active={prefs.reducedMotion}
        label={prefs.reducedMotion ? "Allow animations" : "Reduce motion"}
        icon="motion"
        onClick={() => updatePrefs({ reducedMotion: !prefs.reducedMotion })}
      />
      <ToolbarButton
        compact={compact}
        active={theme === "dark" || (theme === "system" && resolvedTheme === "dark")}
        label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
        icon={resolvedTheme === "dark" ? "sun" : "moon"}
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      />
    </div>
  );
}
