"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Badge, PageHeader } from "@/components/ui/card";
import { useToast } from "@/contexts/toast-context";
import { useAccessibility } from "@/contexts/accessibility-context";
import {
  recognitionSupported,
  startRecognition,
  speechSupported,
  speak,
} from "@/lib/utils/speech";
import { cn } from "@/lib/utils/cn";

/* --------------------------- Command registry --------------------------- */

interface CommandContext {
  navigate: (href: string) => void;
  setTheme: (theme: "light" | "dark") => void;
  increaseText: () => void;
  decreaseText: () => void;
  toggleContrast: () => void;
  toggleMotion: () => void;
  speakStatus: (message: string) => void;
}

interface CommandDef {
  id: string;
  phrases: string[];
  label: string;
  hint: string;
  icon: string;
  run: (ctx: CommandContext) => string;
}

const COMMANDS: CommandDef[] = [
  {
    id: "go-dashboard",
    phrases: ["go to dashboard", "open dashboard", "dashboard", "show dashboard", "home"],
    label: "Go to dashboard",
    hint: "“Open dashboard”",
    icon: "dashboard",
    run: (ctx) => {
      ctx.navigate("/dashboard");
      return "Opening dashboard.";
    },
  },
  {
    id: "go-vision",
    phrases: ["open vision", "vision assistant", "describe image", "go to vision", "see"],
    label: "Open Vision Assistant",
    hint: "“Open vision”",
    icon: "eye",
    run: (ctx) => {
      ctx.navigate("/vision");
      return "Opening Vision Assistant.";
    },
  },
  {
    id: "go-hearing",
    phrases: ["open hearing", "hearing assistant", "transcribe audio", "go to hearing"],
    label: "Open Hearing Assistant",
    hint: "“Open hearing”",
    icon: "ear",
    run: (ctx) => {
      ctx.navigate("/hearing");
      return "Opening Hearing Assistant.";
    },
  },
  {
    id: "go-communication",
    phrases: ["open communication", "communication board", "speak board", "go to communication"],
    label: "Open Communication Assistant",
    hint: "“Open communication”",
    icon: "message",
    run: (ctx) => {
      ctx.navigate("/communication");
      return "Opening Communication Assistant.";
    },
  },
  {
    id: "go-learning",
    phrases: ["open learning", "learning assistant", "simplify text", "go to learning"],
    label: "Open Learning Assistant",
    hint: "“Open learning”",
    icon: "book",
    run: (ctx) => {
      ctx.navigate("/learning");
      return "Opening Learning Assistant.";
    },
  },
  {
    id: "go-reminders",
    phrases: ["open reminders", "daily life", "my reminders", "go to reminders", "schedule"],
    label: "Open Daily-Life Assistant",
    hint: "“Open reminders”",
    icon: "calendar",
    run: (ctx) => {
      ctx.navigate("/daily-life");
      return "Opening reminders.";
    },
  },
  {
    id: "go-history",
    phrases: ["open history", "activity history", "show history", "go to history"],
    label: "Open activity history",
    hint: "“Open history”",
    icon: "history",
    run: (ctx) => {
      ctx.navigate("/history");
      return "Opening activity history.";
    },
  },
  {
    id: "go-settings",
    phrases: ["open settings", "settings", "preferences", "go to settings"],
    label: "Open settings",
    hint: "“Open settings”",
    icon: "settings",
    run: (ctx) => {
      ctx.navigate("/settings");
      return "Opening settings.";
    },
  },
  {
    id: "theme-dark",
    phrases: ["dark mode", "switch to dark", "dark theme"],
    label: "Switch to dark theme",
    hint: "“Dark mode”",
    icon: "moon",
    run: (ctx) => {
      ctx.setTheme("dark");
      return "Dark theme on.";
    },
  },
  {
    id: "theme-light",
    phrases: ["light mode", "switch to light", "light theme"],
    label: "Switch to light theme",
    hint: "“Light mode”",
    icon: "sun",
    run: (ctx) => {
      ctx.setTheme("light");
      return "Light theme on.";
    },
  },
  {
    id: "text-bigger",
    phrases: ["increase text size", "bigger text", "text bigger", "zoom in"],
    label: "Increase text size",
    hint: "“Increase text size”",
    icon: "text-size",
    run: (ctx) => {
      ctx.increaseText();
      return "Text size increased.";
    },
  },
  {
    id: "text-smaller",
    phrases: ["decrease text size", "smaller text", "text smaller", "zoom out"],
    label: "Decrease text size",
    hint: "“Decrease text size”",
    icon: "text-size",
    run: (ctx) => {
      ctx.decreaseText();
      return "Text size decreased.";
    },
  },
  {
    id: "contrast",
    phrases: ["high contrast", "toggle contrast", "switch contrast"],
    label: "Toggle high contrast",
    hint: "“High contrast”",
    icon: "contrast",
    run: (ctx) => {
      ctx.toggleContrast();
      return "High contrast toggled.";
    },
  },
  {
    id: "motion",
    phrases: ["reduce motion", "toggle motion", "less motion"],
    label: "Toggle reduced motion",
    hint: "“Reduce motion”",
    icon: "motion",
    run: (ctx) => {
      ctx.toggleMotion();
      return "Reduced motion toggled.";
    },
  },
];

