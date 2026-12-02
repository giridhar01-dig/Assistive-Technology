/**
 * Authentication & authorization middleware.
 *
 * - requireAuth: verifies the bearer token (via the configured auth
 *   provider), rejects revoked/expired tokens, loads the user and
 *   attaches it to req.user. The client-supplied user id is NEVER
 *   trusted — identity always comes from the verified token.
 * - requireRole: role-based authorization (e.g. admin-only routes).
 */

import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/errors";
import type { AuthProvider } from "../services/auth-provider";
import type { Repositories } from "../repositories/interfaces";
import type { UserRecord } from "../types";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserRecord;
      authJti?: string;
      authVerified?: { userId: string; jti: string; expiresAtMs: number };
    }
  }
}

export function createRequireAuth(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
}) {
  return async function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const header = req.headers.authorization;
      if (!header || !header.toLowerCase().startsWith("bearer ")) {
        throw ApiError.unauthorized("missing_token", "Authentication required");
      }
      const token = header.slice(7).trim();
      if (!token) {
        throw ApiError.unauthorized("missing_token", "Authentication required");
      }

      const verified = await deps.authProvider.verifyToken(token);
      if (!verified) {
        throw ApiError.unauthorized("invalid_token", "Session is invalid or expired");
      }
      if (await deps.repos.tokens.has(verified.jti)) {
        throw ApiError.unauthorized("token_revoked", "Session has been revoked");
      }

      const user = await deps.repos.users.findById(verified.userId);
      if (!user) {
        throw ApiError.unauthorized("invalid_token", "Session is invalid or expired");
      }

      req.user = user;
      req.authJti = verified.jti;
      req.authVerified = verified;
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireRole(...roles: Array<UserRecord["profile"]["role"]>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized("missing_token", "Authentication required"));
      return;
    }
    if (!roles.includes(req.user.profile.role)) {
      next(ApiError.forbidden("forbidden", "You do not have access to this resource"));
      return;
    }
    next();
  };
}
