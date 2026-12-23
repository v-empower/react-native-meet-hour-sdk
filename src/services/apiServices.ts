import axios from 'axios';

import type AddContactType from '../types/AddContactType';
import type ContactsType from '../types/ContactsType';
import type EditContactType from '../types/EditContactType';
import type EditMeetingType from '../types/EditMeetingType';
import type GenerateJwtType from '../types/GenerateJwtType';
import type LoginType from '../types/LoginType';
import type RecordingsList from '../types/RecordingsList';
import type RefreshTokenType from '../types/RefreshTokenType';
import type ScheduleMeetingType from '../types/ScheduleMeetingType';
import type {
  AddContactRequest,
  AddContactToGroupRequest,
  AddContactsToGroupRequest,
  AddGroupRequest,
  AddHostRequest,
  AddParticipantRequest,
  AddParticipantsRequest,
  ArchiveMeetingRequest,
  ArchivedMeetingsRequest,
  AssignContactsRequest,
  CancelMeetingRequest,
  CancelScheduledChangeRequest,
  CancelSubscriptionRequest,
  ChangeMeetingSubscriptionRequest,
  ChangePasswordRequest,
  CompletedMeetingsRequest,
  ConvertToFreeAccountRequest,
  CopyContactsRequest,
  CreateRegistrantRequest,
  DefaultSubscriptionMeetingInvitationRequest,
  DeleteAccountRequest,
  DeleteContactRequest,
  DeleteGroupRequest,
  DeleteHostRequest,
  DeleteMeetingRequest,
  DeleteOccurrenceRequest,
  DeleteRecordingRequest,
  DeleteRegistrantsRequest,
  DeleteWebinarRequest,
  EditContactRequest,
  EditGroupRequest,
  EditHostRequest,
  EditMeetingRequest,
  EditPersonalMeetingRequest,
  EditProfileRequest,
  ExportRegistrantsRequest,
  ForgotPasswordRequest,
  GenerateJwtRequest,
  GetAvailableFeaturesRequest,
  GetCountriesRequest,
  GetCurrentSubscriptionFeaturesRequest,
  GetDashboardRequest,
  GetHostPermissionsRequest,
  GetLanguagesRequest,
  GetParallelMeetingsRequest,
  GetRecordingRequest,
  GetTimezonesRequest,
  GetTranscriptionQuotaRequest,
  GetUserDetailsFromTokenRequest,
  GetUserDetailsRequest,
  ImportGroupContactsRequest,
  ImportRegistrantsRequest,
  ListAnalyticsRequest,
  ListContactsRequest,
  ListGroupContactsRequest,
  ListGroupsRequest,
  ListHostPermissionsRequest,
  ListHostsRequest,
  ListParticipantsRequest,
  ListRecordingsRequest,
  ListRegistrantsRequest,
  ListTranscriptionsRequest,
  ListUserSubscriptionsRequest,
  ListWebinarPaymentsRequest,
  ListWebinarsRequest,
  LoginRequest,
  LogoutCloudProvidersRequest,
  MarkNotificationsReadRequest,
  MeetHourResponse,
  MeetingAnalyticsRequest,
  MeetingAnalyticsV13Request,
  MeetingFeedbackRequest,
  MissedMeetingsRequest,
  MoveContactsRequest,
  MySubscriptionRequest,
  NotificationCentreRequest,
  OneDriveAuthRequest,
  PauseSubscriptionRequest,
  PersonalRoomRequest,
  RefreshTokenRequest,
  RefundPreviewRequest,
  RegisterDeviceRequest,
  RemoveAttendeeRequest,
  RemoveContactsFromGroupRequest,
  RemoveParticipantRequest,
  ResendRegistrantEmailRequest,
  ResumeSubscriptionRequest,
  SaveDefaultLiveStreamSettingsRequest,
  SaveDefaultStorageRequest,
  SaveDropboxTokenRequest,
  SaveHostPermissionsRequest,
  SaveLanguagePreferenceRequest,
  SaveLiveStreamSettingsRequest,
  SaveNotificationSettingsRequest,
  SaveOneDriveTokenRequest,
  SaveVoiceClonePreferenceRequest,
  ScheduleMeetingRequest,
  ScheduleWebinarRequest,
  SearchContactsRequest,
  SetThemeModeRequest,
  SwitchSubscriptionRequest,
  UpcomingMeetingsRequest,
  UpdateLicenceQuantityRequest,
  UpdateOccurrenceRequest,
  UpdateParticipantRequest,
  UpdateRegistrationRequest,
  UpdateSubscriptionRequest,
  UploadRegistrationMediaRequest,
  UsageAnalyticsRequest,
  ViewMeetingRequest,
  ViewRegistrantRequest,
  ViewRegistrationRequest,
  ViewTranscriptionRequest,
  ViewWebinarRequest,
  WebinarTokenRequest,
} from '../types/requests';

import {
  DEFAULT_API_VERSION,
  DEFAULT_BASE_URL,
  DEFAULT_TIMEOUT_MS,
  type MeetHourClientOptions,
  bindGroup,
  buildUrl,
  endpoint,
  errorFor,
  needsMultipart,
  parseMaybeJson,
  prepareBody,
  toFormData,
  validateRequired,
} from './core';
import { type EndpointName, MODULE_METHODS } from './endpoints';
import { MeetHourApiError, MeetHourNetworkError } from './errors';

export const SDK_VERSION = '3.1.0';

/** One HTTP request, as handed to a {@link MeetHourTransport}. */
export interface MeetHourHttpRequest {
  /** A JSON object, or FormData when a file field holds a file (no Content-Type header is set then). */
  body?: Record<string, unknown> | FormData;
  headers: Record<string, string>;
  method: 'GET' | 'POST';
  query?: Record<string, unknown>;
  /** 'text': return the raw body as a string (CSV endpoints). Default 'json'. */
  responseType?: 'json' | 'text';
  timeout: number;
  url: string;
}

/** One HTTP answer. `data` is the decoded JSON body (or the raw text when it is not JSON). */
export interface MeetHourHttpResponse {
  data: unknown;
  status: number;
}

/**
 * Sends a request and resolves with any HTTP answer (including 4xx/5xx).
 * Rejects only when there was no answer (network failure, timeout).
 * Inject one in tests, or to use `fetch` or your own HTTP stack.
 */
