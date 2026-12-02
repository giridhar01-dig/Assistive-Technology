"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { SpeakButton } from "@/components/ui/audio-player";
import { Button } from "@/components/ui/button";
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/ui/card";
import { FileUpload } from "@/components/ui/file-upload";
import { Select } from "@/components/ui/form-controls";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import { useAsync } from "@/lib/hooks";
import { FILE_RULES } from "@/lib/utils/constants";
import { copyToClipboard, downloadText, formatDate } from "@/lib/utils/format";
import type { AiJob } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type TaskType = "image-description" | "ocr" | "pdf-read";

const TASK_OPTIONS: { value: TaskType; label: string; hint: string; kinds: ("image" | "document")[] }[] = [
  {
    value: "image-description",
    label: "Describe image",
    hint: "A plain-language description of what the picture shows.",
    kinds: ["image"],
  },
  {
    value: "ocr",
    label: "Extract text (OCR)",
    hint: "Pull printed text out of a photo or scan.",
    kinds: ["image"],
  },
  {
    value: "pdf-read",
    label: "Read PDF / text file",
    hint: "Load a document so it can be read aloud.",
    kinds: ["document"],
  },
];

function kindForTask(task: TaskType): "image" | "document" {
  return TASK_OPTIONS.find((t) => t.value === task)!.kinds[0];
}