/** Best-match command for a free-text transcript. */
function matchCommand(input: string): CommandDef | null {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return null;

  // Exact phrase match first.
  for (const command of COMMANDS) {
    if (command.phrases.some((phrase) => phrase === normalized)) return command;
  }
  // Substring match.
  for (const command of COMMANDS) {
    if (command.phrases.some((phrase) => normalized.includes(phrase))) return command;
  }
  // All-words match.
  const words = normalized.split(/\s+/);
  for (const command of COMMANDS) {
    if (
      command.phrases.some((phrase) =>
        words.every((word) => phrase.includes(word))
      )
    ) {
      return command;
    }
  }
  return null;
}

interface LogEntry {
  id: number;
  input: string;
  outcome: string;
  ok: boolean;
  at: string;
}

/* -------------------------------- Page --------------------------------- */

export function HandsFreePageView() {
  const router = useRouter();
  const { success, error: showError, info } = useToast();
  const { prefs, setTheme, updatePrefs } = useAccessibility();

  const [micSupported] = useState(() =>
    typeof window !== "undefined" ? recognitionSupported() : false
  );
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState("");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const logCounter = useRef(0);
  const stopRecognitionRef = useRef<(() => void) | null>(null);

  const buildContext = useCallback((): CommandContext => ({
    navigate: (href) => router.push(href),
    setTheme: (next) => setTheme(next),
    increaseText: () =>
      updatePrefs({
        textScale: Math.min(1.5, Math.round((prefs.textScale + 0.1) * 100) / 100),
      }),
    decreaseText: () =>
      updatePrefs({
        textScale: Math.max(0.85, Math.round((prefs.textScale - 0.1) * 100) / 100),
      }),
    toggleContrast: () =>
      updatePrefs({
        contrastMode: prefs.contrastMode === "high" ? "normal" : "high",
      }),
    toggleMotion: () => updatePrefs({ reducedMotion: !prefs.reducedMotion }),
    speakStatus: (message) => {
      if (speechSupported() && prefs.outputMode !== "screen") {
        speak(message, { rate: prefs.speechRate });
      }
    },
  }), [router, setTheme, updatePrefs, prefs.textScale, prefs.contrastMode, prefs.reducedMotion, prefs.outputMode, prefs.speechRate]);

  const execute = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      const command = matchCommand(trimmed);
      logCounter.current += 1;
      const entry: LogEntry = {
        id: logCounter.current,
        input: trimmed,
        outcome: command ? command.run(buildContext()) : "Command not recognised.",
        ok: Boolean(command),
        at: new Date().toLocaleTimeString(),
      };

      setLastOutcome(entry.outcome);
      setLog((prev) => [entry, ...prev].slice(0, 30));

      if (command) {
        success(entry.outcome);
        buildContext().speakStatus(entry.outcome);
      } else {
        showError(`"${trimmed}" wasn't recognised. Try one of the commands below.`);
      }
    },
    [buildContext, success, showError]
  );

  const toggleListening = () => {
    setMicError(null);
    if (listening) {
      stopRecognitionRef.current?.();
      stopRecognitionRef.current = null;
      setListening(false);
      return;
    }
    if (!micSupported) {
      setMicError("Voice input is not supported in this browser. Type commands instead.");
      return;
    }
    const stop = startRecognition(prefs.preferredLanguage, {
      onResult: (transcript) => {
        execute(transcript);
        setListening(false);
        stopRecognitionRef.current = null;
      },
      onError: (message) => {
        setMicError(message);
        setListening(false);
        stopRecognitionRef.current = null;
      },
      onEnd: () => {
        setListening(false);
        stopRecognitionRef.current = null;
      },
    });
    if (stop) {
      stopRecognitionRef.current = stop;
      setListening(true);
      info("Listening… say a command.");
    }
  };

  // Stop recognition when leaving the page.
  useEffect(() => {
    return () => {
      stopRecognitionRef.current?.();
    };
  }, []);

  const handleTypedSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    execute(typedInput);
    setTypedInput("");
  };

  return (
    <>
      <PageHeader
        title="Hands-Free Assistant"
        description="Control the app with your voice or the keyboard. Every command also works from the command box below."
        icon="mic"
        actions={
          <Badge tone="neutral">
            {micSupported ? "Voice input available" : "Keyboard mode"}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* ------------------------ Voice input ------------------------ */}
        <section aria-labelledby="voice-heading" className="space-y-4">
          <div className="ui-card p-6 text-center">
            <h2 id="voice-heading" className="text-lg font-bold">
              Voice control
            </h2>
            <p className="mt-1 text-sm text-muted">
              {micSupported
                ? "Press the microphone, allow access, and say a command."
                : "This browser doesn't support the Web Speech API — use the command box below instead."}
            </p>

            <button
              type="button"
              onClick={toggleListening}
              disabled={!micSupported}
              aria-pressed={listening}
              aria-label={listening ? "Stop listening" : "Start voice input"}
              className={cn(
                "mx-auto mt-6 flex size-24 items-center justify-center rounded-full border-4 transition-all",
                listening
                  ? "animate-pulse border-danger bg-danger-soft text-danger-text"
                  : "border-primary bg-primary-soft text-primary-text hover:bg-primary"
              )}
            >
              <Icon name={listening ? "x" : "mic"} size={36} />
            </button>
            <p className="mt-3 font-semibold" role="status">
              {listening ? "Listening…" : "Tap to speak"}
            </p>

            {micError ? (
              <p role="alert" className="mt-3 rounded-lg bg-danger-soft p-3 text-sm text-danger-text">
                {micError}
              </p>
            ) : null}

            {lastOutcome ? (
              <p
                aria-live="polite"
                className="mt-4 rounded-lg bg-surface-2 p-3 text-sm font-medium"
              >
                {lastOutcome}
              </p>
            ) : null}
          </div>

          {/* Typed fallback */}
          <div className="ui-card p-5">
            <h2 className="text-lg font-bold">Command box</h2>
            <p className="mt-1 text-sm text-muted">
              Type a command and press Enter — identical to saying it.
            </p>
            <form onSubmit={handleTypedSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <div className="flex-1">
                <label htmlFor="command-input" className="sr-only">
                  Command
                </label>
                <input
                  id="command-input"
                  type="text"
                  className="ui-input"
                  placeholder="e.g., open vision"
                  value={typedInput}
                  onChange={(event) => setTypedInput(event.target.value)}
                  autoComplete="off"
                />
              </div>
              <Button type="submit" iconLeft="terminal" disabled={!typedInput.trim()}>
                Run
              </Button>
            </form>
          </div>

          {/* Session log */}
          <div className="ui-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Command log</h2>
              {log.length > 0 ? (
                <Button size="sm" variant="ghost" onClick={() => setLog([])}>
                  Clear
                </Button>
              ) : null}
            </div>
            {log.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                Commands you run will be listed here with their results.
              </p>
            ) : (
              <ol className="mt-3 space-y-2" aria-label="Command log">
                {log.map((entry) => (
                  <li
                    key={entry.id}
                    className={cn(
                      "rounded-lg border p-3 text-sm",
                      entry.ok
                        ? "border-success-text bg-success-soft"
                        : "border-danger-text bg-danger-soft"
                    )}
                  >
                    <p className="font-semibold">
                      <span aria-hidden="true" className="mr-1.5">
                        {entry.ok ? "✓" : "✗"}
                      </span>
                      “{entry.input}”
                      <span className="ml-2 text-xs font-normal text-muted">{entry.at}</span>
                    </p>
                    <p className="mt-0.5 text-muted">{entry.outcome}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* ------------------------ Reference ------------------------- */}
        <section aria-labelledby="commands-heading" className="space-y-4">
          <div className="ui-card p-5">
            <h2 id="commands-heading" className="text-lg font-bold">
              Available voice commands
            </h2>
            <p className="mt-1 text-sm text-muted">
              Say any phrase below (or type it). Matching is forgiving —
              partial phrases usually work too.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {COMMANDS.map((command) => (
                <li key={command.id}>
                  <button
                    type="button"
                    onClick={() => execute(command.phrases[0])}
                    className="flex w-full items-start gap-2.5 rounded-lg border border-border bg-surface-2 p-3 text-left hover:bg-surface-3"
                    aria-label={`Run example: ${command.label}`}
                  >
                    <Icon name={command.icon} size={17} className="mt-0.5 shrink-0 text-primary-text" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{command.label}</span>
                      <span className="block text-xs text-muted">{command.hint}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ui-card p-5">
            <h2 className="text-lg font-bold">Keyboard shortcuts</h2>
            <p className="mt-1 text-sm text-muted">
              Everything works without a mouse. Use Tab / Shift+Tab to move,
              Enter or Space to activate, and Escape to close dialogs.
            </p>
            <table className="mt-4 w-full text-sm">
              <caption className="sr-only">Keyboard shortcuts</caption>
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th scope="col" className="py-2 font-semibold">Key</th>
                  <th scope="col" className="py-2 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Tab / Shift+Tab", "Move between controls"],
                  ["Enter / Space", "Activate button or link"],
                  ["Escape", "Close dialog or menu"],
                  ["Arrow keys", "Move within menus"],
                  ["Skip link (first Tab)", "Jump straight to main content"],
                ].map(([key, action]) => (
                  <tr key={key} className="border-b border-border last:border-0">
                    <td className="py-2.5">
                      <kbd className="rounded border border-border bg-surface-2 px-2 py-0.5 font-mono text-xs font-bold">
                        {key}
                      </kbd>
                    </td>
                    <td className="py-2.5">{action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-border bg-surface-2 p-4 text-sm text-muted">
            <p>
              <strong className="text-text">Accessibility note:</strong>{" "}
              microphone permission is requested only when you tap the mic
              button, and no audio leaves your browser in Phase 1 (speech
              recognition is performed by your browser&apos;s own service).
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