export type MeetHourTransport = (
  request: MeetHourHttpRequest
) => Promise<MeetHourHttpResponse>;

/** Options for {@link MeetHourClient}. */
export interface MeetHourClientConfig extends MeetHourClientOptions {
  /** Custom HTTP transport. Default: axios. */
  transport?: MeetHourTransport;
}

/**
 * The default transport (axios): every HTTP status resolves, only network failures reject.
 *
 * @param {MeetHourHttpRequest} request - The request.
 * @returns {Promise<MeetHourHttpResponse>}
 */
export const axiosTransport: MeetHourTransport = async (request) => {
  const isForm =
    typeof FormData !== 'undefined' && request.body instanceof FormData;
  const text = request.responseType === 'text';
  const response = await axios.request({
    data:
      request.body === undefined || isForm
        ? request.body
        : JSON.stringify(request.body),
    headers: request.headers,
    method: request.method,
    params: request.query,
    responseType: text ? 'text' : 'json',
    timeout: request.timeout,
    // Keep text bodies as they are (axios would otherwise try to parse them as JSON).
    transformResponse: text ? [(data: unknown) => data] : undefined,
    url: request.url,
    validateStatus: () => true,
  });

  return {
    data: response.data,
    status: response.status,
  };
};

// React Native has no DOM, so this is false there and User-Agent is sent.
const isBrowser = (): boolean => {
  const g = globalThis as { window?: unknown; document?: unknown };
  return typeof g.window !== 'undefined' && typeof g.document !== 'undefined';
};

export type AuthApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.auth)[number]
>;
export type MeetingsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.meetings)[number]
>;
export type AccountApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.account)[number]
>;
export type UtilityApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.utility)[number]
>;
export type ContactsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.contacts)[number]
>;
export type HostsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.hosts)[number]
>;
export type SubscriptionsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.subscriptions)[number]
>;
export type NotificationsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.notifications)[number]
>;
export type RecordingsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.recordings)[number]
>;
export type StorageApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.storage)[number]
>;
export type AnalyticsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.analytics)[number]
>;
export type WebinarsApi = Pick<
  MeetHourClient,
  (typeof MODULE_METHODS.webinars)[number]
>;

/**
 * MeetHour REST API client (v1.2). All state (base URL, token, credentials) lives on the instance.
 *
 * Every endpoint is reachable both grouped (`client.meetings.scheduleMeeting(...)`) and flat
 * (`client.scheduleMeeting(...)`). Methods resolve with the decoded JSON body and reject with
 * {@link MeetHourApiError} (HTTP >= 400 or `success: false`), {@link MeetHourValidationError}
 * (required field missing, nothing sent) or {@link MeetHourNetworkError} (no answer).
 *
 * `login`, `refreshToken` and anything that needs `clientSecret` belong on your backend:
 * never ship the client secret to a browser.
 */
export class MeetHourClient {
  readonly auth: AuthApi;
  readonly meetings: MeetingsApi;
  readonly account: AccountApi;
  readonly utility: UtilityApi;
  readonly contacts: ContactsApi;
  readonly hosts: HostsApi;
  readonly subscriptions: SubscriptionsApi;
  readonly notifications: NotificationsApi;
  readonly recordings: RecordingsApi;
  readonly storage: StorageApi;
  readonly analytics: AnalyticsApi;
  readonly webinars: WebinarsApi;

  /** API version for versioned endpoints. */
  readonly apiVersion: string;

  /** API origin. */
  readonly baseUrl: string;

  /** Request timeout in milliseconds. */
  readonly timeout: number;

  private accessTokenValue?: string;

  private readonly clientId?: string;

  private readonly clientSecret?: string;

  private refreshTokenValue?: string;

  private readonly transport: MeetHourTransport;

  /**
   * @param {MeetHourClientConfig} config - Client options.
   */
  constructor(config: MeetHourClientConfig = {}) {
    this.baseUrl = config.baseUrl || DEFAULT_BASE_URL;
    this.apiVersion = config.apiVersion || DEFAULT_API_VERSION;
    this.timeout = config.timeout || DEFAULT_TIMEOUT_MS;
    this.accessTokenValue = config.accessToken;
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.refreshTokenValue = config.refreshToken;
    this.transport = config.transport || axiosTransport;
    this.auth = bindGroup<AuthApi>(this, MODULE_METHODS.auth);
    this.meetings = bindGroup<MeetingsApi>(this, MODULE_METHODS.meetings);
    this.account = bindGroup<AccountApi>(this, MODULE_METHODS.account);
    this.utility = bindGroup<UtilityApi>(this, MODULE_METHODS.utility);
    this.contacts = bindGroup<ContactsApi>(this, MODULE_METHODS.contacts);
    this.hosts = bindGroup<HostsApi>(this, MODULE_METHODS.hosts);
    this.subscriptions = bindGroup<SubscriptionsApi>(
      this,
      MODULE_METHODS.subscriptions
    );
    this.notifications = bindGroup<NotificationsApi>(
      this,
      MODULE_METHODS.notifications
    );
    this.recordings = bindGroup<RecordingsApi>(this, MODULE_METHODS.recordings);
    this.storage = bindGroup<StorageApi>(this, MODULE_METHODS.storage);
    this.analytics = bindGroup<AnalyticsApi>(this, MODULE_METHODS.analytics);
    this.webinars = bindGroup<WebinarsApi>(this, MODULE_METHODS.webinars);
  }

  /** The current access token. */
  get accessToken(): string | undefined {
    return this.accessTokenValue;
  }

  /** The current refresh token. */
  get currentRefreshToken(): string | undefined {
    return this.refreshTokenValue;
  }

  /**
   * Replaces the access token (and optionally the refresh token).
   *
   * @param {string} accessToken - The access token.
   * @param {string} refreshToken - The refresh token.
   * @returns {this}
   */
  setAccessToken(accessToken: string | undefined, refreshToken?: string): this {
    this.accessTokenValue = accessToken;
    if (refreshToken !== undefined) {
      this.refreshTokenValue = refreshToken;
    }

    return this;
  }

