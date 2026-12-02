"use client";

import { useEffect, useState } from "react";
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
import { TextArea, TextInput } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import { useAsync } from "@/lib/hooks";
import {
  currentTimezone,
  formatDate,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/utils/format";
import {
  hasErrors,
  validateReminder,
  type FieldErrors,
} from "@/lib/utils/validation";
import type { Reminder } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type Filter = "upcoming" | "completed" | "all";

interface DialogState {
  open: boolean;
  editing: Reminder | null;
}

const EMPTY_FORM = { title: "", description: "", scheduledAt: "" };

export function DailyLifePageView() {
  const { success, error: showError } = useToast();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [dialog, setDialog] = useState<DialogState>({ open: false, editing: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Reminder | null>(null);

  const { data, loading, error, reload } = useAsync(async () => {
    const reminders = await api.reminders.list();
    // Captured in the async context so render stays pure.
    return { reminders, fetchedAt: Date.now() };
  }, []);

  // Refresh "now" once a minute via the interval callback (not render).
  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const reminders = data?.reminders ?? [];
  const effectiveNow = now || data?.fetchedAt || 0;

  const filtered = reminders.filter((reminder) => {
    if (filter === "completed") return reminder.isCompleted;
    if (filter === "upcoming") return !reminder.isCompleted;
    return true;
  });

  const openCreate = () => {
    setDialog({ open: true, editing: null });
    setForm({
      ...EMPTY_FORM,
      // Default to tomorrow 9:00 local time.
      scheduledAt: toDateTimeLocalValue(
        new Date(Date.now() + 86_400_000).toISOString()
      ),
    });
    setErrors({});
  };

  const openEdit = (reminder: Reminder) => {
    setDialog({ open: true, editing: reminder });
    setForm({
      title: reminder.title,
      description: reminder.description,
      scheduledAt: toDateTimeLocalValue(reminder.scheduledAt),
    });
    setErrors({});
  };

  const closeDialog = () => {
    setDialog({ open: false, editing: null });
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateReminder(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    setBusy(true);
    try {
      const scheduledAt = fromDateTimeLocalValue(form.scheduledAt);
      if (dialog.editing) {
        await api.reminders.update(dialog.editing.id, {
          title: form.title,
          description: form.description,
          scheduledAt,
        });
        success("Reminder updated.");
      } else {
        await api.reminders.create({
          title: form.title,
          description: form.description,
          scheduledAt,
          timezone: currentTimezone(),
        });
        success("Reminder created.");
      }
      closeDialog();
      void reload();
    } catch (err) {
      if (err instanceof ApiFailure && err.fields) setErrors(err.fields);
      showError(err instanceof Error ? err.message : "Could not save the reminder.");
    } finally {
      setBusy(false);
    }
  };

  const toggleComplete = async (reminder: Reminder) => {
    try {
      await api.reminders.update(reminder.id, { isCompleted: !reminder.isCompleted });
      success(
        reminder.isCompleted
          ? `"${reminder.title}" marked as not done.`
          : `Nice! "${reminder.title}" completed.`
      );
      void reload();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not update the reminder.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.reminders.delete(deleteTarget.id);
      success("Reminder deleted.");
      setDeleteTarget(null);
      void reload();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not delete the reminder.");
      throw err;
    }
  };

  const counts = {
    upcoming: reminders.filter((r) => !r.isCompleted).length,
    completed: reminders.filter((r) => r.isCompleted).length,
    all: reminders.length,
  };

  const upcoming = reminders
    .filter((r) => !r.isCompleted)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const nextUp = upcoming[0];

  return (
    <>
      <PageHeader
        title="Daily-Life Assistant"
        description="Create reminders and schedules, track what's done, and keep your day on course."
        icon="calendar"
        actions={
          <Button onClick={openCreate} iconLeft="plus">
            New reminder
          </Button>
        }
      />

      {/* Next up banner */}
      {nextUp && new Date(nextUp.scheduledAt).getTime() - effectiveNow < 86_400_000 ? (
        <div
          className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border-2 border-primary bg-primary-soft p-5"
          role="status"
        >
          <span aria-hidden="true" className="text-primary-text">
            <Icon name="bell" size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-primary-text">
              Coming up
            </p>
            <p className="font-bold">{nextUp.title}</p>
            <p className="text-sm text-muted">{formatDate(nextUp.scheduledAt)}</p>
          </div>
        </div>
      ) : null}

      {/* Filters */}
      <div
        role="group"
        aria-label="Filter reminders"
        className="mb-5 flex flex-wrap gap-2"
      >
        {(
          [
            { value: "upcoming", label: `Upcoming (${counts.upcoming})` },
            { value: "completed", label: `Completed (${counts.completed})` },
            { value: "all", label: `All (${counts.all})` },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              "ui-btn ui-btn-sm",
              filter === option.value ? "ui-btn-primary" : "ui-btn-secondary"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <LoadingState label="Loading reminders…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="bell"
          title={filter === "completed" ? "No completed reminders yet" : "No reminders here"}
          description={
            filter === "upcoming"
              ? "Create your first reminder — medication, appointments, tasks."
              : "Reminders you complete will be collected here."
          }
          action={
            filter !== "completed" ? (
              <Button onClick={openCreate} iconLeft="plus">
                New reminder
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((reminder) => {
            const overdue =
              !reminder.isCompleted && new Date(reminder.scheduledAt).getTime() < effectiveNow;
            return (
              <li
                key={reminder.id}
                className={cn(
                  "ui-card flex flex-wrap items-start gap-4 p-4",
                  reminder.isCompleted && "opacity-75"
                )}
              >
                <input
                  type="checkbox"
                  id={`done-${reminder.id}`}
                  checked={reminder.isCompleted}
                  onChange={() => void toggleComplete(reminder)}
                  className="mt-1 size-5 shrink-0 accent-[var(--primary)]"
                  aria-label={`Mark "${reminder.title}" as ${reminder.isCompleted ? "not done" : "complete"}`}
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`done-${reminder.id}`}
                    className={cn(
                      "font-bold",
                      reminder.isCompleted && "line-through text-muted"
                    )}
                  >
                    {reminder.title}
                  </label>
                  {reminder.description ? (
                    <p className="mt-0.5 text-sm text-muted">{reminder.description}</p>
                  ) : null}
                  <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <Icon name="clock" size={13} />
                    {formatDate(reminder.scheduledAt)}
                    <Badge tone="neutral">{reminder.timezone}</Badge>
                    {overdue ? <Badge tone="danger">Overdue</Badge> : null}
                    {reminder.isCompleted ? <Badge tone="success">Completed</Badge> : null}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(reminder)}
                    aria-label={`Edit reminder ${reminder.title}`}
                    className="rounded-lg border border-border bg-surface p-2 text-muted hover:bg-surface-2 hover:text-text"
                  >
                    <Icon name="pencil" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(reminder)}
                    aria-label={`Delete reminder ${reminder.title}`}
                    className="rounded-lg border border-border bg-surface p-2 text-danger-text hover:bg-danger-soft"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Create / edit dialog */}
      <Modal
        open={dialog.open}
        onClose={closeDialog}
        title={dialog.editing ? "Edit reminder" : "New reminder"}
        description="Dates and times use your device's local timezone."
        busy={busy}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" form="reminder-form" loading={busy}>
              {dialog.editing ? "Save changes" : "Create reminder"}
            </Button>
          </>
        }
      >
        <form id="reminder-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <TextInput
            label="Title"
            name="reminder-title"
            required
            value={form.title}
            error={errors.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="e.g., Take morning medication"
          />
          <TextArea
            label="Description"
            name="reminder-description"
            rows={3}
            showCount
            maxLength={1000}
            value={form.description}
            error={errors.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            placeholder="Optional details — dosage, location, notes…"
          />
          <TextInput
            label="Date and time"
            name="reminder-datetime"
            type="datetime-local"
            required
            value={form.scheduledAt}
            error={errors.scheduledAt}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, scheduledAt: event.target.value }))
            }
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete reminder?"
        message={`"${deleteTarget?.title ?? ""}" will be permanently deleted.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