export function VisionPageView() {
  const { success, error: showError, info } = useToast();
  const [task, setTask] = useState<TaskType>("image-description");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeJob, setActiveJob] = useState<AiJob | null>(null);
  const [, setPollFailures] = useState(0);
  const [copied, setCopied] = useState(false);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rules = FILE_RULES[kindForTask(task)];

  const {
    data: history,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useAsync(() => api.jobs.list(10), []);

  // Poll the active job until it reaches a terminal state.
  useEffect(() => {
    if (!activeJob || activeJob.status === "completed" || activeJob.status === "failed" || activeJob.status === "cancelled") {
      return;
    }
    pollTimer.current = setTimeout(async () => {
      try {
        const updated = await api.jobs.get(activeJob.id);
        setActiveJob(updated);
        setPollFailures(0);
        if (updated.status === "completed") {
          success("Your vision task is ready.");
          void reloadHistory();
        } else if (updated.status === "failed") {
          showError("The AI provider could not process this file. Please try again.");
        }
      } catch {
        setPollFailures((prev) => {
          const next = prev + 1;
          if (next >= 4) {
            showError("Lost contact while processing. Check Activity history.");
            setActiveJob(null);
          }
          return next;
        });
      }
    }, 700);
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [activeJob, success, showError, reloadHistory]);

  const handleTaskChange = (value: string) => {
    setTask(value as TaskType);
    setFile(null);
    setFormError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!file) {
      setFormError("Choose a file first.");
      return;
    }

    setSubmitting(true);
    try {
      const uploaded = await api.files.upload(file, kindForTask(task));
      const job = await api.jobs.create({
        module: "vision",
        taskType: task,
        fileId: uploaded.id,
        inputOptions: {
          originalName: uploaded.originalName,
          mimeType: uploaded.mimeType,
        },
      });
      setActiveJob(job);
      success("File uploaded — processing started.");
    } catch (err) {
      if (err instanceof ApiFailure) {
        setFormError(err.fields?.file ?? err.message);
        showError(err.message);
      } else {
        showError("Upload failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelJob = async () => {
    if (!activeJob) return;
    try {
      const cancelled = await api.jobs.cancel(activeJob.id);
      setActiveJob(cancelled);
      info("Job cancelled.");
    } catch (err) {
      showError(err instanceof ApiFailure ? err.message : "Could not cancel the job.");
    }
  };

  const handleCopy = async () => {
    if (!activeJob?.result) return;
    const ok = await copyToClipboard(activeJob.result.text);
    if (ok) {
      setCopied(true);
      success("Result copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } else {
      showError("Could not copy to clipboard.");
    }
  };

  const handleDownload = () => {
    if (!activeJob?.result) return;
    downloadText(
      `vision-${activeJob.taskType}-${activeJob.id}.txt`,
      activeJob.result.text
    );
    success("Download started.");
  };

  const running =
    activeJob &&
    (activeJob.status === "pending" || activeJob.status === "processing");

  return (
    <>
      <PageHeader
        title="Vision Assistant"
        description="Upload an image or document to get a description, extracted text or a readable PDF."
        icon="eye"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* ------------------------- Input form ------------------------- */}
        <section aria-labelledby="upload-heading" className="lg:sticky lg:top-24 lg:self-start">
          <div className="ui-card p-5">
            <h2 id="upload-heading" className="text-lg font-bold">
              New task
            </h2>
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
              <Select
                label="What should we do?"
                name="task"
                value={task}
                options={TASK_OPTIONS.map((t) => ({ value: t.value, label: t.label }))}
                hint={TASK_OPTIONS.find((t) => t.value === task)?.hint}
                onChange={(event) => handleTaskChange(event.target.value)}
              />

              <FileUpload
                label="File"
                accept={rules.accept}
                maxBytes={rules.maxBytes}
                maxLabel={rules.maxLabel}
                file={file}
                onFileSelected={(next) => {
                  setFile(next);
                  setFormError(null);
                }}
                error={formError ?? undefined}
                hint={`Accepts ${rules.extensions.join(", ")}`}
              />

              <Button type="submit" loading={submitting} className="w-full" iconLeft="sparkles">
                Run {TASK_OPTIONS.find((t) => t.value === task)?.label.toLowerCase()}
              </Button>
            </form>
          </div>
        </section>

        {/* -------------------------- Result --------------------------- */}
        <section aria-labelledby="result-heading" className="space-y-6">
          <h2 id="result-heading" className="sr-only">
            Result
          </h2>

          {!activeJob ? (
            <EmptyState
              icon="eye"
              title="No task running yet"
              description="Choose a task on the left, upload a file and press run. Results appear here with read-aloud, copy and download options."
            />
          ) : running ? (
            <div className="ui-card p-6">
              <LoadingState
                label={
                  activeJob.status === "pending"
                    ? "Queued…"
                    : "Processing your file…"
                }
              />
              <div className="mt-4 flex items-center justify-between gap-3">
                <Badge tone="info">{activeJob.status}</Badge>
                <Button variant="ghost" size="sm" onClick={() => void handleCancelJob()}>
                  Cancel task
                </Button>
              </div>
            </div>
          ) : activeJob.status === "failed" ? (
            <ErrorState
              title="Processing failed"
              message={
                activeJob.errorCode === "provider_unavailable"
                  ? "The AI provider is unavailable right now (simulated failure). Please try again."
                  : "The task could not be completed. Please try again."
              }
              onRetry={() => setActiveJob(null)}
              retryLabel="Start a new task"
            />
          ) : activeJob.status === "cancelled" ? (
            <div className="ui-card p-6 text-center">
              <p className="font-semibold">Task cancelled.</p>
              <Button className="mt-4" onClick={() => setActiveJob(null)}>
                Start a new task
              </Button>
            </div>
          ) : activeJob.result ? (
            <div className="ui-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge tone="success">
                    <Icon name="check" size={12} /> Completed
                  </Badge>
                  <span className="text-sm text-muted">
                    {formatDate(activeJob.completedAt ?? activeJob.createdAt)}
                  </span>
                </div>
                <Badge tone="warning">
                  {activeJob.result.provider === "mock" ? "Demo result" : "Local algorithm"}
                </Badge>
              </div>

              <h3 className="mt-4 font-bold">
                {TASK_OPTIONS.find((t) => t.value === activeJob.taskType)?.label}
              </h3>

              <div
                className="mt-3 whitespace-pre-wrap rounded-lg bg-surface-2 p-4 text-text"
                aria-live="polite"
              >
                {activeJob.result.text}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <SpeakButton text={activeJob.result.text} />
                <Button variant="secondary" onClick={() => void handleCopy()} iconLeft={copied ? "check" : "copy"}>
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="secondary" onClick={handleDownload} iconLeft="download">
                  Download .txt
                </Button>
              </div>
            </div>
          ) : null}

          {/* ------------------------- History -------------------------- */}
          <section aria-labelledby="recent-heading">
            <div className="mb-3 flex items-center justify-between">
              <h3 id="recent-heading" className="text-lg font-bold">
                Recent vision tasks
              </h3>
              <Button variant="ghost" size="sm" onClick={() => void reloadHistory()} iconLeft="refresh">
                Refresh
              </Button>
            </div>

            {historyLoading && !history ? (
              <LoadingState label="Loading history…" />
            ) : historyError ? (
              <ErrorState message={historyError} onRetry={() => void reloadHistory()} />
            ) : (history ?? []).filter((j) => j.module === "vision").length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                No vision tasks yet — they&apos;ll be listed here after you run one.
              </p>
            ) : (
              <ul className="space-y-2">
                {(history ?? [])
                  .filter((j) => j.module === "vision")
                  .slice(0, 5)
                  .map((job) => (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => setActiveJob(job)}
                        aria-label={`Open result for job ${job.id}`}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left hover:bg-surface-2",
                          activeJob?.id === job.id && "border-primary bg-primary-soft"
                        )}
                      >
                        <Icon name="image" size={18} className="shrink-0 text-muted" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {(job.inputOptions.originalName as string) ?? job.taskType}
                          </span>
                          <span className="block text-xs text-muted">
                            {formatDate(job.createdAt)}
                          </span>
                        </span>
                        <Badge
                          tone={
                            job.status === "completed"
                              ? "success"
                              : job.status === "failed"
                                ? "danger"
                                : "info"
                          }
                        >
                          {job.status}
                        </Badge>
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        </section>
      </div>
    </>
  );
}
