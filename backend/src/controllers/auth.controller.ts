import type { Request, Response } from "express";
import type { AuthService } from "../services/auth";
import { ok } from "../utils/responses";
import { ApiError } from "../utils/errors";

export function createAuthController(auth: AuthService) {
  return {
    async register(req: Request, res: Response): Promise<void> {
      const session = await auth.register(req.body);
      ok(res, session, 201);
    },
    async login(req: Request, res: Response): Promise<void> {
      const session = await auth.login(req.body);
      ok(res, session);
    },
    async logout(req: Request, res: Response): Promise<void> {
      // requireAuth already verified the token and attached it.
      const verified = req.authVerified;
      if (!req.user || !verified) {
        throw ApiError.unauthorized("missing_token", "Authentication required");
      }
      await auth.logout(verified);
      ok(res, { message: "Signed out" });
    },
    async session(req: Request, res: Response): Promise<void> {
      const header = req.headers.authorization ?? "";
      const token = header.toLowerCase().startsWith("bearer ")
        ? header.slice(7).trim()
        : "";
      if (!token) {
        ok(res, null);
        return;
      }
      const session = await auth.getSession(token);
      ok(res, session);
    },
    async requestPasswordReset(req: Request, res: Response): Promise<void> {
      const result = await auth.requestPasswordReset(req.body.email);
      ok(res, result);
    },
  };
}
