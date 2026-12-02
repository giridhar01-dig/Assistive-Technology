import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createDailyLifeController } from "../controllers/daily-life.controller";
import { reminderCreateSchema, reminderUpdateSchema } from "../validators/schemas";
import type { DailyLifeService } from "../services/daily-life-service";

export function createDailyLifeRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  reminders: DailyLifeService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createDailyLifeController(deps.reminders);

  router.get("/reminders", requireAuth, (req, res, next) => {
    controller.list(req, res).catch(next);
  });
  router.post("/reminders", requireAuth, validateBody(reminderCreateSchema), (req, res, next) => {
    controller.create(req, res).catch(next);
  });
  router.patch(
    "/reminders/:reminderId",
    requireAuth,
    validateBody(reminderUpdateSchema),
    (req, res, next) => {
      controller.update(req, res).catch(next);
    }
  );
  router.delete("/reminders/:reminderId", requireAuth, (req, res, next) => {
    controller.remove(req, res).catch(next);
  });

  return router;
}
