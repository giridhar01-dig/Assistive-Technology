"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { AudioPlayer, SpeakButton } from "@/components/ui/audio-player";
import { Button } from "@/components/ui/button";
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/ui/card";
import { FileUpload } from "@/components/ui/file-upload";
import { Select, Checkbox } from "@/components/ui/form-controls";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import { useAsync } from "@/lib/hooks";
import { FILE_RULES } from "@/lib/utils/constants";
import { copyToClipboard, downloadText, formatDate } from "@/lib/utils/format";
import type { AiJob } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi (हिन्दी)" },
  { value: "kn", label: "Kannada (ಕನ್ನಡ)" },
  { value: "es", label: "Spanish (Español)" },
];

export function HearingPageView() {
  const { success, error: showError } = useToast();
  const [language, setLanguage] = useState("en");
  const [withTimestamps, setWithTimestamps] = useState(true);
  const [speakerLabels, setSpeakerLabels] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeJob, setActiveJob] = useState<AiJob | null>(null);
  const [copied, setCopied] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rules = FILE_RULES.audio;

  const {
    data: history,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useAsync(() => api.jobs.list(10), []);

  // Revoke object URLs on unmount to avoid memory leaks.
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!activeJob || ["completed", "failed", "cancelled"].includes(activeJob.status)) {
      return;
    }
    pollTimer.current = setTimeout(async () => {
      try {
        const updated = await api.jobs.get(activeJob.id);
        setActiveJob(updated);
        if (updated.status === "completed") {
          success("Transcription ready.");
          void reloadHistory();
        } else if (updated.status === "failed") {
          showError("Transcription failed. Please try again.");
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!file) {
      setFormError("Choose an audio file first.");
      return;
    }

    setSubmitting(true);
    try {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(URL.createObjectURL(file));

      const uploaded = await api.files.upload(file, "audio");
      const job = await api.jobs.create({
        module: "hearing",
        taskType: "transcription",
        fileId: uploaded.id,
        inputOptions: {
          originalName: uploaded.originalName,
          language,
          withTimestamps,
          speakerLabels,
        },
      });
      setActiveJob(job);
      success("Audio uploaded — transcription started.");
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

  const handleCopy = async () => {
    if (!activeJob?.result) return;
    const ok = await copyToClipboard(activeJob.result.text);
    if (ok) {
      setCopied(true);
      success("Transcript copied.");
      setTimeout(() => setCopied(false), 2000);
    } else {
      showError("Could not copy to clipboard.");
    }
  };

  const handleDownload = () => {
    if (!activeJob?.result) return;
    downloadText(`transcript-${activeJob.id}.txt`, activeJob.result.text);
    success("Download started.");
  };

  const running =
    activeJob && ["pending", "processing"].includes(activeJob.status);

  return (
    <>
      <PageHeader
        title="Hearing Assistant"
        description="Upload audio to get a transcript you can read, copy, download or hear read back."
        icon="ear"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* ------------------------- Input form ------------------------- */}
        <section aria-labelledby="upload-heading" className="lg:sticky lg:top-24 lg:self-start">
          <div className="ui-card p-5">
            <h2 id="upload-heading" className="text-lg font-bold">
              New transcription
            </h2>
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
              {process.env.NEXT_PUBLIC_API_URL ? (
                <p className="text-sm text-muted">
                  The configured provider handles language automatically. Language selection,
                  timestamps and speaker labels are not currently supported by this API.
                  Without a configured speech provider, the result is a labelled demo, not a transcription.
                </p>
              ) : (
                <>
                  <Select
                    label="Audio language"
                    name="language"
                    value={language}
                    options={LANGUAGE_OPTIONS}
                    onChange={(event) => setLanguage(event.target.value)}
                  />
                  <fieldset className="space-y-3">
                    <legend className="ui-label">Transcript options</legend>
                    <Checkbox
                      label="Include timestamps"
                      checked={withTimestamps}
                      onChange={(event) => setWithTimestamps(event.target.checked)}
                    />
                    <Checkbox
                      label="Include speaker labels"
                      checked={speakerLabels}
                      onChange={(event) => setSpeakerLabels(event.target.checked)}
                    />
                  </fieldset>
                </>
              )}

              <FileUpload
                label="Audio file"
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

              <Button type="submit" loading={submitting} className="w-full" iconLeft="mic">
                Transcribe audio
              </Button>
            </form>
          </div>
        </section>

        {/* -------------------------- Result --------------------------- */}
        <section aria-labelledby="result-heading" className="space-y-6">
          <h2 id="result-heading" className="sr-only">
            Transcript result
          </h2>

          {audioUrl && file ? (
            <AudioPlayer
              src={audioUrl}
              title={file.name}
              transcript={activeJob?.result?.text}
            />
          ) : null}

          {!activeJob ? (
            <EmptyState
              icon="ear"
              title="No transcription yet"
              description="Upload an audio file and press transcribe. Your timestamped transcript will appear here."
            />
          ) : running ? (
            <div className="ui-card p-6">
              <LoadingState
                label={activeJob.status === "pending" ? "Queued…" : "Listening and transcribing…"}
              />
              <div className="mt-3 text-center">
                <Badge tone="info">{activeJob.status}</Badge>
              </div>
            </div>
          ) : activeJob.status === "failed" ? (
            <ErrorState
              title="Transcription failed"
              message="The provider could not process this audio (simulated failure). Try another file."
              onRetry={() => setActiveJob(null)}
              retryLabel="Start over"
            />
          ) : activeJob.status === "cancelled" ? (
            <div className="ui-card p-6 text-center">
              <p className="font-semibold">Transcription cancelled.</p>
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
                <Badge tone="warning">
                  {activeJob.result.provider === "mock" ? "Demo transcript" : activeJob.result.provider}
                </Badge>
              </div>

              <h3 className="mt-4 font-bold">Transcript</h3>
              <div
                className="mt-3 whitespace-pre-wrap rounded-lg bg-surface-2 p-4 text-text"
                aria-live="polite"
              >
                {activeJob.result.text}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <SpeakButton text={activeJob.result.text} label="Read transcript" />
                <Button variant="secondary" onClick={() => void handleCopy()} iconLeft={copied ? "check" : "copy"}>
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="secondary" onClick={handleDownload} iconLeft="download">
                  Download .txt
                </Button>
              </div>

              {activeJob.result.meta ? (
                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-muted">Duration</dt>
                    <dd className="font-semibold">
                      {String(activeJob.result.meta.durationSeconds ?? "—")}s
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Speakers</dt>
                    <dd className="font-semibold">
                      {String(activeJob.result.meta.speakers ?? "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Language</dt>
                    <dd className="font-semibold uppercase">
                      {String(activeJob.result.meta.language ?? language)}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </div>
          ) : null}

          {/* ------------------------- History -------------------------- */}
          <section aria-labelledby="recent-heading">
            <div className="mb-3 flex items-center justify-between">
              <h3 id="recent-heading" className="text-lg font-bold">
                Recent transcriptions
              </h3>
              <Button variant="ghost" size="sm" onClick={() => void reloadHistory()} iconLeft="refresh">
                Refresh
              </Button>
            </div>

            {historyLoading && !history ? (
              <LoadingState label="Loading history…" />
            ) : historyError ? (
              <ErrorState message={historyError} onRetry={() => void reloadHistory()} />
            ) : (history ?? []).filter((j) => j.module === "hearing").length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                No transcriptions yet — they&apos;ll be listed here.
              </p>
            ) : (
              <ul className="space-y-2">
                {(history ?? [])
                  .filter((j) => j.module === "hearing")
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
                        <Icon name="volume" size={18} className="shrink-0 text-muted" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {(job.inputOptions.originalName as string) ?? "Audio"}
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
