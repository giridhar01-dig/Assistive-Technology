/** User profile & accessibility-preferences service. */

import type { Repositories } from "../repositories/interfaces";
import { ApiError } from "../utils/errors";
import type {
  AccessibilityPreferences,
  Profile,
  UserRecord,
} from "../types";

export class UserService {
  constructor(private readonly repos: Repositories) {}

  async getProfile(user: UserRecord): Promise<Profile> {
    return user.profile;
  }

  async updateProfile(
    user: UserRecord,
    patch: Partial<Pick<Profile, "displayName" | "preferredLocale" | "onboarded">>
  ): Promise<Profile> {
    const updated = await this.repos.users.updateProfile(user.id, patch);
    return updated.profile;
  }

  async getPreferences(user: UserRecord): Promise<AccessibilityPreferences> {
    return user.preferences;
  }

  async updatePreferences(
    user: UserRecord,
    patch: Partial<AccessibilityPreferences>
  ): Promise<AccessibilityPreferences> {
    if (typeof patch.textScale === "number" && (patch.textScale < 0.5 || patch.textScale > 2)) {
      throw ApiError.badRequest(
        "validation_error",
        "Invalid request body",
        { textScale: "Text scale must be between 0.5 and 2" }
      );
    }
    const updated = await this.repos.users.updatePreferences(user.id, patch);
    return updated.preferences;
  }
}
