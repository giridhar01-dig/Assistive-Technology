/**
 * API client selector.
 *
 * - NEXT_PUBLIC_API_URL set  → HTTP client (Phase 2 Express API).
 * - NEXT_PUBLIC_API_URL unset → localStorage mock (Phase 1 fallback).
 *
 * Both implement the identical interface (the mock's shape is the
 * contract — enforced here by the ApiClient type) and share ApiFailure,
 * so no page/form/context changes when switching. The mock remains the
 * zero-setup demo default; set NEXT_PUBLIC_API_URL (e.g.
 * http://localhost:4000) to run against the real backend.
 */

import mockClient from "./mock-client";
import httpClient from "./http-client";
import type { CreateJobInput, JobStatusUpdate } from "./api-types";

/** The mock client's shape is the canonical API contract. */
type ApiClient = (typeof import("./mock-client"))["default"];

const useHttp = Boolean(process.env.NEXT_PUBLIC_API_URL);

const api: ApiClient = useHttp ? httpClient : mockClient;

export { ApiFailure } from "./errors";
export type { CreateJobInput, JobStatusUpdate };
export default api;
