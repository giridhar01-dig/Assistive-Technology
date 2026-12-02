"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Badge, Card, CardTitle } from "@/components/ui/card";
import {
  ACCESSIBILITY_CHECKLIST,
  AWARENESS_QUIZ,
  INCLUSION_CHALLENGES,
  MYTHS_VS_FACTS,
  RPWD_2016_DISABILITIES,
} from "@/lib/knowledge/awareness-interactive";
import { cn } from "@/lib/utils/cn";

export function MythsVsFactsSection() {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [guesses, setGuesses] = useState<Record<string, "myth" | "fact">>({});
  const allRevealed = MYTHS_VS_FACTS.every((m) => revealed[m.id]);

  function toggleAll() {
    if (allRevealed) {
      setRevealed({});
    } else {
      const next: Record<string, boolean> = {};
      for (const item of MYTHS_VS_FACTS) next[item.id] = true;
      setRevealed(next);
    }
  }

  return (
    <section aria-labelledby="myths-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="myths-heading" className="text-2xl font-bold tracking-tight">
            Myths vs Facts: Challenge Everyday Misconceptions
          </h2>
          <p className="mt-1 text-sm text-muted">
            Test yourself first by choosing &ldquo;Myth&rdquo; or &ldquo;Fact&rdquo;, or reveal any
            card to read the accurate explanation, why the misconception misleads, and its primary
            reference.
          </p>
        </div>
        <button type="button" onClick={toggleAll} className="ui-btn ui-btn-secondary ui-btn-sm">
          {allRevealed ? "Hide all explanations" : "Reveal all facts"}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {MYTHS_VS_FACTS.map((item) => {
          const isOpen = Boolean(revealed[item.id]);
          const guess = guesses[item.id];
          return (
            <Card key={item.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge tone="neutral">{item.topic}</Badge>
                  {isOpen ? (
                    <Badge tone="warning">Misconception (Myth)</Badge>
                  ) : (
                    <Badge tone="info">Statement</Badge>
                  )}
                </div>
                <h3 className="text-base font-bold text-text">&ldquo;{item.myth}&rdquo;</h3>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={guess === "myth"}
                    onClick={() => {
                      setGuesses((prev) => ({ ...prev, [item.id]: "myth" }));
                      setRevealed((prev) => ({ ...prev, [item.id]: true }));
                    }}
                    className={cn(
                      "ui-btn ui-btn-sm",
                      guess === "myth" ? "ui-btn-primary" : "ui-btn-secondary"
                    )}
                  >
                    Myth
                  </button>
                  <button
                    type="button"
                    aria-pressed={guess === "fact"}
                    onClick={() => {
                      setGuesses((prev) => ({ ...prev, [item.id]: "fact" }));
                      setRevealed((prev) => ({ ...prev, [item.id]: true }));
                    }}
                    className={cn(
                      "ui-btn ui-btn-sm",
                      guess === "fact" ? "ui-btn-primary" : "ui-btn-secondary"
                    )}
                  >
                    Fact
                  </button>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`fact-panel-${item.id}`}
                    onClick={() =>
                      setRevealed((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className="ui-btn ui-btn-ghost ui-btn-sm"
                  >
                    <Icon name={isOpen ? "chevron-down" : "chevron-right"} size={16} />
                    {isOpen ? "Hide fact" : "Reveal fact & explanation"}
                  </button>
                </div>

                {isOpen ? (
                  <div
                    id={`fact-panel-${item.id}`}
                    className="mt-1 rounded-lg border border-success-text bg-success-soft p-4 text-sm"
                  >
                    {guess ? (
                      <p className="mb-1 text-xs font-bold text-text">
                        {guess === "myth"
                          ? "Correct — this statement is a common myth."
                          : "Actually, this statement is a misconception (myth)."}
                      </p>
                    ) : null}
                    <p className="font-bold text-success-text">Accurate explanation</p>
                    <p className="mt-1 text-text">{item.fact}</p>
                    <p className="mt-2 text-xs font-semibold text-text">
                      Why this misconception is misleading:
                    </p>
                    <p className="mt-0.5 text-xs text-text">{item.whyMisleading}</p>
                    <p className="mt-2 text-xs">
                      Reference:{" "}
                      <a
                        href={item.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary-text underline"
                      >
                        {item.referenceTitle}
                      </a>
                    </p>
                  </div>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export function AwarenessQuizSection() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answeredCount = Object.keys(answers).length;
  const correctCount = AWARENESS_QUIZ.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <section aria-labelledby="quiz-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="quiz-heading" className="text-2xl font-bold tracking-tight">
            Disability Awareness &amp; Inclusion Quiz
          </h2>
          <p className="mt-1 text-sm text-muted">
            Check your understanding of disability rights, models, respectful etiquette and
            accessibility.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone="info">
            Score: {correctCount} / {AWARENESS_QUIZ.length} ({answeredCount} answered)
          </Badge>
          {answeredCount > 0 ? (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="ui-btn ui-btn-ghost ui-btn-sm"
            >
              Reset quiz
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {AWARENESS_QUIZ.map((q, idx) => {
          const selected = answers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <Card key={q.id}>
              <fieldset>
                <legend className="text-base font-bold text-text">
                  {idx + 1}. {q.question}
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const checked = selected === optIdx;
                    return (
                      <label
                        key={opt}
                        className={cn(
                          "flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-sm transition-colors",
                          checked
                            ? "border-primary bg-primary-soft font-semibold"
                            : "border-border bg-bg hover:bg-surface-2"
                        )}
                      >
                        <input
                          type="radio"
                          name={`quiz-${q.id}`}
                          checked={checked}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className="mt-0.5 size-4 accent-[var(--primary)]"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {isAnswered ? (
                <div
                  role="status"
                  className={cn(
                    "mt-3 rounded-lg border p-3 text-sm",
                    isCorrect
                      ? "border-success-text bg-success-soft text-text"
                      : "border-warning-text bg-warning-soft text-text"
                  )}
                >
                  <p className="font-bold">
                    {isCorrect ? "Correct!" : `Not quite — option ${q.correctIndex + 1} is accurate.`}
                  </p>
                  <p className="mt-1">{q.explanation}</p>
                  <p className="mt-1 text-xs text-muted">Source: {q.sourceLabel}</p>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export function AccessibilityChecklistSection() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const completedCount = ACCESSIBILITY_CHECKLIST.filter((c) => checked[c.id]).length;

  function downloadChecklistGuide() {
    const lines = [
      "ACCESSBRIDGE AI — EVERYDAY INCLUSION & ACCESSIBILITY CHECKLIST",
      "Target framework: WCAG 2.2 AA, UNCRPD & India RPwD Act 2016 principles",
      "",
      ...ACCESSIBILITY_CHECKLIST.map(
        (item) =>
          `[${checked[item.id] ? "x" : " "}] (${item.area}) ${item.label}\n    Tip: ${item.tip}`
      ),
      "",
      "Note: Educational reference only — not a formal legal compliance audit.",
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "accessbridge-accessibility-checklist.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-labelledby="checklist-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="checklist-heading" className="text-2xl font-bold tracking-tight">
            Everyday Accessibility Checklist &amp; Learning Challenges
          </h2>
          <p className="mt-1 text-sm text-muted">
            Practical checks for classrooms, workplaces, clinics and digital communications.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success">
            {completedCount} / {ACCESSIBILITY_CHECKLIST.length} checked
          </Badge>
          <button
            type="button"
            onClick={downloadChecklistGuide}
            className="ui-btn ui-btn-secondary ui-btn-sm"
          >
            <Icon name="download" size={16} />
            Download checklist (.txt)
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardTitle as="h3">Interactive Accessibility Checklist</CardTitle>
          <ul className="mt-4 flex flex-col gap-3">
            {ACCESSIBILITY_CHECKLIST.map((item) => {
              const isDone = Boolean(checked[item.id]);
              return (
                <li
                  key={item.id}
                  className="rounded-lg border border-border bg-bg p-3"
                >
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() =>
                        setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="mt-1 size-4 accent-[var(--primary)]"
                    />
                    <span>
                      <span className="block text-xs font-bold uppercase tracking-wide text-primary-text">
                        {item.area}
                      </span>
                      <span className="block text-sm font-semibold text-text">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{item.tip}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardTitle as="h3">5-Minute Accessibility Challenges</CardTitle>
            <p className="mt-1 text-sm text-muted">
              Try one quick hands-on practice today to spot barriers in everyday tools.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {INCLUSION_CHALLENGES.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-lg border border-border bg-surface-2 p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-text">{ch.title}</span>
                    <Badge tone="info">{ch.duration}</Badge>
                  </div>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-text">
                    {ch.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <p className="mt-2 text-xs font-medium text-primary-text">Goal: {ch.goal}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle as="h3">RPwD Act, 2016: 21 Specified Disabilities</CardTitle>
            <p className="mt-1 text-xs text-muted">
              Statutory schedule categories recognized in India (source: India Code / DEPwD).
            </p>
            <div className="mt-3 space-y-2 text-xs">
              {RPWD_2016_DISABILITIES.map((grp) => (
                <div key={grp.group} className="rounded-lg border border-border bg-bg p-2.5">
                  <p className="font-bold text-text">{grp.group}</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted">
                    {grp.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
