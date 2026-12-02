import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createUsersController } from "../controllers/users.controller";
import { profileUpdateSchema, preferencesUpdateSchema } from "../validators/schemas";
import type { UserService } from "../services/user-service";

export function createUsersRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  users: UserService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createUsersController(deps.users);

  router.get("/me", requireAuth, (req, res, next) => {
    controller.getProfile(req, res).catch(next);
  });
  router.patch("/me", requireAuth, validateBody(profileUpdateSchema), (req, res, next) => {
    controller.updateProfile(req, res).catch(next);
  });
  router.get("/me/preferences", requireAuth, (req, res, next) => {
    controller.getPreferences(req, res).catch(next);
  });
  router.patch(
    "/me/preferences",
    requireAuth,
    validateBody(preferencesUpdateSchema),
    (req, res, next) => {
      controller.updatePreferences(req, res).catch(next);
    }
  );

  return router;
}
