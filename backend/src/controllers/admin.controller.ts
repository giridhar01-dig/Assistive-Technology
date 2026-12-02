/** Admin-only endpoints (role-based authorization proof). */

import type { Request, Response } from "express";
import type { Repositories } from "../repositories/interfaces";
import { ok } from "../utils/responses";

export function createAdminController(repos: Repositories) {
  return {
    async stats(_req: Request, res: Response): Promise<void> {
      ok(res, {
        users: await repos.users.count(),
        note: "Aggregated counters only — no personal data is exposed.",
      });
    },
  };
}
