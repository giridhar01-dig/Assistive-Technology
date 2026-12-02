import type { Response } from "express";

/**
 * Consistent response envelopes:
 *   success → { "data": ... }
 *   failure → { "error": { code, message, fields? } }
 */

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export function ok<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ data });
}

export function fail(
  res: Response,
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>
): void {
  const body: ApiErrorBody = { error: { code, message } };
  if (fields && Object.keys(fields).length > 0) body.error.fields = fields;
  res.status(status).json(body);
}
