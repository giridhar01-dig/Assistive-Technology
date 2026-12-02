/**
 * Central error type. Controllers/services throw ApiError; the error
 * middleware turns it into a consistent JSON envelope with the right
 * HTTP status. Internal details never leak to clients.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    fields?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  static badRequest(code: string, message: string, fields?: Record<string, string>) {
    return new ApiError(400, code, message, fields);
  }
  static unauthorized(code: string, message: string) {
    return new ApiError(401, code, message);
  }
  static forbidden(code: string, message: string) {
    return new ApiError(403, code, message);
  }
  static notFound(code: string, message: string) {
    return new ApiError(404, code, message);
  }
  static conflict(code: string, message: string, fields?: Record<string, string>) {
    return new ApiError(409, code, message, fields);
  }
  static payloadTooLarge(code: string, message: string) {
    return new ApiError(413, code, message);
  }
  static unsupportedMedia(code: string, message: string, fields?: Record<string, string>) {
    return new ApiError(415, code, message, fields);
  }
  static tooManyRequests(code: string, message: string) {
    return new ApiError(429, code, message);
  }
  static internal(code: string, message: string) {
    return new ApiError(500, code, message);
  }
  static badGateway(code: string, message: string) {
    return new ApiError(502, code, message);
  }
  static serviceUnavailable(code: string, message: string) {
    return new ApiError(503, code, message);
  }
}
