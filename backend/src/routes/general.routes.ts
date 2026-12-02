import { Router } from "express";
import type { AppConfig } from "../config/env";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createGeneralController } from "../controllers/general.controller";
import { createAdminController } from "../controllers/admin.controller";
import { activityQuerySchema, contactSchema, feedbackSchema } from "../validators/schemas";
import type { GeneralService } from "../services/general-service";

export function createGeneralRoutes(deps: {
  config: AppConfig;
  authProvider: AuthProvider;
  repos: Repositories;
  general: GeneralService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createGeneralController(
    deps.general,
    deps.repos,
    {
      authProvider: deps.authProvider.name,
      aiServiceUrl: deps.config.aiServiceUrl,
      nodeEnv: deps.config.nodeEnv,
    },
    deps.config
  );
  const admin = createAdminController(deps.repos);

  // Health check (public).
  router.get("/health", (req, res, next) => {
    controller.health(req, res).catch(next);
  });

  // Activity history.
  router.get("/activity", requireAuth, validateActivityQuery, (req, res, next) => {
    controller.listActivity(req, res).catch(next);
  });
  router.delete("/activity/:activityId", requireAuth, (req, res, next) => {
    controller.removeActivity(req, res).catch(next);
  });
  router.delete("/activity", requireAuth, (req, res, next) => {
    controller.clearActivity(req, res).catch(next);
  });

  // Feedback (authenticated) + contact form (public, like the site footer).
  router.post("/feedback", requireAuth, validateBody(feedbackSchema), (req, res, next) => {
    controller.createFeedback(req, res).catch(next);
  });
  router.post("/contact", validateBody(contactSchema), (req, res, next) => {
    controller.createContact(req, res).catch(next);
  });

  // Admin-only operations (role-based authorization).
  router.get("/admin/stats", requireAuth, requireRole("admin"), (req, res, next) => {
    admin.stats(req, res).catch(next);
  });
  // Honest backup status — never claims backups are active (see docs/BACKUPS.md).
  router.get(
    "/admin/backup-status",
    requireAuth,
    requireRole("admin"),
    (req, res, next) => {
      controller.backupStatus(req, res).catch(next);
    }
  );

  // Development helper: reset demo assistant data (never enabled in production).
  if (deps.config.allowDemoReset) {
    router.post("/dev/reset-demo", requireAuth, (req, res, next) => {
      controller.resetDemo(req, res).catch(next);
    });
  }

  return router;
}

/** Query-string validation (module/limit) without replacing req.query. */
import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/errors";
function validateActivityQuery(req: Request, _res: Response, next: NextFunction): void {
  const result = activityQuerySchema.safeParse(req.query);
  if (!result.success) {
    next(
      ApiError.badRequest("validation_error", "Invalid query parameters", {
        query: "Invalid query parameters",
      })
    );
    return;
  }
  next();
}
