"use client";

/**
 * Accessible audio player built on the native <audio> element
 * (browser controls are keyboard- and screen-reader-friendly) plus
 * optional captions/transcript panel when `transcript` is provided.
 */

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface AudioPlayerProps {
  src: string;
  title: string;
  /** Plain-text transcript shown under the player when provided. */
  transcript?: string;
  className?: string;
}

export function AudioPlayer({ src, title, transcript, className }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setSupported(audio.canPlayType("audio/mpeg") !== "" || true);
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => setPlaying(false);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
    };
  }, [src]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().then(
        () => setPlaying(true),
        () => setPlaying(false)
      );
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className={cn("rounded-xl border border-border bg-surface p-4", className)}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-hover"
        >
          <Icon name={playing ? "pause" : "play"} size={22} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" title={title}>
            {title}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="w-10 text-right text-xs tabular-nums text-muted" aria-hidden="true">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={currentTime}
              disabled={!duration}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label={`Seek within ${title}`}
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              className="h-2 flex-1 cursor-pointer accent-[var(--primary)]"
            />
            <span className="w-10 text-xs tabular-nums text-muted" aria-hidden="true">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>

      {!supported ? (
        <p className="mt-2 text-sm text-warning-text">
          Your browser may not support this audio format.
        </p>
      ) : null}

      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />

      {transcript ? (
        <details className="mt-3 rounded-lg bg-surface-2 p-3">
          <summary className="cursor-pointer text-sm font-semibold">
            View transcript / captions
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-sm text-text">{transcript}</p>
        </details>
      ) : null}
    </div>
  );
}

/**
 * "Read aloud" button wrapping the Web Speech API. Shows a stop button
 * while speech is active.
 */
export function SpeakButton({
  text,
  label = "Read aloud",
  rate = 1,
  className,
  disabled = false,
}: {
  text: string;
  label?: string;
  rate?: number;
  className?: string;
  disabled?: boolean;
}) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleClick = async () => {
    if (active) {
      window.speechSynthesis?.cancel();
      setActive(false);
      return;
    }
    const { speak, speechSupported } = await import("@/lib/utils/speech");
    if (!speechSupported() || !text.trim()) return;
    speak(text, { rate, onEnd: () => setActive(false) });
    setActive(true);
  };

  return (
    <Button
      variant={active ? "danger" : "secondary"}
      onClick={handleClick}
      disabled={disabled || !text.trim()}
      iconLeft={active ? "x" : "volume"}
      className={className}
    >
      {active ? "Stop reading" : label}
    </Button>
  );
}
