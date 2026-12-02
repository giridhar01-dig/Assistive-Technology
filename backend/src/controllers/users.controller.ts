import type { Request, Response } from "express";
import type { UserService } from "../services/user-service";
import { ok } from "../utils/responses";

export function createUsersController(users: UserService) {
  return {
    async getProfile(req: Request, res: Response): Promise<void> {
      ok(res, await users.getProfile(req.user!));
    },
    async updateProfile(req: Request, res: Response): Promise<void> {
      ok(res, await users.updateProfile(req.user!, req.body));
    },
    async getPreferences(req: Request, res: Response): Promise<void> {
      ok(res, await users.getPreferences(req.user!));
    },
    async updatePreferences(req: Request, res: Response): Promise<void> {
      ok(res, await users.updatePreferences(req.user!, req.body));
    },
  };
}