  /**
   * Calls any endpoint by its SDK name. Every typed method goes through here.
   *
   * @param {EndpointName} name - SDK method name from spec/endpoints.json.
   * @param {Object} body - Request body.
   * @returns {Promise<T>}
   */
  async call<T = MeetHourResponse>(
    name: EndpointName,
    body?: object
  ): Promise<T> {
    const def = endpoint(name);
    const payload = prepareBody(name, body as Record<string, unknown>, {
      clientId: this.clientId,
      clientSecret: this.clientSecret,
      refreshToken: this.refreshTokenValue,
    });

    validateRequired(name, payload);

    let response = await this.send(name, payload);

    if (response.status === 401 && def.auth && this.canRefresh()) {
      await this.refreshToken();
      response = await this.send(name, payload);
    }

    // Text endpoints (CSV) answer errors as JSON: decode those for the error.
    const errorData =
      def.response === 'text' ? parseMaybeJson(response.data) : response.data;
    const error =
      def.response === 'text' && response.status < 400
        ? undefined
        : errorFor(response.status, errorData, name);

    if (error) {
      throw error;
    }

    if (name === 'login' || name === 'refreshToken') {
      this.storeTokens(response.data);
    }

    return response.data as T;
  }

  /**
   * Sends one request.
   *
   * @param {EndpointName} name - SDK method name.
   * @param {Object} payload - Request body.
   * @returns {Promise<MeetHourHttpResponse>}
   */
  private async send(
    name: EndpointName,
    payload: Record<string, unknown>
  ): Promise<MeetHourHttpResponse> {
    const def = endpoint(name);
    const multipart = def.http === 'POST' && needsMultipart(def, payload);
    const text = def.response === 'text';
    const headers: Record<string, string> = {
      Accept: text ? 'text/csv, application/json' : 'application/json',
    };

    // Multipart bodies get their Content-Type (with the boundary) from the HTTP stack.
    if (!multipart) {
      headers['Content-Type'] = 'application/json';
    }

    if (def.auth && this.accessTokenValue) {
      headers.Authorization = `Bearer ${this.accessTokenValue}`;
    }

    // Browsers refuse to let scripts set User-Agent, so it is only sent from Node.
    if (!isBrowser()) {
      headers['User-Agent'] = `meethour-react-native-sdk/${SDK_VERSION}`;
    }

    const request: MeetHourHttpRequest = {
      headers,
      method: def.http,
      responseType: text ? 'text' : 'json',
      timeout: this.timeout,
      url: buildUrl(this.baseUrl, this.apiVersion, def),
    };

    if (def.http === 'GET') {
      request.query = Object.keys(payload).length ? payload : undefined;
    } else {
      request.body = multipart ? toFormData(payload) : payload;
    }

    try {
      const response = await this.transport(request);
      let data = response.data;

      if (!text && typeof data === 'string' && data.trim()) {
        try {
          data = JSON.parse(data);
        } catch {
          // not JSON: keep the text
        }
      }

      return {
        data,
        status: response.status,
      };
    } catch (cause) {
      if (cause instanceof MeetHourApiError) {
        throw cause;
      }
      throw new MeetHourNetworkError(
        `${name}: request to ${request.url} failed`,
        cause
      );
    }
  }

  /**
   * Whether a 401 can be recovered by one refresh.
   *
   * @returns {boolean}
   */
  private canRefresh(): boolean {
    return Boolean(
      this.refreshTokenValue && this.clientId && this.clientSecret
    );
  }

  /**
   * Stores the tokens of an `oauth/token` answer.
   *
   * @param {unknown} data - The answer.
   * @returns {void}
   */
  private storeTokens(data: unknown): void {
    const obj = (data && typeof data === 'object' ? data : {}) as Record<
      string,
      unknown
    >;

    if (typeof obj.access_token === 'string') {
      this.accessTokenValue = obj.access_token;
    }
    if (typeof obj.refresh_token === 'string') {
      this.refreshTokenValue = obj.refresh_token;
    }
  }

  // ----- Deprecated names kept from 2.0.x -----

  /**
   * @deprecated Use `refreshToken()`.
   * @param {RefreshTokenRequest} body - Request body.
   * @returns {Promise<T>}
   */
  getRefreshToken<T = MeetHourResponse>(
    body: RefreshTokenRequest = {}
  ): Promise<T> {
    return this.refreshToken<T>(body);
  }

  /**
   * @deprecated Use `getUserDetails()`.
   * @returns {Promise<T>}
   */
  userDetails<T = MeetHourResponse>(): Promise<T> {
    return this.getUserDetails<T>({});
  }

  /**
   * @deprecated Use `getTimezones()`.
   * @returns {Promise<T>}
   */
  timezone<T = MeetHourResponse>(): Promise<T> {
    return this.getTimezones<T>({});
  }

  /**
   * @deprecated Use `listContacts()`.
   * @param {ListContactsRequest} body - Request body.
   * @returns {Promise<T>}
   */
  contactsList<T = MeetHourResponse>(
    body: ListContactsRequest = {}
  ): Promise<T> {
    return this.listContacts<T>(body);
  }

  /**
   * @deprecated Use `listRecordings()`.
   * @param {ListRecordingsRequest} body - Request body.
   * @returns {Promise<T>}
   */
  recordingsList<T = MeetHourResponse>(
    body: ListRecordingsRequest = {}
  ): Promise<T> {
    return this.listRecordings<T>(body);
  }

  // ----- Endpoints (generated from spec/endpoints.json) -----

  /** POST oauth/token · required: username, password */
  login<T = MeetHourResponse>(body: LoginRequest): Promise<T> {
    return this.call<T>('login', body);
  }

  /** POST oauth/token */
  refreshToken<T = MeetHourResponse>(
    body: RefreshTokenRequest = {}
  ): Promise<T> {
    return this.call<T>('refreshToken', body);
  }

  /** POST getjwt · required: meeting_id */
  generateJwt<T = MeetHourResponse>(body: GenerateJwtRequest): Promise<T> {
    return this.call<T>('generateJwt', body);
  }

  /** POST forgotpassword · required: email */
  forgotPassword<T = MeetHourResponse>(
    body: ForgotPasswordRequest
  ): Promise<T> {
    return this.call<T>('forgotPassword', body);
  }

  /** GET userdetails */
  getUserDetailsFromToken<T = MeetHourResponse>(
    body: GetUserDetailsFromTokenRequest = {}
  ): Promise<T> {
    return this.call<T>('getUserDetailsFromToken', body);
  }

