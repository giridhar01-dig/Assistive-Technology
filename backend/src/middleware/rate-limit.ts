/**
 * Rate limiting. Two tiers: a general API limiter and a stricter
 * limiter for authentication endpoints (login/register/reset).
 * Limits are configurable via env (tests raise/disable them).
 */

import rateLimit from "express-rate-limit";
import type { AppConfig } from "../config/env";

function limiter(windowMs: number, max: number, message: string) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    // Skip when max <= 0 so tests can disable throttling entirely.
    skip: () => max <= 0,
    message: { error: { code: "rate_limited", message } },
  });
}

export function createApiLimiter(config: AppConfig) {
  return limiter(
    config.rateLimit.windowMs,
    config.rateLimit.max,
    "Too many requests, please try again later"
  );
}

export function createAuthLimiter(config: AppConfig) {
  return limiter(
    config.authRateLimit.windowMs,
    config.authRateLimit.max,
    "Too many authentication attempts, please try again later"
  );
}
