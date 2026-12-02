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
import { Select, TextArea, Checkbox } from "@/components/ui/form-controls";
import { useToast } from "@/contexts/toast-context";
import { useAccessibility } from "@/contexts/accessibility-context";
import api, { ApiFailure } from "@/lib/api/client";
import { useAsync } from "@/lib/hooks";
import { FILE_RULES } from "@/lib/utils/constants";
import { copyToClipboard, downloadText, formatDate } from "@/lib/utils/format";
import { hasErrors, validateAiText, type FieldErrors } from "@/lib/utils/validation";
import type { AiJob } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type Task = "simplify" | "summarize";

const SAMPLE_TEXT = `AccessBridge AI is an assistive technology platform that was created in order to demonstrate how artificial intelligence can facilitate equal access to digital information for people who have a wide variety of different abilities and requirements. The application utilises multiple sophisticated language processing capabilities in addition to image recognition functionality, and it additionally provides comprehensive support for individuals who experience visual, hearing, speech, mobility, or cognitive impairments of various kinds.`;

export function LearningPageView() {
  const { success, error: showError, info } = useToast();
  const { prefs } = useAccessibility();

  const [task, setTask] = useState<Task>("summarize");
  const [text, setText] = useState("");
  const [sentenceCount, setSentenceCount] = useState(3);
  const [level, setLevel] = useState<"standard" | "basic">("standard");
  const [useLocal, setUseLocal] = useState(true);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [activeJob, setActiveJob] = useState<AiJob | null>(null);
  const [copied, setCopied] = useState(false);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    data: history,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useAsync(() => api.jobs.list(10), []);

  useEffect(() => {
    if (!activeJob || ["completed", "failed", "cancelled"].includes(activeJob.status)) {
      return;
    }
    pollTimer.current = setTimeout(async () => {
      try {
        const updated = await api.jobs.get(activeJob.id);
        setActiveJob(updated);
        if (updated.status === "completed") {
          success("Your result is ready.");
          void reloadHistory();
        } else if (updated.status === "failed") {
          showError("Processing failed. Please try again.");
        }
      } catch {
        showError("Lost contact while processing. Check Activity history.");
        setActiveJob(null);
      }
    }, 700);
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [activeJob, success, showError, reloadHistory]);

  const handleFile = (file: File | null) => {
    if (!file) return;
    if (file.size > FILE_RULES.document.maxBytes) {
      setErrors({ text: `"${file.name}" is larger than ${FILE_RULES.document.maxLabel}.` });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? "");
      if (file.type === "application/pdf") {
        setErrors({
          text:
            "PDF text extraction needs the backend parser (Phase 2). For now, paste text or upload a .txt file.",
        });
        return;
      }
      setText(content);
      setErrors({});
      success(`Loaded "${file.name}" — ${content.length.toLocaleString()} characters.`);
    };
    reader.onerror = () => setErrors({ text: "Could not read that file." });
    reader.readAsText(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateAiText(text);
    setErrors(validation);
    if (hasErrors(validation)) {
      document.querySelector<HTMLTextAreaElement>('[name="learning-text"]')?.focus();
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const job = await api.jobs.create({
        module: "learning",
        taskType: task,
        sourceText: text,
        inputOptions:
          task === "summarize"
            ? { sentenceCount, mode: useLocal ? "local" : "mock" }
            : { level, mode: useLocal ? "local" : "mock" },
      });
      setActiveJob(job);
      info("Processing your text…");
    } catch (err) {
      if (err instanceof ApiFailure) {
        setErrors(err.fields ?? {});
        showError(err.message);
      } else {
        showError("Could not start the task. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!activeJob?.result) return;
    const ok = await copyToClipboard(activeJob.result.text);
    if (ok) {
      setCopied(true);
      success("Result copied.");
      setTimeout(() => setCopied(false), 2000);
    } else {
      showError("Could not copy to clipboard.");
    }
  };

  const handleDownload = () => {
    if (!activeJob?.result) return;
    downloadText(`${task}-${activeJob.id}.txt`, activeJob.result.text);
    success("Download started.");
  };

  const running = activeJob && ["pending", "processing"].includes(activeJob.status);
  const stats = activeJob?.result?.meta;

  return (
    <>
      <PageHeader
        title="Learning Assistant"
        description="Simplify complex text or summarize long passages into clear, digestible results."
        icon="book"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* --------------------------- Input ---------------------------- */}
        <section aria-labelledby="input-heading" className="lg:sticky lg:top-24 lg:self-start">
          <div className="ui-card p-5">
            <h2 id="input-heading" className="text-lg font-bold">
              Your text
            </h2>
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
              <fieldset className="rounded-lg border border-border p-3">
                <legend className="px-1 font-bold">Task</legend>
                <div role="radiogroup" aria-label="Learning task" className="flex gap-2">
                  {(
                    [
                      { value: "simplify", label: "Simplify" },
                      { value: "summarize", label: "Summarize" },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={task === option.value}
                      onClick={() => setTask(option.value)}
                      className={cn(
                        "ui-btn ui-btn-sm flex-1",
                        task === option.value ? "ui-btn-primary" : "ui-btn-secondary"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              {task === "summarize" ? (
                <Select
                  label="Summary length"
                  name="sentence-count"
                  value={String(sentenceCount)}
                  options={[
                    { value: "1", label: "1 sentence (shortest)" },
                    { value: "3", label: "3 sentences (default)" },
                    { value: "5", label: "5 sentences (detailed)" },
                    { value: "8", label: "8 sentences (comprehensive)" },
                  ]}
                  onChange={(event) => setSentenceCount(Number(event.target.value))}
                />
              ) : (
                <Select
                  label="Simplification level"
                  name="simplify-level"
                  value={level}
                  options={[
                    { value: "standard", label: "Standard — plainer wording" },
                    { value: "basic", label: "Basic — simplest wording" },
                  ]}
                  onChange={(event) => setLevel(event.target.value as "standard" | "basic")}
                />
              )}

              <TextArea
                label="Text to process"
                name="learning-text"
                required
                rows={8}
                showCount
                maxLength={20000}
                hint="Paste at least 30 characters, or upload a .txt file."
                value={text}
                error={errors.text}
                onChange={(event) => {
                  setText(event.target.value);
                  if (errors.text) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.text;
                      return next;
                    });
                  }
                }}
              />

              <div className="flex flex-wrap gap-3">
                <FileUpload
                  label="Or upload a text file"
                  accept=".txt,.text,text/plain"
                  maxBytes={FILE_RULES.document.maxBytes}
                  maxLabel={FILE_RULES.document.maxLabel}
                  file={null}
                  onFileSelected={handleFile}
                />
              </div>

              {process.env.NEXT_PUBLIC_API_URL ? (
                <p className="text-sm text-muted">
                  Text is processed by the configured AI service. The local preview uses a real text algorithm.
                </p>
              ) : (
                <Checkbox
                  label="Use local algorithms (real summarize/simplify, runs in your browser)"
                  hint="Alternative to the demo provider — results are computed from your text."
                  checked={useLocal}
                  onChange={(event) => setUseLocal(event.target.checked)}
                />
              )}

              <div className="flex flex-wrap gap-2">
                <Button type="submit" loading={submitting} iconLeft="sparkles">
                  {task === "simplify" ? "Simplify text" : "Summarize text"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setText(SAMPLE_TEXT);
                    setErrors({});
                  }}
                  type="button"
                >
                  Try sample text
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* --------------------------- Result --------------------------- */}
        <section aria-labelledby="result-heading" className="space-y-6">
          <h2 id="result-heading" className="sr-only">
            Result
          </h2>

          {!activeJob ? (
            <EmptyState
              icon="book"
              title="Nothing processed yet"
              description="Paste text (or load the sample), choose simplify or summarize, and your result appears here with speech, copy and download controls."
            />
          ) : running ? (
            <div className="ui-card p-6">
              <LoadingState
                label={activeJob.status === "pending" ? "Queued…" : "Processing text…"}
              />
            </div>
          ) : activeJob.status === "failed" ? (
            <ErrorState
              title="Processing failed"
              message="The task could not be completed (simulated failure). Please try again."
              onRetry={() => setActiveJob(null)}
              retryLabel="Start over"
            />
          ) : activeJob.status === "cancelled" ? (
            <div className="ui-card p-6 text-center">
              <p className="font-semibold">Task cancelled.</p>
              <Button className="mt-4" onClick={() => setActiveJob(null)}>
                Start over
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
                <Badge tone="info">
                  {activeJob.result.provider === "mock"
                    ? "Mock provider"
                    : "Local algorithm (real)"}
                </Badge>
              </div>

              <h3 className="mt-4 font-bold">
                {activeJob.taskType === "simplify" ? "Simplified text" : "Summary"}
              </h3>
              <div
                className="mt-3 whitespace-pre-wrap rounded-lg bg-surface-2 p-4 text-text"
                aria-live="polite"
              >
                {activeJob.result.text}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <SpeakButton text={activeJob.result.text} rate={prefs.speechRate} />
                <Button variant="secondary" onClick={() => void handleCopy()} iconLeft={copied ? "check" : "copy"}>
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="secondary" onClick={handleDownload} iconLeft="download">
                  Download .txt
                </Button>
              </div>

              {stats ? (
                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-muted">Input words</dt>
                    <dd className="font-semibold tabular-nums">
                      {String(stats.inputWords ?? "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Output words</dt>
                    <dd className="font-semibold tabular-nums">
                      {String(stats.outputWords ?? "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Input sentences</dt>
                    <dd className="font-semibold tabular-nums">
                      {String(stats.inputSentences ?? "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Output sentences</dt>
                    <dd className="font-semibold tabular-nums">
                      {String(stats.outputSentences ?? "—")}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </div>
          ) : null}

          {/* --------------------------- History -------------------------- */}
          <section aria-labelledby="recent-heading">
            <div className="mb-3 flex items-center justify-between">
              <h3 id="recent-heading" className="text-lg font-bold">
                Recent learning tasks
              </h3>
              <Button variant="ghost" size="sm" onClick={() => void reloadHistory()} iconLeft="refresh">
                Refresh
              </Button>
            </div>

            {historyLoading && !history ? (
              <LoadingState label="Loading history…" />
            ) : historyError ? (
              <ErrorState message={historyError} onRetry={() => void reloadHistory()} />
            ) : (history ?? []).filter((j) => j.module === "learning").length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                No learning tasks yet — results will be listed here.
              </p>
            ) : (
              <ul className="space-y-2">
                {(history ?? [])
                  .filter((j) => j.module === "learning")
                  .slice(0, 5)
                  .map((job) => (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => setActiveJob(job)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left hover:bg-surface-2",
                          activeJob?.id === job.id && "border-primary bg-primary-soft"
                        )}
                      >
                        <Icon name="book" size={18} className="shrink-0 text-muted" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold capitalize">
                            {job.taskType} ·{" "}
                            {String(
                              job.inputOptions.sentenceCount ??
                                job.inputOptions.level ??
                                "default"
                            )}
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