  /** POST getCountrylist */
  getCountries<T = MeetHourResponse>(
    body: GetCountriesRequest = {}
  ): Promise<T> {
    return this.call<T>('getCountries', body);
  }

  /** POST getTimezone */
  getTimezones<T = MeetHourResponse>(
    body: GetTimezonesRequest = {}
  ): Promise<T> {
    return this.call<T>('getTimezones', body);
  }

  /** POST customer/dashboard */
  getDashboard<T = MeetHourResponse>(
    body: GetDashboardRequest = {}
  ): Promise<T> {
    return this.call<T>('getDashboard', body);
  }

  /** POST customer/changepassword · required: connewpwd, cpwd, newpwd */
  changePassword<T = MeetHourResponse>(
    body: ChangePasswordRequest
  ): Promise<T> {
    return this.call<T>('changePassword', body);
  }

  /** POST customer/editprofile · required: email, mobile, name */
  editProfile<T = MeetHourResponse>(body: EditProfileRequest): Promise<T> {
    return this.call<T>('editProfile', body);
  }

  /** POST customer/addcontact · required: email, firstname */
  addContact<T = MeetHourResponse>(body: AddContactRequest): Promise<T> {
    return this.call<T>('addContact', body);
  }

  /** POST customer/editcontact · required: contact_id, email, firstname */
  editContact<T = MeetHourResponse>(body: EditContactRequest): Promise<T> {
    return this.call<T>('editContact', body);
  }

  /** POST customer/deletecontact · required: contact_id */
  deleteContact<T = MeetHourResponse>(body: DeleteContactRequest): Promise<T> {
    return this.call<T>('deleteContact', body);
  }

  /** POST customer/addgroup · required: name */
  addGroup<T = MeetHourResponse>(body: AddGroupRequest): Promise<T> {
    return this.call<T>('addGroup', body);
  }

  /** POST customer/editgroup · required: group_id, name */
  editGroup<T = MeetHourResponse>(body: EditGroupRequest): Promise<T> {
    return this.call<T>('editGroup', body);
  }

  /** POST customer/deletegroup · required: group_id */
  deleteGroup<T = MeetHourResponse>(body: DeleteGroupRequest): Promise<T> {
    return this.call<T>('deleteGroup', body);
  }

  /** POST customer/groups */
  listGroups<T = MeetHourResponse>(body: ListGroupsRequest = {}): Promise<T> {
    return this.call<T>('listGroups', body);
  }

  /** POST customer/contacts */
  listContacts<T = MeetHourResponse>(
    body: ListContactsRequest = {}
  ): Promise<T> {
    return this.call<T>('listContacts', body);
  }

  /** POST customer/addcontacttogroup · required: contact_id, group_id */
  addContactToGroup<T = MeetHourResponse>(
    body: AddContactToGroupRequest
  ): Promise<T> {
    return this.call<T>('addContactToGroup', body);
  }

  /** POST customer/groupcontacts · required: group_id */
  listGroupContacts<T = MeetHourResponse>(
    body: ListGroupContactsRequest
  ): Promise<T> {
    return this.call<T>('listGroupContacts', body);
  }

  /** POST customer/addhost · required: subscription_id, usercontact_id */
  addHost<T = MeetHourResponse>(body: AddHostRequest): Promise<T> {
    return this.call<T>('addHost', body);
  }

  /** POST customer/edithost · required: host_id, usercontact_id */
  editHost<T = MeetHourResponse>(body: EditHostRequest): Promise<T> {
    return this.call<T>('editHost', body);
  }

  /** POST customer/deletehost · required: host_id */
  deleteHost<T = MeetHourResponse>(body: DeleteHostRequest): Promise<T> {
    return this.call<T>('deleteHost', body);
  }

  /** POST customer/hosts */
  listHosts<T = MeetHourResponse>(body: ListHostsRequest = {}): Promise<T> {
    return this.call<T>('listHosts', body);
  }

  /** POST customer/hostpermissions */
  listHostPermissions<T = MeetHourResponse>(
    body: ListHostPermissionsRequest = {}
  ): Promise<T> {
    return this.call<T>('listHostPermissions', body);
  }

  /** POST customer/savehostpermissions · required: host_id */
  saveHostPermissions<T = MeetHourResponse>(
    body: SaveHostPermissionsRequest
  ): Promise<T> {
    return this.call<T>('saveHostPermissions', body);
  }

  /** POST customer/gethostpermissions · required: host_id */
  getHostPermissions<T = MeetHourResponse>(
    body: GetHostPermissionsRequest
  ): Promise<T> {
    return this.call<T>('getHostPermissions', body);
  }

  /** POST customer/user_details */
  getUserDetails<T = MeetHourResponse>(
    body: GetUserDetailsRequest = {}
  ): Promise<T> {
    return this.call<T>('getUserDetails', body);
  }

  /** POST customer/theme_mode · required: theme_mode */
  setThemeMode<T = MeetHourResponse>(body: SetThemeModeRequest): Promise<T> {
    return this.call<T>('setThemeMode', body);
  }

  /** POST customer/parallelmeeting */
  getParallelMeetings<T = MeetHourResponse>(
    body: GetParallelMeetingsRequest = {}
  ): Promise<T> {
    return this.call<T>('getParallelMeetings', body);
  }

  /** POST meeting/upcomingmeetings */
  upcomingMeetings<T = MeetHourResponse>(
    body: UpcomingMeetingsRequest = {}
  ): Promise<T> {
    return this.call<T>('upcomingMeetings', body);
  }

  /** POST meeting/completedmeetings */
  completedMeetings<T = MeetHourResponse>(
    body: CompletedMeetingsRequest = {}
  ): Promise<T> {
    return this.call<T>('completedMeetings', body);
  }

  /** POST meeting/missedmeetings */
  missedMeetings<T = MeetHourResponse>(
    body: MissedMeetingsRequest = {}
  ): Promise<T> {
    return this.call<T>('missedMeetings', body);
  }

  /** POST meeting/personalroom */
  personalRoom<T = MeetHourResponse>(
    body: PersonalRoomRequest = {}
  ): Promise<T> {
    return this.call<T>('personalRoom', body);
  }

