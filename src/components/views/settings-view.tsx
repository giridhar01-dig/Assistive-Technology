"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Badge,
  Card,
  CardDescription,
  CardTitle,
  PageHeader,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Checkbox,
  Select,
  TextInput,
} from "@/components/ui/form-controls";
import { useAccessibility } from "@/contexts/accessibility-context";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import { LOCALES } from "@/lib/utils/constants";
import { hasErrors, validateProfile, type FieldErrors } from "@/lib/utils/validation";
import type { Locale, OutputMode } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

export function SettingsPageView() {
  const router = useRouter();
  const { user, updateUser, signOut, refreshUser } = useAuth();
  const { prefs, theme, setTheme, updatePrefs, resetToDefaults } = useAccessibility();
  const { success, error: showError } = useToast();

  /* ------------------------------ Profile ------------------------------ */
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [locale, setLocale] = useState<Locale>(user?.preferredLocale ?? "en");
  const [profileErrors, setProfileErrors] = useState<FieldErrors>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateProfile({ displayName });
    setProfileErrors(validation);
    if (hasErrors(validation)) return;

    setSavingProfile(true);
    try {
      const updated = await api.profile.update({
        displayName,
        preferredLocale: locale,
      });
      updateUser(updated);
      success("Profile saved.");
    } catch (err) {
      if (err instanceof ApiFailure && err.fields) setProfileErrors(err.fields);
      showError(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  /* --------------------------- Preferences ---------------------------- */
  const [savingPrefs, setSavingPrefs] = useState(false);

  const savePreferences = async () => {
    setSavingPrefs(true);
    try {
      await api.preferences.update({
        textScale: prefs.textScale,
        contrastMode: prefs.contrastMode,
        reducedMotion: prefs.reducedMotion,
        captionsEnabled: prefs.captionsEnabled,
        preferredLanguage: prefs.preferredLanguage,
        outputMode: prefs.outputMode,
        speechRate: prefs.speechRate,
      });
      await refreshUser();
      success("Accessibility preferences saved.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not save preferences.");
    } finally {
      setSavingPrefs(false);
    }
  };

  /* ---------------------------- Data controls -------------------------- */
  const [confirmReset, setConfirmReset] = useState(false);

  const handleResetData = () => {
    void (async () => {
      try {
        await api.demo.resetAllData();
      } catch {
        // Reset is best-effort; the local session is cleared either way.
      }
      success("Demo data reset. Redirecting to login…");
      setTimeout(() => {
        // Full page load is intentional: every in-memory context (session,
        // prefs, toasts) must be re-initialised from the reset store.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`${window.location.origin}/login`);
      }, 800);
    })();
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your profile, accessibility preferences and account data."
        icon="settings"
      />

      <div className="space-y-6">
        {/* ------------------------------ Profile ----------------------- */}
        <Card>
          <CardTitle as="h2">Profile</CardTitle>
          <CardDescription>How you appear across the platform.</CardDescription>
          <form onSubmit={saveProfile} noValidate className="mt-4 max-w-lg space-y-4">
            <TextInput
              label="Display name"
              name="display-name"
              required
              autoComplete="name"
              value={displayName}
              error={profileErrors.displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                if (profileErrors.displayName) setProfileErrors({});
              }}
            />
            <TextInput
              label="Email"
              name="email"
              type="email"
              value={user?.email ?? ""}
              disabled
              hint="Email changes require verification (Phase 2)."
              readOnly
            />
            <Select
              label="Interface language"
              name="locale"
              value={locale}
              options={LOCALES.map((l) => ({ value: l.value, label: l.label }))}
              onChange={(event) => setLocale(event.target.value as Locale)}
            />
            <div className="flex items-center gap-3">
              <Button type="submit" loading={savingProfile}>
                Save profile
              </Button>
              <Badge tone={user?.role === "admin" ? "info" : "neutral"}>
                Role: {user?.role ?? "user"}
              </Badge>
            </div>
          </form>
        </Card>

        {/* --------------------------- Appearance ----------------------- */}
        <Card>
          <CardTitle as="h2">Appearance</CardTitle>
          <CardDescription>
            Applied instantly and remembered on this device.
          </CardDescription>

          <div className="mt-4 space-y-5">
            <fieldset>
              <legend className="ui-label">Theme</legend>
              <div role="radiogroup" aria-label="Theme" className="flex flex-wrap gap-2">
                {(["light", "dark", "system"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={theme === option}
                    onClick={() => setTheme(option)}
                    className={cn(
                      "ui-btn ui-btn-sm capitalize",
                      theme === option ? "ui-btn-primary" : "ui-btn-secondary"
                    )}
                  >
                    {option === "system" ? "System" : option}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="settings-text-scale" className="ui-label">
                Text size: {Math.round(prefs.textScale * 100)}%
              </label>
              <input
                id="settings-text-scale"
                type="range"
                min={85}
                max={150}
                step={5}
                value={Math.round(prefs.textScale * 100)}
                onChange={(event) =>
                  updatePrefs({ textScale: Number(event.target.value) / 100 })
                }
                aria-valuetext={`${Math.round(prefs.textScale * 100)} percent`}
                className="h-2 w-full max-w-md cursor-pointer accent-[var(--primary)]"
              />
              <div className="flex max-w-md justify-between text-xs text-muted" aria-hidden="true">
                <span>85%</span>
                <span>100%</span>
                <span>150%</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <SettingToggle
                title="High contrast"
                body="Stronger colours, thicker borders, underlined links."
                pressed={prefs.contrastMode === "high"}
                onClick={() =>
                  updatePrefs({
                    contrastMode: prefs.contrastMode === "high" ? "normal" : "high",
                  })
                }
              />
              <SettingToggle
                title="Reduce motion"
                body="Minimise animations and transitions app-wide."
                pressed={prefs.reducedMotion}
                onClick={() => updatePrefs({ reducedMotion: !prefs.reducedMotion })}
              />
            </div>
          </div>
        </Card>

        {/* ------------------------ Communication ----------------------- */}
        <Card>
          <CardTitle as="h2">Language & speech</CardTitle>
          <CardDescription>
            Caption, language and text-to-speech defaults.
          </CardDescription>

          <div className="mt-4 grid max-w-xl gap-5">
            <Select
              label="Preferred language"
              name="preferred-language"
              value={prefs.preferredLanguage}
              options={LOCALES.map((l) => ({ value: l.value, label: l.label }))}
              onChange={(event) =>
                updatePrefs({ preferredLanguage: event.target.value as Locale })
              }
            />

            <fieldset>
              <legend className="ui-label">Output mode</legend>
              <div role="radiogroup" aria-label="Output mode" className="flex flex-wrap gap-2">
                {(
                  [
                    { value: "screen", label: "Screen text" },
                    { value: "speech", label: "Speech" },
                    { value: "both", label: "Both" },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={prefs.outputMode === option.value}
                    onClick={() =>
                      updatePrefs({ outputMode: option.value as OutputMode })
                    }
                    className={cn(
                      "ui-btn ui-btn-sm",
                      prefs.outputMode === option.value
                        ? "ui-btn-primary"
                        : "ui-btn-secondary"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <Checkbox
              label="Captions on by default"
              hint="Show transcripts and caption panels when available."
              checked={prefs.captionsEnabled}
              onChange={(event) =>
                updatePrefs({ captionsEnabled: event.target.checked })
              }
            />

            <div>
              <label htmlFor="settings-speech-rate" className="ui-label">
                Speech rate: {prefs.speechRate.toFixed(1)}×
              </label>
              <input
                id="settings-speech-rate"
                type="range"
                min={5}
                max={20}
                step={1}
                value={Math.round(prefs.speechRate * 10)}
                onChange={(event) =>
                  updatePrefs({ speechRate: Number(event.target.value) / 10 })
                }
                aria-valuetext={`${prefs.speechRate.toFixed(1)} times normal speed`}
                className="h-2 w-full max-w-md cursor-pointer accent-[var(--primary)]"
              />
              <div className="flex max-w-md justify-between text-xs text-muted" aria-hidden="true">
                <span>0.5×</span>
                <span>1.0×</span>
                <span>2.0×</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button onClick={() => void savePreferences()} loading={savingPrefs} iconLeft="check">
                Save preferences
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  resetToDefaults();
                  success("Preferences reset to defaults on this device.");
                }}
                iconLeft="refresh"
              >
                Reset to defaults
              </Button>
            </div>
          </div>
        </Card>

        {/* --------------------------- Data & session ------------------- */}
        <Card>
          <CardTitle as="h2">Data & session</CardTitle>
          <CardDescription>
            Phase 1 data lives in your browser&apos;s local storage.
          </CardDescription>

          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => void handleSignOut()} iconLeft="log-out">
              Sign out
            </Button>
            <Button variant="danger" onClick={() => setConfirmReset(true)} iconLeft="trash">
              Reset all demo data
            </Button>
          </div>

          <p className="mt-4 rounded-lg bg-surface-2 p-3 text-sm text-muted">
            <strong className="text-text">Phase 1 note:</strong> “Reset demo
            data” restores the seeded demo account and clears anything you
            added. Real accounts and databases arrive in Phases 2–3.
          </p>
        </Card>

        {/* ------------------------------ About ------------------------- */}
        <Card>
          <CardTitle as="h2">About this build</CardTitle>
          <div className="mt-3 space-y-2 text-sm text-muted">
            <p>
              <Icon name="sparkles" size={14} className="mr-1.5 inline text-primary-text" />
              AccessBridge AI — Phase 1 (frontend) milestone.
            </p>
            <p>
              Frontend: Next.js 16 · React 19 · TypeScript · Tailwind CSS 4.
              Data: mock API layer (see <code className="font-mono">src/lib/api</code>).
            </p>
            <p>Target standard: WCAG 2.2 Level AA.</p>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        message="Every reminder, board, phrase, job and activity entry — including the seeded demo content — will be restored to factory state. You will be signed out."
        confirmLabel="Reset everything"
        destructive
        onConfirm={handleResetData}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}

function SettingToggle({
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
