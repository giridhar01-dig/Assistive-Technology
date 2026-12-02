/** Daily-life reminders service. */

import type { Repositories } from "../repositories/interfaces";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";
import type { Reminder, UserRecord } from "../types";

export class DailyLifeService {
  constructor(private readonly repos: Repositories) {}

  listReminders(user: UserRecord): Promise<Reminder[]> {
    return this.repos.reminders.listByUser(user.id);
  }

  async getReminder(user: UserRecord, id: string): Promise<Reminder> {
    const reminder = await this.repos.reminders.findById(id);
    if (!reminder || reminder.userId !== user.id) {
      throw ApiError.notFound("reminder_not_found", "Reminder not found");
    }
    return reminder;
  }

  createReminder(
    user: UserRecord,
    input: {
      title: string;
      description?: string;
      scheduledAt: string;
      timezone?: string;
      isCompleted?: boolean;
    }
  ): Promise<Reminder> {
    return this.repos.reminders.create({
      id: newId("rem"),
      userId: user.id,
      title: input.title,
      description: input.description ?? "",
      scheduledAt: input.scheduledAt,
      timezone: input.timezone ?? "Asia/Kolkata",
      isCompleted: input.isCompleted ?? false,
    });
  }

  async updateReminder(
    user: UserRecord,
    id: string,
    patch: Partial<
      Pick<Reminder, "title" | "description" | "scheduledAt" | "timezone" | "isCompleted">
    >
  ): Promise<Reminder> {
    await this.getReminder(user, id);
    return this.repos.reminders.update(id, patch);
  }

  async deleteReminder(user: UserRecord, id: string): Promise<void> {
    await this.getReminder(user, id);
    await this.repos.reminders.delete(id);
  }
}