  /** POST meeting/deletemeeting · required: meeting_id */
  deleteMeeting<T = MeetHourResponse>(body: DeleteMeetingRequest): Promise<T> {
    return this.call<T>('deleteMeeting', body);
  }

  /** POST meeting/getContactSearch · required: search_string */
  searchContacts<T = MeetHourResponse>(
    body: SearchContactsRequest
  ): Promise<T> {
    return this.call<T>('searchContacts', body);
  }

  /** POST meeting/removeAttendeeMeeting · required: id */
  removeAttendee<T = MeetHourResponse>(
    body: RemoveAttendeeRequest
  ): Promise<T> {
    return this.call<T>('removeAttendee', body);
  }

  /** POST meeting/schedulemeeting · required: duration_hr, duration_min, meeting_date, meeting_meridiem, meeting_name, meeting_time, passcode, timezone */
  scheduleMeeting<T = MeetHourResponse>(
    body: ScheduleMeetingRequest
  ): Promise<T> {
    return this.call<T>('scheduleMeeting', body);
  }

  /** POST meeting/editmeeting · required: duration_hr, duration_min, meeting_date, meeting_id, meeting_meridiem, meeting_time, timezone */
  editMeeting<T = MeetHourResponse>(body: EditMeetingRequest): Promise<T> {
    return this.call<T>('editMeeting', body);
  }

  /** POST meeting/viewmeeting · required: meeting_id */
  viewMeeting<T = MeetHourResponse>(body: ViewMeetingRequest): Promise<T> {
    return this.call<T>('viewMeeting', body);
  }

  /** POST subscription/mysubscription */
  mySubscription<T = MeetHourResponse>(
    body: MySubscriptionRequest = {}
  ): Promise<T> {
    return this.call<T>('mySubscription', body);
  }

  /** POST subscription/cancelSubscription */
  cancelSubscription<T = MeetHourResponse>(
    body: CancelSubscriptionRequest = {}
  ): Promise<T> {
    return this.call<T>('cancelSubscription', body);
  }

  /** POST subscription/resumeSubscription */
  resumeSubscription<T = MeetHourResponse>(
    body: ResumeSubscriptionRequest = {}
  ): Promise<T> {
    return this.call<T>('resumeSubscription', body);
  }

  /** POST subscription/refundPreview */
  refundPreview<T = MeetHourResponse>(
    body: RefundPreviewRequest = {}
  ): Promise<T> {
    return this.call<T>('refundPreview', body);
  }

  /** POST subscription/pauseSubscription · required: months */
  pauseSubscription<T = MeetHourResponse>(
    body: PauseSubscriptionRequest
  ): Promise<T> {
    return this.call<T>('pauseSubscription', body);
  }

  /** POST subscription/cancelScheduledChange */
  cancelScheduledChange<T = MeetHourResponse>(
    body: CancelScheduledChangeRequest = {}
  ): Promise<T> {
    return this.call<T>('cancelScheduledChange', body);
  }

  /** POST subscription/updateLicenceQty */
  updateLicenceQuantity<T = MeetHourResponse>(
    body: UpdateLicenceQuantityRequest = {}
  ): Promise<T> {
    return this.call<T>('updateLicenceQuantity', body);
  }

  /** POST subscription/updateSubscription */
  updateSubscription<T = MeetHourResponse>(
    body: UpdateSubscriptionRequest = {}
  ): Promise<T> {
    return this.call<T>('updateSubscription', body);
  }

  /** POST customer/currentSubscriptionFeatures */
  getCurrentSubscriptionFeatures<T = MeetHourResponse>(
    body: GetCurrentSubscriptionFeaturesRequest = {}
  ): Promise<T> {
    return this.call<T>('getCurrentSubscriptionFeatures', body);
  }

  /** POST customer/notifications · required: email_notification, participant_notify_email, push_notification, sms_notification */
  saveNotificationSettings<T = MeetHourResponse>(
    body: SaveNotificationSettingsRequest
  ): Promise<T> {
    return this.call<T>('saveNotificationSettings', body);
  }

  /** POST customer/savelivestreamsettings */
  saveLiveStreamSettings<T = MeetHourResponse>(
    body: SaveLiveStreamSettingsRequest = {}
  ): Promise<T> {
    return this.call<T>('saveLiveStreamSettings', body);
  }

  /** POST customer/default_livestream_settings */
  saveDefaultLiveStreamSettings<T = MeetHourResponse>(
    body: SaveDefaultLiveStreamSettingsRequest = {}
  ): Promise<T> {
    return this.call<T>('saveDefaultLiveStreamSettings', body);
  }

  /** POST customer/savedropboxtoken · required: dropbox_token, expires, meeting_id, refresh_token */
  saveDropboxToken<T = MeetHourResponse>(
    body: SaveDropboxTokenRequest
  ): Promise<T> {
    return this.call<T>('saveDropboxToken', body);
  }

  /** POST customer/saveonedrivetoken · required: expires_in, meeting_id, onedrive_token, refresh_token */
  saveOneDriveToken<T = MeetHourResponse>(
    body: SaveOneDriveTokenRequest
  ): Promise<T> {
    return this.call<T>('saveOneDriveToken', body);
  }

  /** POST meeting/archivemeeting · required: id */
  archiveMeeting<T = MeetHourResponse>(
    body: ArchiveMeetingRequest
  ): Promise<T> {
    return this.call<T>('archiveMeeting', body);
  }

  /** POST meeting/archivmeetinglist */
  archivedMeetings<T = MeetHourResponse>(
    body: ArchivedMeetingsRequest = {}
  ): Promise<T> {
    return this.call<T>('archivedMeetings', body);
  }

  /** POST meeting/editpersonal_meeting · required: id, meeting_description, meeting_id, meeting_name, meeting_password */
  editPersonalMeeting<T = MeetHourResponse>(
    body: EditPersonalMeetingRequest
  ): Promise<T> {
    return this.call<T>('editPersonalMeeting', body);
  }

  /** POST meeting/cancelmeeting · required: meeting_id */
  cancelMeeting<T = MeetHourResponse>(body: CancelMeetingRequest): Promise<T> {
    return this.call<T>('cancelMeeting', body);
  }

  /** POST meeting/update-occurrence · required: meeting_date, meeting_id, meeting_meridiem, meeting_time, occurrence_id, timezone */
  updateOccurrence<T = MeetHourResponse>(
    body: UpdateOccurrenceRequest
  ): Promise<T> {
    return this.call<T>('updateOccurrence', body);
  }

