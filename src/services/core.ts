/* eslint-disable @typescript-eslint/dot-notation */
// Bracket access is kept on purpose: this file is shared with the Angular SDK, whose
// tsconfig sets noPropertyAccessFromIndexSignature.
// Framework-free helpers shared by the clients: URL building, the required-field check,
// default fields for the OAuth calls and turning an answer into a result or an error.
import {
  ENDPOINTS,
  type EndpointDefinition,
  type EndpointName,
} from './endpoints';
import { MeetHourApiError, MeetHourValidationError } from './errors';

export const DEFAULT_BASE_URL = 'https://api.meethour.io';
export const DEFAULT_API_VERSION = 'v1.2';
export const DEFAULT_TIMEOUT_MS = 30000;

/** Client options shared by every MeetHour TypeScript client. */
export interface MeetHourClientOptions {
  /** Access token sent as `Authorization: Bearer`. Set by `login()` / `refreshToken()` too. */
  accessToken?: string;

  /** API version for versioned endpoints. Default `v1.2`. */
  apiVersion?: string;

  /** API origin. Default `https://api.meethour.io`. */
  baseUrl?: string;

  /** OAuth client id (Developers page). Backend only. */
  clientId?: string;

  /** OAuth client secret (Developers page). Backend only: never ship it to a browser. */
  clientSecret?: string;

  /** Refresh token, used once to recover from a 401 when client id and secret are set. */
  refreshToken?: string;

  /** Request timeout in milliseconds. Default 30000. */
  timeout?: number;
}

/**
 * Returns the endpoint definition.
 *
 * @param {EndpointName} name - SDK method name.
 * @returns {EndpointDefinition}
 */
export function endpoint(name: EndpointName): EndpointDefinition {
  return ENDPOINTS[name] as unknown as EndpointDefinition;
}

/**
 * Builds the full URL: `{baseUrl}/api/{apiVersion}/{path}` for versioned endpoints,
 * `{baseUrl}/{path}` for the rest (`oauth/token`, `api/v1.3/...`).
 *
 * @param {string} baseUrl - API origin.
 * @param {string} apiVersion - API version.
 * @param {EndpointDefinition} def - The endpoint.
 * @returns {string}
 */
export function buildUrl(
  baseUrl: string,
  apiVersion: string,
  def: EndpointDefinition
): string {
  const base = baseUrl.replace(/\/+$/, '');

  return def.versioned
    ? `${base}/api/${apiVersion}/${def.path}`
    : `${base}/${def.path}`;
}

/**
 * Fills the fields the client can supply itself: client credentials, grant type and refresh token
 * for the OAuth calls, client credentials for forgot password. Values in the body win.
 *
 * @param {EndpointName} name - SDK method name.
 * @param {Object} body - Request body.
 * @param {Object} state - Client credentials and tokens.
 * @returns {Object} The body to send.
 */
/** Meeting options sent only when set: a `null` or missing value is left out, so the API keeps its default. */
export const MEETING_TOGGLES = [
  'presentation_mode',
  'share_audio',
  'share_video',
] as const;

export function prepareBody(
  name: EndpointName,
  body: Record<string, unknown> | undefined,
  state: { clientId?: string; clientSecret?: string; refreshToken?: string }
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...(body || {}) };
  const fill = (key: string, value: unknown) => {
    if (
      (out[key] === undefined || out[key] === null || out[key] === '') &&
      value !== undefined
    ) {
      out[key] = value;
    }
  };

  if (
    name === 'login' ||
    name === 'refreshToken' ||
    name === 'forgotPassword'
  ) {
    fill('client_id', state.clientId);
    fill('client_secret', state.clientSecret);
  }
  if (name === 'login') {
    fill('grant_type', 'password');
  }
  if (name === 'refreshToken') {
    fill('grant_type', 'refresh_token');
    fill('refresh_token', state.refreshToken);
  }

  MEETING_TOGGLES.forEach((key) => {
    if (out[key] === undefined || out[key] === null) {
      delete out[key];
    }
  });

  return out;
}

/**
 * Throws a validation error naming every required field that is missing (undefined, null or '').
 *
 * @param {EndpointName} name - SDK method name.
 * @param {Object} body - Request body.
 * @returns {void}
 */
export function validateRequired(
  name: EndpointName,
  body: Record<string, unknown>
): void {
  const missing = endpoint(name).required.filter(
    (field) =>
      body[field] === undefined || body[field] === null || body[field] === ''
  );

  if (missing.length) {
    throw new MeetHourValidationError(name, missing);
  }
}

/**
 * Returns the error to throw for an answer, or undefined when it is a success.
 * HTTP >= 400 and HTTP 200 with `success: false` are failures.
 *
 * @param {number} status - HTTP status.
 * @param {unknown} data - Decoded body.
 * @returns {MeetHourApiError|undefined}
 */
export function errorFor(
  status: number,
  data: unknown
): MeetHourApiError | undefined {
  const obj = (data && typeof data === 'object' ? data : {}) as Record<
    string,
    any
  >;

  if (status < 400 && obj.success !== false) {
    return undefined;
  }

  let message: string =
    typeof obj.message === 'string' && obj.message
      ? obj.message
      : typeof obj.error_description === 'string'
      ? obj.error_description
      : '';

  if (!message) {
    message =
      typeof obj.error === 'string'
        ? obj.error
        : `Request failed with HTTP ${status}`;
  }

  return new MeetHourApiError(message, {
    body: data,
    code: obj.code,
    errors:
      obj.errors && typeof obj.errors === 'object' ? obj.errors : undefined,
    status,
  });
}

/**
 * Picks the methods of one module from a client, bound to it.
 *
 * @param {Object} client - The client.
 * @param {string[]} names - Method names.
 * @returns {Object}
 */
export function bindGroup<T>(client: any, names: readonly string[]): T {
  const group: Record<string, unknown> = {};

  names.forEach((name) => {
    group[name] = client[name].bind(client);
  });

  return Object.freeze(group) as T;
}
