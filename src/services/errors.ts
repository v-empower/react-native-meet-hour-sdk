/**
 * Thrown when the API answers with HTTP >= 400, or with HTTP 200 and `success: false`.
 * Also thrown before sending when a required field is missing (status 0, code `validation_error`).
 */
export class MeetHourApiError extends Error {
  /** The decoded response body, as returned. */
  readonly body: unknown;

  /** The body's `code`, when it has one. */
  readonly code?: string | number;

  /** Validation errors by field, when the API (or the client-side check) reports them. */
  readonly errors?: Record<string, string[]>;

  /** HTTP status; 0 for the client-side required-field check. */
  readonly status: number;

  /**
   * @param {string} message - The body's `message`, or a summary.
   * @param {Object} details - Status, code, errors and raw body.
   */
  constructor(
    message: string,
    details: {
      body?: unknown;
      code?: string | number;
      errors?: Record<string, string[]>;
      status: number;
    }
  ) {
    super(message);
    this.name = 'MeetHourApiError';
    this.status = details.status;
    this.code = details.code;
    this.errors = details.errors;
    this.body = details.body;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Thrown before sending when required fields are missing. */
export class MeetHourValidationError extends MeetHourApiError {
  /** The missing field names. */
  readonly missing: string[];

  /**
   * @param {string} endpoint - The SDK method name.
   * @param {string[]} missing - The missing field names.
   */
  constructor(endpoint: string, missing: string[]) {
    const errors: Record<string, string[]> = {};

    missing.forEach((field) => {
      errors[field] = [`The ${field} field is required.`];
    });
    super(`${endpoint}: missing required field(s): ${missing.join(', ')}`, {
      code: 'validation_error',
      errors,
      status: 0,
    });
    this.name = 'MeetHourValidationError';
    this.missing = missing;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Thrown when the request never got an HTTP answer (DNS, connection, timeout, CORS). */
export class MeetHourNetworkError extends Error {
  /** The underlying error (also available as `cause`). */
  readonly originalError: unknown;

  /**
   * @param {string} message - What failed.
   * @param {unknown} cause - The underlying error.
   */
  constructor(message: string, cause: unknown) {
    super(message);
    this.name = 'MeetHourNetworkError';
    this.originalError = cause;
    Object.defineProperty(this, 'cause', {
      configurable: true,
      value: cause,
      writable: true,
    });
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