  /** POST meeting/delete-meeting-occurrence */
  deleteOccurrence<T = MeetHourResponse>(
    body: DeleteOccurrenceRequest = {}
  ): Promise<T> {
    return this.call<T>('deleteOccurrence', body);
  }

  /** POST customer/videorecordinglist */
  listRecordings<T = MeetHourResponse>(
    body: ListRecordingsRequest = {}
  ): Promise<T> {
    return this.call<T>('listRecordings', body);
  }

  /** POST customer/deleterecording · required: recording_id */
  deleteRecording<T = MeetHourResponse>(
    body: DeleteRecordingRequest
  ): Promise<T> {
    return this.call<T>('deleteRecording', body);
  }

  /** POST customer/convert_to_free_account */
  convertToFreeAccount<T = MeetHourResponse>(
    body: ConvertToFreeAccountRequest = {}
  ): Promise<T> {
    return this.call<T>('convertToFreeAccount', body);
  }

  /** POST customer/save_default_storage · required: default_recording_storage */
  saveDefaultStorage<T = MeetHourResponse>(
    body: SaveDefaultStorageRequest
  ): Promise<T> {
    return this.call<T>('saveDefaultStorage', body);
  }

  /** POST customer/addmultiplecontactstogroup · required: contact_id, group_id */
  addContactsToGroup<T = MeetHourResponse>(
    body: AddContactsToGroupRequest
  ): Promise<T> {
    return this.call<T>('addContactsToGroup', body);
  }

  /** POST customer/removemultiplecontactsfromgroup · required: contact_id, group_id */
  removeContactsFromGroup<T = MeetHourResponse>(
    body: RemoveContactsFromGroupRequest
  ): Promise<T> {
    return this.call<T>('removeContactsFromGroup', body);
  }

  /** POST customer/importgroupcontacts · required: group_id */
  importGroupContacts<T = MeetHourResponse>(
    body: ImportGroupContactsRequest
  ): Promise<T> {
    return this.call<T>('importGroupContacts', body);
  }

  /** POST customer/available_features */
  getAvailableFeatures<T = MeetHourResponse>(
    body: GetAvailableFeaturesRequest = {}
  ): Promise<T> {
    return this.call<T>('getAvailableFeatures', body);
  }

  /** POST customer/delete_account · required: email */
  deleteAccount<T = MeetHourResponse>(body: DeleteAccountRequest): Promise<T> {
    return this.call<T>('deleteAccount', body);
  }

  /** POST customer/getsinglerecording · required: recording_id */
  getRecording<T = MeetHourResponse>(body: GetRecordingRequest): Promise<T> {
    return this.call<T>('getRecording', body);
  }

  /** POST customer/analytics */
  listAnalytics<T = MeetHourResponse>(
    body: ListAnalyticsRequest = {}
  ): Promise<T> {
    return this.call<T>('listAnalytics', body);
  }

  /** POST customer/notification_centre */
  notificationCentre<T = MeetHourResponse>(
    body: NotificationCentreRequest = {}
  ): Promise<T> {
    return this.call<T>('notificationCentre', body);
  }

  /** POST customer/notification_centre/read · required: ids */
  markNotificationsRead<T = MeetHourResponse>(
    body: MarkNotificationsReadRequest
  ): Promise<T> {
    return this.call<T>('markNotificationsRead', body);
  }

  /** POST customer/notification_centre/device · required: token */
  registerDevice<T = MeetHourResponse>(
    body: RegisterDeviceRequest
  ): Promise<T> {
    return this.call<T>('registerDevice', body);
  }

  /** POST customer/usage_analytics */
  usageAnalytics<T = MeetHourResponse>(
    body: UsageAnalyticsRequest = {}
  ): Promise<T> {
    return this.call<T>('usageAnalytics', body);
  }

  /** POST customer/meeting_analytics · required: meeting_id */
  meetingAnalytics<T = MeetHourResponse>(
    body: MeetingAnalyticsRequest
  ): Promise<T> {
    return this.call<T>('meetingAnalytics', body);
  }

  /** POST customer/meeting_feedback */
  meetingFeedback<T = MeetHourResponse>(
    body: MeetingFeedbackRequest = {}
  ): Promise<T> {
    return this.call<T>('meetingFeedback', body);
  }

  /** POST customer/transcriptionslist */
  listTranscriptions<T = MeetHourResponse>(
    body: ListTranscriptionsRequest = {}
  ): Promise<T> {
    return this.call<T>('listTranscriptions', body);
  }

  /** POST customer/viewtranscription · required: transcription_id */
  viewTranscription<T = MeetHourResponse>(
    body: ViewTranscriptionRequest
  ): Promise<T> {
    return this.call<T>('viewTranscription', body);
  }

  /** POST customer/transcriptionquota */
  getTranscriptionQuota<T = MeetHourResponse>(
    body: GetTranscriptionQuotaRequest = {}
  ): Promise<T> {
    return this.call<T>('getTranscriptionQuota', body);
  }

  /** POST customer/save_language_preference · required: language */
  saveLanguagePreference<T = MeetHourResponse>(
    body: SaveLanguagePreferenceRequest
  ): Promise<T> {
    return this.call<T>('saveLanguagePreference', body);
  }

  /** POST customer/getLanguages */
  getLanguages<T = MeetHourResponse>(
    body: GetLanguagesRequest = {}
  ): Promise<T> {
    return this.call<T>('getLanguages', body);
  }

  /** POST customer/list_user_subcriptions */
  listUserSubscriptions<T = MeetHourResponse>(
    body: ListUserSubscriptionsRequest = {}
  ): Promise<T> {
    return this.call<T>('listUserSubscriptions', body);
  }

  /** POST customer/switch-subscription · required: subscription_id */
  switchSubscription<T = MeetHourResponse>(
    body: SwitchSubscriptionRequest
  ): Promise<T> {
    return this.call<T>('switchSubscription', body);
  }

  /** POST meeting/changeSubscription · required: meeting_id, subscription_id */
  changeMeetingSubscription<T = MeetHourResponse>(
    body: ChangeMeetingSubscriptionRequest
  ): Promise<T> {
    return this.call<T>('changeMeetingSubscription', body);
  }

