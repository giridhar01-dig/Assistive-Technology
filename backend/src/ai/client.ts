/**
 * AI client abstraction.
 *
 * The Express job service talks to the FastAPI ai-service through this
 * interface. HttpAiClient is the real implementation; tests inject fakes.
 * Timeouts, provider failures and malformed responses surface as AiError
 * with stable codes (ai_timeout / ai_provider_error / invalid_ai_response)
 * which the job service maps onto failed jobs.
 */

export class AiError extends Error {
  constructor(
    readonly code: "ai_timeout" | "ai_provider_error" | "invalid_ai_response" | "ai_unavailable",
    message: string
  ) {
    super(message);
    this.name = "AiError";
  }
}

export interface AiTaskRequest {
  task:
    | "describe"
    | "ocr"
    | "read"
    | "transcribe"
    | "simplify"
    | "summarize";
  /** Present for file-based tasks. */
  file?: { path: string; mimeType: string; originalName: string };
  text?: string;
  level?: "simple" | "medium" | "detailed";
  sentenceCount?: number;
  /** "local" runs real local text algorithms; "mock" returns demo output. */
  mode?: "local" | "mock";
  simulateFailure?: boolean;
}

export interface AiTaskResponse {
  text: string;
  meta?: Record<string, unknown>;
  provider: string;
}

export interface AiClient {
  run(req: AiTaskRequest, timeoutMs: number): Promise<AiTaskResponse>;
}
