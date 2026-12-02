"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { useAccessibility } from "@/contexts/accessibility-context";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import { LOCALES } from "@/lib/utils/constants";
import type { Locale, OutputMode } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const STEPS = ["Welcome", "Display", "Communication", "Finish"] as const;

const ABILITY_OPTIONS = [
  { id: "visual", label: "Low vision or blindness", icon: "eye" },
  { id: "hearing", label: "Deaf or hard of hearing", icon: "ear" },
  { id: "speech", label: "Speech difficulty", icon: "message" },
  { id: "mobility", label: "Mobility or dexterity", icon: "keyboard" },
  { id: "cognitive", label: "Cognitive or learning", icon: "book" },
  { id: "none", label: "No specific needs", icon: "accessibility" },
];

interface DisplayPrefs {
  theme: "light" | "dark" | "system";
  textScale: number;
  contrastMode: "normal" | "high";
  reducedMotion: boolean;
}

interface CommsPrefs {
  preferredLanguage: Locale;
  captionsEnabled: boolean;
  outputMode: OutputMode;
  speechRate: number;
}

export function OnboardingPageView() {
  const router = useRouter();
  const { updateUser, user } = useAuth();
  const { prefs, theme, setTheme, replacePrefs } = useAccessibility();
  const { success, error: showError } = useToast();

  const [step, setStep] = useState(0);
  const [abilities, setAbilities] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [display, setDisplay] = useState<DisplayPrefs>({
    theme: theme,
    textScale: prefs.textScale,
    contrastMode: prefs.contrastMode,
    reducedMotion: prefs.reducedMotion,
  });

  const [comms, setComms] = useState<CommsPrefs>({
    preferredLanguage: prefs.preferredLanguage,
    captionsEnabled: prefs.captionsEnabled,
    outputMode: prefs.outputMode,
    speechRate: prefs.speechRate,
  });

  const toggleAbility = (id: string) => {
    if (id === "none") {
      setAbilities((prev) => (prev.includes("none") ? [] : ["none"]));
      return;
    }
    setAbilities((prev) => {
      const withoutNone = prev.filter((a) => a !== "none");
      return withoutNone.includes(id)
        ? withoutNone.filter((a) => a !== id)
        : [...withoutNone, id];
    });
  };

  const applyAndNext = () => {
    // Apply display prefs live so the user sees the effect immediately.
    setTheme(display.theme);
    replacePrefs({
      ...prefs,
      textScale: display.textScale,
      contrastMode: display.contrastMode,
      reducedMotion: display.reducedMotion,
      preferredLanguage: comms.preferredLanguage,
      captionsEnabled: comms.captionsEnabled,
      outputMode: comms.outputMode,
      speechRate: comms.speechRate,
    });
  };

  const finish = async (skipToDashboard = false) => {
    setSaving(true);
    try {
      applyAndNext();
      await api.preferences.update({
        textScale: display.textScale,
        contrastMode: display.contrastMode,
        reducedMotion: display.reducedMotion,
        captionsEnabled: comms.captionsEnabled,
        preferredLanguage: comms.preferredLanguage,
        outputMode: comms.outputMode,
        speechRate: comms.speechRate,
      });
      const profile = await api.profile.update({ onboarded: true });
      updateUser(profile);
      success(
        skipToDashboard
          ? "Setup skipped — you can change any setting later."
          : "Preferences saved. You're all set!"
      );
      router.replace("/dashboard");
    } catch (err) {
      if (err instanceof ApiFailure) showError(err.message);
      else showError("Could not save your preferences. Please try again.");
      setSaving(false);
    }
  };

  const goNext = () => {
    if (step === 1) applyAndNext();
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const goBack = () => setStep((prev) => Math.max(prev - 1, 0));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Accessibility setup"
        description={`A few quick choices to personalise ${"AccessBridge AI"} for ${user?.displayName ?? "you"}. You can change everything later in Settings.`}
        icon="accessibility"
      />

      {/* Progress */}
      <nav aria-label="Setup progress" className="mb-8">
        <ol className="flex items-center gap-2">
          {STEPS.map((label, index) => (
            <li key={label} className="flex flex-1 flex-col gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "h-2 rounded-full transition-colors",
                  index <= step ? "bg-primary" : "bg-surface-3"
                )}
              />
              <span
                className={cn(
                  "text-xs font-semibold",
                  index === step ? "text-primary-text" : "text-muted"
                )}
                aria-current={index === step ? "step" : undefined}
              >
                <span className="sr-only">Step {index + 1} of {STEPS.length}: </span>
                {label}
              </span>
            </li>
          ))}
        </ol>
      </nav>

      {/* Step 0 — welcome / needs */}
      {step === 0 ? (
        <section aria-labelledby="step-welcome">
          <h2 id="step-welcome" className="text-xl font-bold">
            What would you like help with?
          </h2>
          <p className="mt-1 text-muted">
            Pick anything that applies — we&apos;ll highlight relevant
            assistants. (Optional, stored only as a preference in Phase 1.)
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="Needs">
            {ABILITY_OPTIONS.map((option) => {
              const active = abilities.includes(option.id);
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAbility(option.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left font-semibold transition-colors",
                      active
                        ? "border-primary bg-primary-soft text-primary-text"
                        : "border-border bg-surface text-text hover:bg-surface-2"
                    )}
                  >
                    <span aria-hidden="true">
                      <Icon name={option.icon} size={20} />
                    </span>
                    {option.label}
                    {active ? (
                      <span aria-hidden="true" className="ml-auto">
                        <Icon name="check" size={18} />
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* Step 1 — display */}
      {step === 1 ? (
        <section aria-labelledby="step-display" className="space-y-6">
          <div>
            <h2 id="step-display" className="text-xl font-bold">
              How should things look?
            </h2>
            <p className="mt-1 text-muted">Changes apply instantly — try them out.</p>
          </div>

          <fieldset className="rounded-xl border border-border p-4">
            <legend className="px-1 font-bold">Theme</legend>
            <div className="flex flex-wrap gap-2">
              {(["light", "dark", "system"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={display.theme === option}
                  onClick={() => setDisplay((prev) => ({ ...prev, theme: option }))}
                  className={cn(
                    "ui-btn ui-btn-sm capitalize",
                    display.theme === option ? "ui-btn-primary" : "ui-btn-secondary"
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-border p-4">
            <legend className="px-1 font-bold">Text size</legend>
            <label htmlFor="text-scale" className="ui-label">
              Scale: {Math.round(display.textScale * 100)}%
            </label>
            <input
              id="text-scale"
              type="range"
              min={85}
              max={150}
              step={5}
              value={Math.round(display.textScale * 100)}
              onChange={(event) =>
                setDisplay((prev) => ({
                  ...prev,
                  textScale: Number(event.target.value) / 100,
                }))
              }
              aria-valuetext={`${Math.round(display.textScale * 100)} percent`}
              className="h-2 w-full cursor-pointer accent-[var(--primary)]"
            />
            <div className="flex justify-between text-xs text-muted" aria-hidden="true">
              <span>85%</span>
              <span>150%</span>
            </div>
          </fieldset>

          <div className="grid gap-3 sm:grid-cols-2">
            <ToggleCard
              title="High contrast"
              body="Stronger colours and thicker borders."
              pressed={display.contrastMode === "high"}
              onClick={() =>
                setDisplay((prev) => ({
                  ...prev,
                  contrastMode: prev.contrastMode === "high" ? "normal" : "high",
                }))
              }
            />
            <ToggleCard
              title="Reduce motion"
              body="Minimise animations and transitions."
              pressed={display.reducedMotion}
              onClick={() =>
                setDisplay((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }))
              }
            />
          </div>
        </section>
      ) : null}

      {/* Step 2 — communication */}
      {step === 2 ? (
        <section aria-labelledby="step-comms" className="space-y-6">
          <div>
            <h2 id="step-comms" className="text-xl font-bold">
              How should content reach you?
            </h2>
            <p className="mt-1 text-muted">
              Language, captions and speech output preferences.
            </p>
          </div>

          <div>
            <label htmlFor="onboarding-language" className="ui-label">
              Preferred language
            </label>
            <select
              id="onboarding-language"
              className="ui-select"
              value={comms.preferredLanguage}
              onChange={(event) =>
                setComms((prev) => ({
                  ...prev,
                  preferredLanguage: event.target.value as Locale,
                }))
              }
            >
              {LOCALES.map((locale) => (
                <option key={locale.value} value={locale.value}>
                  {locale.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="ui-label">Output mode</span>
            <div role="radiogroup" aria-label="Output mode" className="flex flex-wrap gap-2">
              {(
                [
                  { value: "screen", label: "On-screen text" },
                  { value: "speech", label: "Spoken aloud" },
                  { value: "both", label: "Both" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={comms.outputMode === option.value}
                  onClick={() => setComms((prev) => ({ ...prev, outputMode: option.value }))}
                  className={cn(
                    "ui-btn ui-btn-sm",
                    comms.outputMode === option.value ? "ui-btn-primary" : "ui-btn-secondary"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ToggleCard
              title="Captions on by default"
              body="Show transcripts and captions where available."
              pressed={comms.captionsEnabled}
              onClick={() =>
                setComms((prev) => ({ ...prev, captionsEnabled: !prev.captionsEnabled }))
              }
            />
            <div className="rounded-xl border border-border p-4">
              <label htmlFor="speech-rate" className="ui-label">
                Speech rate: {comms.speechRate.toFixed(1)}×
              </label>
              <input
                id="speech-rate"
                type="range"
                min={5}
                max={20}
                step={1}
                value={Math.round(comms.speechRate * 10)}
                onChange={(event) =>
                  setComms((prev) => ({
                    ...prev,
                    speechRate: Number(event.target.value) / 10,
                  }))
                }
                aria-valuetext={`${comms.speechRate.toFixed(1)} times normal speed`}
                className="h-2 w-full cursor-pointer accent-[var(--primary)]"
              />
              <div className="flex justify-between text-xs text-muted" aria-hidden="true">
                <span>0.5×</span>
                <span>2.0×</span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Step 3 — finish */}
      {step === 3 ? (
        <section aria-labelledby="step-finish">
          <h2 id="step-finish" className="text-xl font-bold">
            You&apos;re ready to go! 🎉
          </h2>
          <p className="mt-2 text-muted">Here&apos;s what we saved for you:</p>
          <ul className="mt-4 space-y-2 rounded-xl border border-border bg-surface p-5 text-sm">
            <SummaryRow label="Theme" value={display.theme} />
            <SummaryRow
              label="Text size"
              value={`${Math.round(display.textScale * 100)}%`}
            />
            <SummaryRow
              label="Contrast"
              value={display.contrastMode === "high" ? "High" : "Normal"}
            />
            <SummaryRow
              label="Reduced motion"
              value={display.reducedMotion ? "On" : "Off"}
            />
            <SummaryRow
              label="Language"
              value={LOCALES.find((l) => l.value === comms.preferredLanguage)?.label ?? "English"}
            />
            <SummaryRow
              label="Output"
              value={
                comms.outputMode === "both"
                  ? "Screen + speech"
                  : comms.outputMode === "speech"
                    ? "Speech"
                    : "Screen"
              }
            />
            <SummaryRow
              label="Captions"
              value={comms.captionsEnabled ? "On" : "Off"}
            />
            <SummaryRow label="Speech rate" value={`${comms.speechRate.toFixed(1)}×`} />
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => void finish(false)} loading={saving} iconRight="arrow-right">
              Go to dashboard
            </Button>
            <Button variant="secondary" onClick={() => void finish(true)} disabled={saving}>
              Skip for now
            </Button>
          </div>
        </section>
      ) : null}

      {/* Navigation */}
      {step < 3 ? (
        <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
          <Button
            variant="ghost"
            onClick={goBack}
            disabled={step === 0}
            iconLeft="chevron-right"
            className={cn(step === 0 && "invisible", "[&>svg]:rotate-180")}
          >
            Back
          </Button>
          <Button onClick={goNext} iconRight="arrow-right">
            {step === 0 ? "Start setup" : "Continue"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function ToggleCard({
  title,
  body,
  pressed,
  onClick,
}: {
  title: string;
  body: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded-xl border-2 p-4 text-left transition-colors",
        pressed
          ? "border-primary bg-primary-soft"
          : "border-border bg-surface hover:bg-surface-2"
      )}
    >
      <span className="flex items-center justify-between gap-2 font-bold">
        {title}
        <span
          aria-hidden="true"
          className={cn(
            "flex size-6 items-center justify-center rounded-full",
            pressed ? "bg-primary text-on-primary" : "bg-surface-3 text-muted"
          )}
        >
          <Icon name={pressed ? "check" : "x"} size={14} />
        </span>
      </span>
      <span className="mt-1 block text-sm text-muted">{body}</span>
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-border py-2 last:border-0">
      <span className="text-muted">{label}</span>
      <span className="font-semibold capitalize">{value}</span>
    </li>
  );
}