  /** POST customer/default-subscription-meeting-invitation · required: subscription_id */
  defaultSubscriptionMeetingInvitation<T = MeetHourResponse>(
    body: DefaultSubscriptionMeetingInvitationRequest
  ): Promise<T> {
    return this.call<T>('defaultSubscriptionMeetingInvitation', body);
  }

  /** POST meeting/add-participants-to-meeting · required: meeting_id, participants */
  addParticipants<T = MeetHourResponse>(
    body: AddParticipantsRequest
  ): Promise<T> {
    return this.call<T>('addParticipants', body);
  }

  /** POST customer/copymultiplecontacts */
  copyContacts<T = MeetHourResponse>(
    body: CopyContactsRequest = {}
  ): Promise<T> {
    return this.call<T>('copyContacts', body);
  }

  /** POST customer/movemultiplecontacts */
  moveContacts<T = MeetHourResponse>(
    body: MoveContactsRequest = {}
  ): Promise<T> {
    return this.call<T>('moveContacts', body);
  }

  /** POST customer/assign_contacts */
  assignContacts<T = MeetHourResponse>(
    body: AssignContactsRequest = {}
  ): Promise<T> {
    return this.call<T>('assignContacts', body);
  }

  /** POST customer/onedriveauth · required: code, code_verifier, grant_type, redirect_uri, refresh_token */
  oneDriveAuth<T = MeetHourResponse>(body: OneDriveAuthRequest): Promise<T> {
    return this.call<T>('oneDriveAuth', body);
  }

  /** POST customer/logoutCloudProviders · required: provider */
  logoutCloudProviders<T = MeetHourResponse>(
    body: LogoutCloudProvidersRequest
  ): Promise<T> {
    return this.call<T>('logoutCloudProviders', body);
  }

  /** POST customer/saveVoiceClonepreference · required: voiceClone */
  saveVoiceClonePreference<T = MeetHourResponse>(
    body: SaveVoiceClonePreferenceRequest
  ): Promise<T> {
    return this.call<T>('saveVoiceClonePreference', body);
  }

  /** POST webinar/schedule · required: startAt, endAt */
  scheduleWebinar<T = MeetHourResponse>(
    body: ScheduleWebinarRequest
  ): Promise<T> {
    return this.call<T>('scheduleWebinar', body);
  }

  /** POST webinar/view · required: room */
  viewWebinar<T = MeetHourResponse>(body: ViewWebinarRequest): Promise<T> {
    return this.call<T>('viewWebinar', body);
  }

  /** POST webinar/list */
  listWebinars<T = MeetHourResponse>(
    body: ListWebinarsRequest = {}
  ): Promise<T> {
    return this.call<T>('listWebinars', body);
  }

  /** POST webinar/delete · required: room */
  deleteWebinar<T = MeetHourResponse>(body: DeleteWebinarRequest): Promise<T> {
    return this.call<T>('deleteWebinar', body);
  }

  /** POST webinar/token · required: room */
  webinarToken<T = MeetHourResponse>(body: WebinarTokenRequest): Promise<T> {
    return this.call<T>('webinarToken', body);
  }

  /** POST webinar/registrants/create · required: room, email, first_name */
  createRegistrant<T = MeetHourResponse>(
    body: CreateRegistrantRequest
  ): Promise<T> {
    return this.call<T>('createRegistrant', body);
  }

  /** POST webinar/registrants/list · required: room */
  listRegistrants<T = MeetHourResponse>(
    body: ListRegistrantsRequest
  ): Promise<T> {
    return this.call<T>('listRegistrants', body);
  }

  /** POST webinar/registration/view */
  viewRegistration<T = MeetHourResponse>(
    body: ViewRegistrationRequest = {}
  ): Promise<T> {
    return this.call<T>('viewRegistration', body);
  }

  /** POST webinar/registration/update · multipart when banner holds a file */
  updateRegistration<T = MeetHourResponse>(
    body: UpdateRegistrationRequest = {}
  ): Promise<T> {
    return this.call<T>('updateRegistration', body);
  }

  /** POST webinar/registration/media · required: kind, file · multipart when file holds a file */
  uploadRegistrationMedia<T = MeetHourResponse>(
    body: UploadRegistrationMediaRequest
  ): Promise<T> {
    return this.call<T>('uploadRegistrationMedia', body);
  }

  /** POST webinar/registrants/view */
  viewRegistrant<T = MeetHourResponse>(
    body: ViewRegistrantRequest = {}
  ): Promise<T> {
    return this.call<T>('viewRegistrant', body);
  }

  /** POST webinar/registrants/delete */
  deleteRegistrants<T = MeetHourResponse>(
    body: DeleteRegistrantsRequest = {}
  ): Promise<T> {
    return this.call<T>('deleteRegistrants', body);
  }

  /** POST webinar/registrants/resend */
  resendRegistrantEmail<T = MeetHourResponse>(
    body: ResendRegistrantEmailRequest = {}
  ): Promise<T> {
    return this.call<T>('resendRegistrantEmail', body);
  }

  /** POST webinar/registrants/import */
  importRegistrants<T = MeetHourResponse>(
    body: ImportRegistrantsRequest = {}
  ): Promise<T> {
    return this.call<T>('importRegistrants', body);
  }

  /** POST webinar/registrants/export · returns the CSV text */
  exportRegistrants<T = string>(
    body: ExportRegistrantsRequest = {}
  ): Promise<T> {
    return this.call<T>('exportRegistrants', body);
  }

  /** POST webinar/payments/list */
  listWebinarPayments<T = MeetHourResponse>(
    body: ListWebinarPaymentsRequest = {}
  ): Promise<T> {
    return this.call<T>('listWebinarPayments', body);
  }

  /** POST webinar/participants/list · available once portal PR #1581 is deployed */
  listParticipants<T = MeetHourResponse>(
    body: ListParticipantsRequest = {}
  ): Promise<T> {
    return this.call<T>('listParticipants', body);
  }

  /** POST webinar/participants/add · required: name, role · available once portal PR #1581 is deployed */
  addParticipant<T = MeetHourResponse>(
    body: AddParticipantRequest
  ): Promise<T> {
    return this.call<T>('addParticipant', body);
  }

