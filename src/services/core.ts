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
 * Meeting toggles (portal PR #1563) that are sent only when set: a null / undefined value is left
 * out, so schedule turns the option on and edit keeps the saved value.
 */
export const MEETING_TOGGLES = [
  'presentation_mode',
  'share_audio',
  'share_video',
] as const;

/**
 * Fills the fields the client can supply itself: client credentials, grant type and refresh token
 * for the OAuth calls, client credentials for forgot password. Values in the body win.
 * Meeting toggles that are null / undefined are left out; a single `contact_id` for
 * addContactsToGroup / removeContactsFromGroup is wrapped in a list.
 *
 * @param {EndpointName} name - SDK method name.
 * @param {Object} body - Request body.
 * @param {Object} state - Client credentials and tokens.
 * @returns {Object} The body to send.
 */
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

  // contact_id is a list of contact IDs here; a single ID is wrapped, as earlier versions sent it.
  if (
    (name === 'addContactsToGroup' || name === 'removeContactsFromGroup') &&
    out.contact_id !== undefined &&
    out.contact_id !== null &&
    !Array.isArray(out.contact_id)
  ) {
    out.contact_id = [out.contact_id];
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

/** Endpoints that answer with an OAuth token: an answer without `access_token` is a failure. */
const TOKEN_ENDPOINTS: readonly string[] = ['login', 'refreshToken'];

/**
 * Returns the error to throw for an answer, or undefined when it is a success.
 * HTTP >= 400 and HTTP 200 with `success: false` are failures, and so is a `login` /
 * `refreshToken` answer without an `access_token` (wrong credentials come back as HTTP 200
 * with `{ "error": "invalid_grant", ... }`). The message is the body's `error_description`,
 * `message` or `error`, in that order; the status is the one received.
 *
 * @param {number} status - HTTP status.
 * @param {unknown} data - Decoded body.
 * @param {string} name - SDK method name, to apply the token-endpoint check.
 * @returns {MeetHourApiError|undefined}
 */
export function errorFor(
  status: number,
  data: unknown,
  name?: string
): MeetHourApiError | undefined {
  const obj = (data && typeof data === 'object' ? data : {}) as Record<
    string,
    any
  >;
  const tokenMissing =
    name !== undefined &&
    TOKEN_ENDPOINTS.includes(name) &&
    (typeof obj.access_token !== 'string' || !obj.access_token);

  if (status < 400 && obj.success !== false && !tokenMissing) {
    return undefined;
  }

  const message =
    [obj.error_description, obj.message, obj.error].find(
      (value) => typeof value === 'string' && value
    ) ||
    (tokenMissing && status < 400
      ? 'No access_token in the response'
      : `Request failed with HTTP ${status}`);

  return new MeetHourApiError(message, {
    body: data,
    code: obj.code ?? (typeof obj.error === 'string' ? obj.error : undefined),
    errors:
      obj.errors && typeof obj.errors === 'object' ? obj.errors : undefined,
    status,
  });
}

/**
 * Whether a value is a file for a multipart field: a Blob / File, bytes (`Uint8Array`, which
 * includes Node's Buffer, or `ArrayBuffer`), `{ data, filename?, contentType? }`, or a React Native
 * `{ uri, name?, type? }` object.
 *
 * @param {unknown} value - The value.
 * @returns {boolean}
 */
export function isUploadFile(value: unknown): boolean {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  if (
    (typeof Blob !== 'undefined' && value instanceof Blob) ||
    value instanceof Uint8Array ||
    value instanceof ArrayBuffer
  ) {
    return true;
  }
  const obj = value as Record<string, unknown>;

  return (
    ('data' in obj && isUploadFile(obj.data)) || typeof obj.uri === 'string'
  );
}

/**
 * Whether a request goes as multipart/form-data: one of the endpoint's file fields holds a file.
 * Without a file the request is sent as JSON, as usual.
 *
 * @param {EndpointDefinition} def - The endpoint.
 * @param {Object} body - Request body.
 * @returns {boolean}
 */
export function needsMultipart(
  def: EndpointDefinition,
  body: Record<string, unknown>
): boolean {
  return Boolean(def.multipart?.some((field) => isUploadFile(body[field])));
}

/**
 * Appends one file to a form.
 *
 * @param {FormData} form - The form.
 * @param {string} key - Field name.
 * @param {unknown} value - A value isUploadFile() accepts.
 * @returns {void}
 */
function appendFile(form: FormData, key: string, value: unknown): void {
  // FormData and Blob are typed differently by the DOM and by React Native (whose append takes
  // two arguments and whose Blob is built from strings and blobs), so they go through these
  // loose types. React Native's Blob cannot be built from bytes: pass { uri, name, type } there.
  type LooseForm = { append: (n: string, v: unknown, f?: string) => void };
  type BlobOptions = ConstructorParameters<typeof Blob>[1];
  const append = (name: string, part: unknown, filename?: string): void =>
    (form as unknown as LooseForm).append(name, part, filename);
  const blobOf = (data: unknown, type?: string): Blob =>
    new Blob(
      [data] as unknown as Blob[],
      (type ? { type } : undefined) as unknown as BlobOptions
    );

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    const name = (value as Blob & { name?: unknown }).name;

    append(key, value, typeof name === 'string' && name ? name : key);

    return;
  }
  if (value instanceof Uint8Array || value instanceof ArrayBuffer) {
    append(key, blobOf(value), key);

    return;
  }
  const obj = value as Record<string, unknown>;

  if ('data' in obj) {
    const type =
      typeof obj.contentType === 'string' ? obj.contentType : undefined;
    const data = obj.data;
    const blob =
      typeof Blob !== 'undefined' && data instanceof Blob && !type
        ? data
        : blobOf(data, type);

    append(
      key,
      blob,
      typeof obj.filename === 'string' && obj.filename ? obj.filename : key
    );

    return;
  }

  // React Native: FormData takes { uri, name, type } as it is.
  append(key, value);
}

/**
 * Builds the multipart/form-data body: files as file parts, everything else as form fields.
 * Nested arrays and objects use bracket notation (`questions[0][label]`), which the API reads as
 * arrays; booleans are sent as 1 / 0 and null as an empty string (read back as null). Empty
 * arrays cannot be expressed in a form and are left out: send them in a JSON call (without a file).
 *
 * @param {Object} body - Request body.
 * @returns {FormData}
 */
export function toFormData(body: Record<string, unknown>): FormData {
  const form = new FormData();
  const add = (key: string, value: unknown): void => {
    if (value === undefined) {
      return;
    }
    if (value === null) {
      form.append(key, '');
    } else if (isUploadFile(value)) {
      appendFile(form, key, value);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => add(`${key}[${index}]`, item));
    } else if (typeof value === 'object') {
      Object.entries(value as Record<string, unknown>).forEach(([k, v]) =>
        add(`${key}[${k}]`, v)
      );
    } else if (typeof value === 'boolean') {
      form.append(key, value ? '1' : '0');
    } else {
      form.append(key, String(value));
    }
  };

  Object.entries(body).forEach(([key, value]) => add(key, value));

  return form;
}

/**
 * Decodes a text body when it is JSON (an error answer from a text endpoint), else returns it.
 *
 * @param {unknown} data - The body.
 * @returns {unknown}
 */
export function parseMaybeJson(data: unknown): unknown {
  if (typeof data !== 'string' || !data.trim()) {
    return data;
  }
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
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
