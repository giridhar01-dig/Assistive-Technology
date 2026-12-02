/** General service: activity history, feedback, contact. */

import type { Repositories } from "../repositories/interfaces";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";
import type {
  ActivityEntry,
  AssistantModule,
  ContactMessage,
  Feedback,
  UserRecord,
} from "../types";

export class GeneralService {
  constructor(private readonly repos: Repositories) {}

  listActivity(
    user: UserRecord,
    opts: { module?: string; limit?: number } = {}
  ): Promise<ActivityEntry[]> {
    return this.repos.activity.listByUser(user.id, opts);
  }

  async removeActivity(user: UserRecord, id: string): Promise<void> {
    const all = await this.repos.activity.listByUser(user.id, { limit: 1000 });
    const entry = all.find((a) => a.id === id);
    if (!entry) {
      throw ApiError.notFound("activity_not_found", "Activity entry not found");
    }
    await this.repos.activity.delete(id);
  }

  async clearActivity(user: UserRecord): Promise<void> {
    await this.repos.activity.deleteByUser(user.id);
  }

  createFeedback(
    user: UserRecord,
    input: { module: Feedback["module"]; rating: number; comment?: string }
  ): Promise<Feedback> {
    return this.repos.feedback.create({
      id: newId("fbk"),
      userId: user.id,
      module: input.module,
      rating: input.rating,
      comment: input.comment ?? "",
      createdAt: new Date().toISOString(),
    });
  }

  createContact(
    input: { name: string; email: string; subject: string; message: string }
  ): Promise<ContactMessage> {
    return this.repos.contact.create({
      id: newId("msg"),
      ...input,
      createdAt: new Date().toISOString(),
    });
  }

  /** Append an activity entry (used by job completion hooks, boards, etc.). */
  async logActivity(
    user: UserRecord,
    module: AssistantModule | "general",
    action: string,
    detail: string
  ): Promise<ActivityEntry> {
    return this.repos.activity.create({
      id: newId("act"),
      userId: user.id,
      module,
      action,
      detail,
      createdAt: new Date().toISOString(),
    });
  }
}
