"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/form-controls";
import { useToast } from "@/contexts/toast-context";
import api from "@/lib/api/client";
import { useAsync } from "@/lib/hooks";
import { ACTIVITY_FILTER_OPTIONS } from "@/lib/utils/constants";
import { formatRelativeTime } from "@/lib/utils/format";
import type { ActivityEntry, AssistantModule } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const MODULE_TONES: Record<string, "neutral" | "success" | "info" | "warning"> = {
  vision: "info",
  hearing: "info",
  communication: "success",
  learning: "neutral",
  "hands-free": "warning",
  "daily-life": "success",
  general: "neutral",
};

export function HistoryPageView() {
  const { success, error: showError } = useToast();
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<ActivityEntry | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const { data, loading, error, reload } = useAsync(
    () => api.activity.list({ module: moduleFilter as AssistantModule | "all" }),
    [moduleFilter]
  );

  const entries = data ?? [];

  const handleDeleteOne = async () => {
    if (!deleteTarget) return;
    try {
      await api.activity.remove(deleteTarget.id);
      success("Entry deleted.");
      setDeleteTarget(null);
      void reload();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not delete the entry.");
      throw err;
    }
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      await api.activity.clear();
      success("Activity history cleared.");
      setConfirmClear(false);
      void reload();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not clear history.");
      throw err;
    } finally {
      setClearing(false);
    }
  };

  // Group entries by day for a scannable timeline.
  const grouped = entries.reduce<Record<string, ActivityEntry[]>>((acc, entry) => {
    const day = new Date(entry.createdAt).toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    (acc[day] ??= []).push(entry);
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        title="Activity history"
        description="A log of everything you've done across the platform. Filter it, delete single entries, or clear it all."
        icon="history"
        actions={
          <Button
            variant="danger"
            iconLeft="trash"
            onClick={() => setConfirmClear(true)}
            disabled={entries.length === 0}
          >
            Clear all
          </Button>
        }
      />

      <div className="mb-6 max-w-xs">
        <Select
          label="Filter by module"
          name="module-filter"
          value={moduleFilter}
          options={ACTIVITY_FILTER_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
          }))}
          onChange={(event) => setModuleFilter(event.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState label="Loading activity…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : entries.length === 0 ? (
        <EmptyState
          icon="history"
          title={moduleFilter === "all" ? "No activity yet" : "Nothing in this module yet"}
          description="Actions like running an assistant, creating a board or completing a reminder will show up here."
          action={
            moduleFilter !== "all" ? (
              <Button variant="secondary" onClick={() => setModuleFilter("all")}>
                Show all activity
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([day, dayEntries]) => (
            <section key={day} aria-label={day}>
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
                {day}
              </h2>
              <ol className="space-y-2">
                {dayEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="ui-card flex items-start gap-3 p-4"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                        MODULE_TONES[entry.module] === "info"
                          ? "bg-info-soft text-info-text"
                          : MODULE_TONES[entry.module] === "success"
                            ? "bg-success-soft text-success-text"
                            : MODULE_TONES[entry.module] === "warning"
                              ? "bg-warning-soft text-warning-text"
                              : "bg-surface-2 text-muted"
                      )}
                    >
                      <Icon name="check" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">
                        {entry.action}
                        {entry.detail ? (
                          <span className="font-normal text-muted"> — {entry.detail}</span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatRelativeTime(entry.createdAt)}
                      </p>
                    </div>
                    <Badge tone={MODULE_TONES[entry.module] ?? "neutral"}>
                      {entry.module}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      aria-label={`Delete activity entry: ${entry.action}`}
                      className="rounded-lg p-2 text-muted hover:bg-danger-soft hover:text-danger-text"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this entry?"
        message={`"${deleteTarget?.action ?? ""}" will be removed from your history.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteOne}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear all activity?"
        message="Every entry in your activity history will be permanently deleted. This cannot be undone."
        confirmLabel="Clear everything"
        destructive
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
      />
      {clearing ? null : null}
    </>
  );
}
