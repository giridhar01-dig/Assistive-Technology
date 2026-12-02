/** Shared JWT signing/decoding helpers used by both auth providers. */

import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export interface SignedToken {
  token: string;
  jti: string;
  expiresAt: string;
}

export function signApiToken(
  secret: string,
  expiresIn: string,
  userId: string
): SignedToken {
  const jti = randomUUID();
  const token = jwt.sign({ jti }, secret, {
    algorithm: "HS256",
    subject: userId,
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  });
  const decoded = jwt.decode(token) as { exp?: number } | null;
  const expiresAt = new Date(
    (decoded?.exp ?? Math.floor(Date.now() / 1000)) * 1000
  ).toISOString();
  return { token, jti, expiresAt };
}
