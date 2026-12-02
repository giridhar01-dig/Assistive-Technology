/**
 * HTTP implementation of the AI client → FastAPI ai-service.
 *
 * - File tasks are sent as multipart/form-data; text tasks as JSON.
 * - An AbortController enforces the per-task timeout.
 * - Response payloads are validated; anything malformed becomes
 *   AiError("invalid_ai_response").
 * - Non-2xx responses become AiError("ai_provider_error") or
 *   AiError("ai_unavailable") when the service is unreachable.
 */

import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { AiError, type AiClient, type AiTaskRequest, type AiTaskResponse } from "./client";

const TASK_PATH: Record<AiTaskRequest["task"], string> = {
  describe: "/v1/vision/describe",
  ocr: "/v1/vision/ocr",
  read: "/v1/vision/read",
  transcribe: "/v1/speech/transcribe",
  simplify: "/v1/text/simplify",
  summarize: "/v1/text/summarize",
};

function isTaskResponse(value: unknown): value is AiTaskResponse {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.text === "string" && typeof v.provider === "string";
}

export class HttpAiClient implements AiClient {
  constructor(private readonly baseUrl: string) {}

  async run(req: AiTaskRequest, timeoutMs: number): Promise<AiTaskResponse> {
    const url = `${this.baseUrl.replace(/\/$/, "")}${TASK_PATH[req.task]}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const isFileTask = Boolean(req.file) && req.task !== "simplify" && req.task !== "summarize";
      const init: RequestInit = { method: "POST", signal: controller.signal };

      if (isFileTask && req.file) {
        const buf = await readFile(req.file.path);
        const form = new FormData();
        form.append(
          "file",
          new Blob([new Uint8Array(buf)], { type: req.file.mimeType }),
          basename(req.file.originalName)
        );
        if (req.simulateFailure) form.append("simulate_failure", "true");
        init.body = form;
      } else {
        init.headers = { "content-type": "application/json" };
        init.body = JSON.stringify({
          text: req.text ?? "",
          level: req.level,
          sentence_count: req.sentenceCount,
          mode: req.mode ?? "local",
          simulate_failure: req.simulateFailure ?? false,
        });
      }

      const res = await fetch(url, init);
      let payload: unknown = null;
      try {
        payload = await res.json();
      } catch {
        payload = null;
      }

      if (!res.ok) {
        const errBody = payload as { error?: { code?: string; message?: string } } | null;
        const code = errBody?.error?.code ?? "ai_provider_error";
        const message = errBody?.error?.message ?? `AI service returned ${res.status}`;
        if (code === "ai_timeout") throw new AiError("ai_timeout", message);
        throw new AiError("ai_provider_error", message);
      }

      const data = (payload as { data?: unknown } | null)?.data;
      if (!isTaskResponse(data)) {
        throw new AiError("invalid_ai_response", "AI service returned an unexpected payload shape");
      }
      return data;
    } catch (err) {
      if (err instanceof AiError) throw err;
      if ((err as Error).name === "AbortError") {
        throw new AiError("ai_timeout", `AI service did not respond within ${timeoutMs}ms`);
      }
      throw new AiError(
        "ai_unavailable",
        "AI service is unreachable. Ensure the ai-service is running."
      );
    } finally {
      clearTimeout(timer);
    }
  }
}
