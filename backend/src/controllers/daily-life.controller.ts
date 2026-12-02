/** Daily-life module: reminders CRUD. */

import type { Request, Response } from "express";
import type { DailyLifeService } from "../services/daily-life-service";
import { ok } from "../utils/responses";

export function createDailyLifeController(reminders: DailyLifeService) {
  return {
    async list(req: Request, res: Response): Promise<void> {
      ok(res, await reminders.listReminders(req.user!));
    },
    async create(req: Request, res: Response): Promise<void> {
      ok(res, await reminders.createReminder(req.user!, req.body), 201);
    },
    async update(req: Request, res: Response): Promise<void> {
      ok(res, await reminders.updateReminder(req.user!, req.params.reminderId!, req.body));
    },
    async remove(req: Request, res: Response): Promise<void> {
      await reminders.deleteReminder(req.user!, req.params.reminderId!);
      ok(res, { message: "Reminder deleted" });
    },
  };
}