  /** POST webinar/participants/update · available once portal PR #1581 is deployed */
  updateParticipant<T = MeetHourResponse>(
    body: UpdateParticipantRequest = {}
  ): Promise<T> {
    return this.call<T>('updateParticipant', body);
  }

  /** POST webinar/participants/remove · available once portal PR #1581 is deployed */
  removeParticipant<T = MeetHourResponse>(
    body: RemoveParticipantRequest = {}
  ): Promise<T> {
    return this.call<T>('removeParticipant', body);
  }

  /** POST api/v1.3/customer/meeting_analytics · required: meeting_id */
  meetingAnalyticsV13<T = MeetHourResponse>(
    body: MeetingAnalyticsV13Request
  ): Promise<T> {
    return this.call<T>('meetingAnalyticsV13', body);
  }
}

/**
 * Runs a 2.0.x-style call: a throwaway client with the given token. Failures throw a
 * {@link MeetHourApiError} that also has `data` (the API's JSON body) and `endpoint` (the
 * method name). A request that got no answer (network error, timeout) throws one too, with
 * `status` 0, `code` `network_error` and the original error as `cause`.
 *
 * @param {string} token - Access token.
 * @param {string} name - The client method, reported as `endpoint`.
 * @param {Function} fn - The call.
 * @returns {Promise<any>}
 */
async function legacyCall(
  token: string,
  name: EndpointName,
  fn: (client: MeetHourClient) => Promise<any>
): Promise<any> {
  try {
    return await fn(new MeetHourClient({ accessToken: token || undefined }));
  } catch (error) {
    if (error instanceof MeetHourApiError) {
      throw Object.assign(error, { data: error.body, endpoint: name });
    }
    const wrapped = new MeetHourApiError(
      error instanceof MeetHourNetworkError &&
        error.originalError instanceof Error
        ? error.originalError.message
        : error instanceof Error
          ? error.message
          : 'Meet Hour API request failed.',
      { code: 'network_error', status: 0 }
    );

    Object.defineProperty(wrapped, 'cause', {
      configurable: true,
      value: error,
      writable: true,
    });
    throw Object.assign(wrapped, { data: undefined, endpoint: name });
  }
}

/**
 * The 2.0.x static API, kept so existing code keeps working.
 *
 * @deprecated Use {@link MeetHourClient}: `new MeetHourClient({ accessToken }).scheduleMeeting(body)`.
 * These static methods throw {@link MeetHourApiError} (with `data` and `endpoint`) on failure.
 */
class ApiServices {
  /** @deprecated Use `new MeetHourClient().login(body)` (backend only). */
  static async login(body: LoginType): Promise<any> {
    return legacyCall('', 'login', (c) => c.login(body as LoginRequest));
  }

  /** @deprecated Use `MeetHourClient#refreshToken`. */
  static async getRefreshToken(
    token: string,
    body: RefreshTokenType
  ): Promise<any> {
    return legacyCall(token, 'refreshToken', (c) =>
      c.refreshToken(body as RefreshTokenRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#getUserDetails`. */
  static async userDetails(token: string): Promise<any> {
    return legacyCall(token, 'getUserDetails', (c) => c.getUserDetails());
  }

  /** @deprecated Use `MeetHourClient#generateJwt`. */
  static async generateJwt(token: string, body: GenerateJwtType): Promise<any> {
    return legacyCall(token, 'generateJwt', (c) =>
      c.generateJwt(body as GenerateJwtRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#addContact`. */
  static async addContact(token: string, body: AddContactType): Promise<any> {
    return legacyCall(token, 'addContact', (c) =>
      c.addContact(body as AddContactRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#getTimezones`. */
  static async timezone(token: string): Promise<any> {
    return legacyCall(token, 'getTimezones', (c) => c.getTimezones());
  }

  /** @deprecated Use `MeetHourClient#listContacts`. */
  static async contactsList(token: string, body: ContactsType): Promise<any> {
    return legacyCall(token, 'listContacts', (c) =>
      c.listContacts(body as ListContactsRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#editContact`. */
  static async editContact(token: string, body: EditContactType): Promise<any> {
    return legacyCall(token, 'editContact', (c) =>
      c.editContact(body as EditContactRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#scheduleMeeting`. */
  static async scheduleMeeting(
    token: string,
    body: ScheduleMeetingType
  ): Promise<any> {
    return legacyCall(token, 'scheduleMeeting', (c) =>
      c.scheduleMeeting(body as ScheduleMeetingRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#upcomingMeetings`. */
  static async upcomingMeetings(
    token: string,
    body: { limit: number; page: number }
  ): Promise<any> {
    return legacyCall(token, 'upcomingMeetings', (c) =>
      c.upcomingMeetings(body)
    );
  }

  /** @deprecated Use `MeetHourClient#archiveMeeting`. */
  static async archiveMeeting(
    token: string,
    body: { id?: number }
  ): Promise<any> {
    return legacyCall(token, 'archiveMeeting', (c) =>
      c.archiveMeeting(body as ArchiveMeetingRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#missedMeetings`. */
  static async missedMeetings(
    token: string,
    body: { limit: number; page: number }
  ): Promise<any> {
    return legacyCall(token, 'missedMeetings', (c) => c.missedMeetings(body));
  }

  /** @deprecated Use `MeetHourClient#completedMeetings`. */
  static async completedMeetings(
    token: string,
    body: { limit: number; page: number }
  ): Promise<any> {
    return legacyCall(token, 'completedMeetings', (c) =>
      c.completedMeetings(body)
    );
  }

  /** @deprecated Use `MeetHourClient#editMeeting`. */
  static async editMeeting(token: string, body: EditMeetingType): Promise<any> {
    return legacyCall(token, 'editMeeting', (c) =>
      c.editMeeting(body as EditMeetingRequest)
    );
  }

  /** @deprecated Use `MeetHourClient#viewMeeting`. */
  static async viewMeeting(
    token: string,
    body: { meeting_id: string }
  ): Promise<any> {
    return legacyCall(token, 'viewMeeting', (c) => c.viewMeeting(body));
  }

  /** @deprecated Use `MeetHourClient#listRecordings`. */
  static async recordingsList(
    token: string,
    body: RecordingsList
  ): Promise<any> {
    return legacyCall(token, 'listRecordings', (c) =>
      c.listRecordings(body as ListRecordingsRequest)
    );
  }
}

export default ApiServices;
