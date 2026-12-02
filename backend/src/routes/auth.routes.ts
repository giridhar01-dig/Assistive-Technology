import { Router } from "express";
import type { AuthService } from "../services/auth";
import { createAuthController } from "../controllers/auth.controller";
import { validateBody } from "../middleware/validate";
import { createAuthLimiter } from "../middleware/rate-limit";
import { createRequireAuth } from "../middleware/auth";
import type { AppConfig } from "../config/env";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import {
  loginSchema,
  passwordResetSchema,
  registerSchema,
} from "../validators/schemas";

export function createAuthRoutes(deps: {
  config: AppConfig;
  auth: AuthService;
  authProvider: AuthProvider;
  repos: Repositories;
}): Router {
  const router = Router();
  const controller = createAuthController(deps.auth);
  const limiter = createAuthLimiter(deps.config);
  const requireAuth = createRequireAuth({
    authProvider: deps.authProvider,
    repos: deps.repos,
  });

  // Strict rate limit on credential endpoints.
  router.post("/register", limiter, validateBody(registerSchema), (req, res, next) => {
    controller.register(req, res).catch(next);
  });
  router.post("/login", limiter, validateBody(loginSchema), (req, res, next) => {
    controller.login(req, res).catch(next);
  });
  router.post("/logout", requireAuth, (req, res, next) => {
    controller.logout(req, res).catch(next);
  });
  router.post("/password-reset", limiter, validateBody(passwordResetSchema), (req, res, next) => {
    controller.requestPasswordReset(req, res).catch(next);
  });
  // Token verification (session restore). Returns { data: session|null }.
  router.get("/session", (req, res, next) => {
    controller.session(req, res).catch(next);
  });

  return router;
}
