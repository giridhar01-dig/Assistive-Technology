/**
 * Centralized error handler. Everything flows into one JSON envelope;
 * stack traces and internal messages are never sent to clients.
 */

import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/errors";
import { fail } from "../utils/responses";

export function notFoundHandler(req: Request, res: Response): void {
  fail(res, 404, "not_found", `No API route matches ${req.method} ${req.path}`);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ApiError) {
    fail(res, err.status, err.code, err.message, err.fields);
    return;
  }

  // Multer / body-parser style errors carry a `status` and `code`.
  const anyErr = err as { status?: number; statusCode?: number; code?: string; message?: string };
  const status = anyErr.status ?? anyErr.statusCode;
  if (status === 413 || anyErr.code === "LIMIT_FILE_SIZE") {
    fail(res, 413, "payload_too_large", "Uploaded file exceeds the allowed size");
    return;
  }
  if (status === 400 || anyErr.code === "entity.parse.failed") {
    fail(res, 400, "invalid_json", "Request body is not valid JSON");
    return;
  }
  if (typeof status === "number" && status >= 400 && status < 500) {
    fail(res, status, "bad_request", anyErr.message ?? "Bad request");
    return;
  }

  // Unexpected error: log internally, return a generic message only.
  console.error("[error]", err instanceof Error ? err.stack ?? err.message : err);
  fail(res, 500, "internal_error", "An unexpected internal error occurred");
}
