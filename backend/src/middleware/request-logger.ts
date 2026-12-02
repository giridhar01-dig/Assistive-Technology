/**
 * Request logger. Logs method, path, status and duration only —
 * never request bodies, query values or authorization headers
 * (no sensitive content in logs).
 */

import type { NextFunction, Request, Response } from "express";

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const started = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
    // Path only (no query string) to avoid leaking tokens passed as params.
    const line = `${req.method} ${req.baseUrl}${req.path} ${res.statusCode} ${durationMs.toFixed(1)}ms`;
    if (res.statusCode >= 500) {
      console.error(line);
    } else {
      console.log(line);
    }
  });
  next();
}
