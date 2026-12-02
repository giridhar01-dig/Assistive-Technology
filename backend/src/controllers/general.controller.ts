/** General endpoints: activity history, delete/clear activity, feedback, contact, health. */

import type { Request, Response } from "express";
import type { GeneralService } from "../services/general-service";
import type { Repositories } from "../repositories/interfaces";
import type { AppConfig } from "../config/env";
import { getBackupStatus } from "../services/backup-service";
import { ok } from "../utils/responses";

export function createGeneralController(
  general: GeneralService,
  repos: Repositories,
  meta: { authProvider: string; aiServiceUrl: string; nodeEnv: string },
  config: AppConfig
) {
  return {
    async listActivity(req: Request, res: Response): Promise<void> {
      const query = req.query as { module?: string; limit?: string };
      ok(
        res,
        await general.listActivity(req.user!, {
          module: query.module,
          limit: query.limit ? Number(query.limit) : undefined,
        })
      );
    },
    async removeActivity(req: Request, res: Response): Promise<void> {
      await general.removeActivity(req.user!, req.params.activityId!);
      ok(res, { message: "Activity entry deleted" });
    },
    async clearActivity(req: Request, res: Response): Promise<void> {
      await general.clearActivity(req.user!);
      ok(res, { message: "Activity history cleared" });
    },
    async createFeedback(req: Request, res: Response): Promise<void> {
      ok(res, await general.createFeedback(req.user!, req.body), 201);
    },
    async createContact(req: Request, res: Response): Promise<void> {
      ok(res, await general.createContact(req.body), 201);
    },
    async health(_req: Request, res: Response): Promise<void> {
      ok(res, {
        status: "ok",
        authProvider: meta.authProvider,
        aiServiceUrl: meta.aiServiceUrl,
        uptimeSeconds: Math.round(process.uptime()),
      });
    },
    async resetDemo(req: Request, res: Response): Promise<void> {
      await repos.resetDemoData();
      ok(res, { message: "Demo data reset" });
    },
    async backupStatus(_req: Request, res: Response): Promise<void> {
      ok(res, getBackupStatus(config, repos));
    },
  };
}
