/** Shared API contract types used by both clients. */

import type { AssistantModule, AiJob, TaskType } from "@/lib/types";

export interface CreateJobInput {
  module: AssistantModule;
  taskType: TaskType;
  inputOptions?: Record<string, unknown>;
  fileId?: string;
  /** Full source text for learning tasks. */
  sourceText?: string;
  /** Demo control: force the job into the failed state. */
  simulateFailure?: boolean;
}

export interface JobStatusUpdate {
  id: string;
  status: AiJob["status"];
}
