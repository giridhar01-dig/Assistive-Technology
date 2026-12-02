import { randomUUID } from "node:crypto";

/** Prefixed unique ids, e.g. usr_9f3a…, job_1c2b… */
export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 16)}`;
}
