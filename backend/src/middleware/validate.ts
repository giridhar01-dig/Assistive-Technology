/**
 * Zod validation middleware. Parses and replaces req.body with the
 * typed value; failures become a 400 with per-field messages.
 */

import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { ApiError } from "../utils/errors";

export function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".") || "body";
        if (!fields[key]) fields[key] = issue.message;
      }
      next(ApiError.badRequest("validation_error", "Invalid request body", fields));
      return;
    }
    req.body = result.data;
    next();
  };
}
