/**
 * Shared API error type used by BOTH clients (mock + HTTP) so
 * `instanceof ApiFailure` checks in forms/views work regardless of
 * which client is active.
 */

export class ApiFailure extends Error {
  code: string;
  fields?: Record<string, string>;

  constructor(code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiFailure";
    this.code = code;
    this.fields = fields;
  }
}
