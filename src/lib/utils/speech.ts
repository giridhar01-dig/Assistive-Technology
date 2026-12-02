/**
 * Text-to-speech helpers backed by the browser Web Speech API.
 * Server-side TTS is added in Phase 2 where required.
 */

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export interface SpeakOptions {
  rate?: number;
  lang?: string;
  onEnd?: () => void;
  onError?: () => void;
}

/** Speak the given text, cancelling any speech already in progress. */
export function speak(text: string, options: SpeakOptions = {}): boolean {
  if (!speechSupported() || !text.trim()) return false;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = clamp(options.rate ?? 1, 0.5, 2);
  utterance.lang = options.lang ?? "en-US";
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (!speechSupported()) return;
  window.speechSynthesis.cancel();
}

export function isSpeaking(): boolean {
  return speechSupported() && window.speechSynthesis.speaking;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/* ---------------- Speech recognition (hands-free) ---------------- */

export interface RecognitionHandlers {
  onResult: (transcript: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

/**
 * Starts a one-shot speech recognition session.
 * Returns a stop function; null when the API is unavailable.
 */
export function startRecognition(
  lang: string,
  handlers: RecognitionHandlers
): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = (event: unknown) => {
    const e = event as {
      results: ArrayLike<ArrayLike<{ transcript: string }>>;
    };
    const transcript = e.results?.[0]?.[0]?.transcript ?? "";
    if (transcript) handlers.onResult(transcript);
  };
  recognition.onerror = (event: unknown) => {
    const e = event as { error?: string };
    const error = e.error ?? "unknown";
    if (error !== "aborted" && error !== "no-speech") {
      handlers.onError(
        error === "not-allowed"
          ? "Microphone access was denied. You can still type commands below."
          : `Voice input failed (${error}). You can still type commands below.`
      );
    }
  };
  recognition.onend = () => handlers.onEnd();

  try {
    recognition.start();
  } catch {
    handlers.onError("Could not start voice input. Type commands instead.");
    return null;
  }

  return () => {
    try {
      recognition.abort();
    } catch {
      /* already stopped */
    }
  };
}
