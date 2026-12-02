"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import type { ContentReviewRecord, PublicationStatus } from "@/lib/types";

const ALLOWED_NEXT: Record<PublicationStatus, PublicationStatus[]> = {
  draft: ["fact_check", "archived"],
  fact_check: ["draft", "editorial_approval", "needs_review", "archived"],
  editorial_approval: ["fact_check", "published", "needs_review", "archived"],
  published: ["needs_review", "archived"],
  needs_review: ["fact_check", "editorial_approval", "published", "archived"],
  archived: ["draft", "needs_review"],
};

export interface WorkflowTarget {
  entityType: ContentReviewRecord["entityType"];
  entityId: string;
  title: string;
  currentStatus: PublicationStatus;
  hasReferences: boolean;
}

export function WorkflowTransitionModal({
  target,
  onClose,
  onCompleted,
}: {
  target: WorkflowTarget | null;
  onClose: () => void;
  onCompleted: () => void;
}) {
  const toast = useToast();
  const allowed = target ? ALLOWED_NEXT[target.currentStatus] : [];
  const [toStatus, setToStatus] = useState<PublicationStatus>(allowed[0] ?? "fact_check");
  const [outcome, setOutcome] = useState("");
  const [changesMade, setChangesMade] = useState("");
  const [nextReviewDate, setNextReviewDate] = useState("2027-06-02");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Reset default target status when target changes during render.
  const [prevId, setPrevId] = useState<string | null>(null);
  if ((target?.entityId ?? null) !== prevId) {
    setPrevId(target?.entityId ?? null);
    if (target) {
      setToStatus(ALLOWED_NEXT[target.currentStatus][0] ?? "fact_check");
      setOutcome("");
      setChangesMade("");
      setError("");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!target) return;
    setError("");
    if (outcome.trim().length < 3) {
      setError("Enter a brief verification outcome note (at least 3 characters).");
      return;
    }
    setBusy(true);
    try {
      await api.cms.transitionWorkflow({
        entityType: target.entityType,
        entityId: target.entityId,
        toStatus,
        outcome: outcome.trim(),
        changesMade: changesMade.trim(),
        nextReviewDate,
      });
      toast.success(`Moved "${target.title}" to ${toStatus.replace("_", " ")}`);
      onCompleted();
      onClose();
    } catch (err) {
      setError(err instanceof ApiFailure ? err.message : "Workflow update failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      busy={busy}
      title={target ? `Editorial Review: ${target.title}` : "Editorial Review"}
      description={
        target
          ? `Current status: ${target.currentStatus.replace("_", " ")}. Workflow enforces Draft → Fact-check → Editorial approval → Published.`
          : undefined
      }
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className="ui-btn ui-btn-ghost">
            Cancel
          </button>
          <button
            type="submit"
            form="cms-workflow-form"
            disabled={busy}
            className="ui-btn ui-btn-primary"
          >
            {busy ? "Saving review…" : "Record review & update status"}
          </button>
        </>
      }
    >
      {target ? (
        <form id="cms-workflow-form" onSubmit={handleSubmit} className="flex flex-col gap-3">
          {!target.hasReferences ? (
            <p className="rounded-lg border border-warning-text bg-warning-soft p-3 text-xs text-text">
              Warning: This item currently has no linked Research Reference. Publishing will be
              blocked until at least one authoritative source is attached.
            </p>
          ) : null}

          <div>
            <label htmlFor="wf-status" className="ui-label">
              Next workflow stage
            </label>
            <select
              id="wf-status"
              value={toStatus}
              onChange={(e) => setToStatus(e.target.value as PublicationStatus)}
              className="ui-select"
            >
              {allowed.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="wf-outcome" className="ui-label">
              Verification outcome (required)
            </label>
            <input
              id="wf-outcome"
              type="text"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              placeholder="e.g., Checked against DEPwD ADIP notification & WHO report"
              className="ui-input"
            />
          </div>

          <div>
            <label htmlFor="wf-changes" className="ui-label">
              Changes made / reviewer notes
            </label>
            <textarea
              id="wf-changes"
              rows={2}
              value={changesMade}
              onChange={(e) => setChangesMade(e.target.value)}
              placeholder="Summary of edits, verified links or corrections…"
              className="ui-textarea"
            />
          </div>

          <div>
            <label htmlFor="wf-next-date" className="ui-label">
              Next periodic review date
            </label>
            <input
              id="wf-next-date"
              type="date"
              value={nextReviewDate}
              onChange={(e) => setNextReviewDate(e.target.value)}
              className="ui-input"
            />
          </div>

          {error ? <p className="text-sm font-medium text-danger-text">{error}</p> : null}
        </form>
      ) : null}
    </Modal>
  );
}
