/* eslint-disable */
// Request types for every public v1.2 endpoint, built from spec/endpoints.json.
// Each interface lists the fields the dashboard validates; unknown extra keys pass through
// unchanged, so new server fields work without an SDK release.

export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/** Any request body: extra keys are sent as-is. */
export interface RequestBody {
  [key: string]: unknown;
}

/** Roles `webinarToken` can mint a join token for. */
export type WebinarRole =
  | 'moderator'
  | 'panelist'
  | 'presenter'
  | 'participant'
  | 'visitor'
  | 'host'
  | 'guest'
  | 'viewer';

/** Conference / portal colour scheme. */
export type ThemeMode = 'light' | 'dark' | 'system';

/**
 * A file for a multipart field (`banner`, `file`): a Blob / File (browsers, Node 18+), bytes
 * (`Uint8Array`, which includes Node's Buffer, or `ArrayBuffer`) or bytes with a name and type.
 * React Native's `{ uri, name, type }` objects are passed to FormData as they are.
 */
export type MeetHourUploadFile =
  | Blob
  | Uint8Array
  | ArrayBuffer
  | {
      contentType?: string;
      data: Blob | Uint8Array | ArrayBuffer;
      filename?: string;
    }
  | { name?: string; type?: string; uri: string };

/** Who can register: no registration, the MeetHour landing page, or an external page. */
export type WebinarRegistrationMode = 'none' | 'page' | 'external';

/** Standard registration form fields. */
export type WebinarFieldSetting = 'off' | 'optional' | 'required';

export interface WebinarRegistrationFields {
  country?: WebinarFieldSetting;
  job_title?: WebinarFieldSetting;
  org?: WebinarFieldSetting;
  phone?: WebinarFieldSetting;
}

/** A custom registration question. */
export interface WebinarRegistrationQuestion {
  label: string;
  /** Choices, for `select`. */
  options?: string[];
  required?: boolean;
  type: 'text' | 'textarea' | 'number' | 'select' | 'checkbox';
}

/** Landing page content. */
export interface WebinarLanding {
  about?: string;
  agenda?: Array<{
    description?: string;
    speaker?: string;
    time?: string;
    title?: string;
  }>;
  expect?: string[];
  faq?: Array<{ a: string; q: string }>;
  hero_mode?: string;
  host?: { bio?: string; photo?: string; title?: string };
  refund_note?: string;
  show_agenda?: boolean;
  show_count?: boolean;
  show_countdown?: boolean;
  show_faq?: boolean;
  show_share?: boolean;
  speakers?: Array<{
    bio?: string;
    company?: string;
    link?: string;
    name: string;
    photo?: string;
    title?: string;
  }>;
  tagline?: string;
  video_url?: string;
}

/** Ticket price. `amount` is in major units (e.g. 19.99); responses report it in minor units. */
export interface WebinarPrice {
  amount: number | string;
  billing?: 'once' | 'per_session';
  currency: string;
  gateway?: 'stripe' | 'razorpay' | 'paypal';
  scope?: 'webinar' | 'series';
}

/** Reminder e-mails, minutes before the start: 1 day, 1 hour, 15 minutes. */
export type WebinarReminderOffset = 1440 | 60 | 15;

/** Registration settings accepted by `scheduleWebinar` (`updateRegistration` also takes price, reminders, banner). */
export interface WebinarRegistrationSettings {
  [key: string]: unknown;
  capacity?: number | null;
  closes_at?: string | null;
  external_url?: string | null;
  fields?: WebinarRegistrationFields;
  highlights?: string[];
  landing?: WebinarLanding;
  mode?: WebinarRegistrationMode;
  open?: boolean;
  questions?: WebinarRegistrationQuestion[];
  show_host?: boolean;
  show_seats_left?: boolean;
  show_speakers?: boolean;
}

/** One registrant for `importRegistrants` (the `createRegistrant` fields). */
export interface WebinarRegistrantInput {
  [key: string]: unknown;
  answers?: Record<string, unknown>;
  country?: string;
  email: string;
  first_name: string;
  job_title?: string;
  last_name?: string;
  org?: string;
  phone?: string | number;
}

/** The decoded JSON body the API returned. */
export interface MeetHourResponse {
  [key: string]: any;
  message?: string;
  success?: boolean;
}

/** POST oauth/token (auth) */
export interface LoginRequest extends RequestBody {
  client_id?: number | string;
  client_secret?: string;
  grant_type?: string;
  password: string;
  scope?: string;
  username: string;
}

/** POST oauth/token (auth) */
export interface RefreshTokenRequest extends RequestBody {
  client_id?: number | string;
  client_secret?: string;
  grant_type?: string;
  refresh_token?: string;
  scope?: string;
}

/** POST getjwt (meetings) */
export interface GenerateJwtRequest extends RequestBody {
  app_user_email?: string;
  app_user_id?: number | string;
  app_user_name?: string;
  config?: JsonValue;
  contact_id?: number | string;
  is_host?: JsonValue;
  meeting_id: number | string;
  role?: string;
  ui_config?: JsonValue;
}

/** POST forgotpassword (auth) */
export interface ForgotPasswordRequest extends RequestBody {
  client_id?: number | string;
  client_secret?: string;
  email: string;
}

/** GET userdetails (account) */
export interface GetUserDetailsFromTokenRequest extends RequestBody {}

/** POST getCountrylist (utility) */
export interface GetCountriesRequest extends RequestBody {}

/** POST getTimezone (utility) */
export interface GetTimezonesRequest extends RequestBody {}

/** POST customer/dashboard (account) */
export interface GetDashboardRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  isEmailVerified?: JsonValue;
  isEnabledForEmailVerification?: JsonValue;
  isEnabledForSmsVerification?: JsonValue;
  isEnabledForVerification?: JsonValue;
  isSkipEnabledForEmailVerification?: JsonValue;
  isSkipEnabledForSmsVerification?: JsonValue;
  isSkipEnabledForVerification?: JsonValue;
  isSMSVerified?: JsonValue;
  max_livestreams_allowed?: JsonValue;
  notifications_count?: JsonValue;
  personal_meeting?: JsonValue;
  summary_report?: JsonValue;
  total_user_contacts?: JsonValue;
  total_user_recordings?: JsonValue;
}

/** POST customer/changepassword (account) */
export interface ChangePasswordRequest extends RequestBody {
  connewpwd: string;
  cpwd: string;
  newpwd: string;
}

/** POST customer/editprofile (account) */
export interface EditProfileRequest extends RequestBody {
  country?: string;
  country_code?: string | number;
  email: string;
  gender?: string;
  mobile: string | number;
  name: string;
  organization?: string;
  picture?: string;
  timezone?: string;
}

/** POST customer/addcontact (contacts) */
export interface AddContactRequest extends RequestBody {
  country_code?: string | number;
  email: string;
  firstname: string;
  image?: string;
  is_show_portal?: JsonValue;
  lastname?: string;
  phone?: string | number;
  subscription_id?: number | string;
}

/** POST customer/editcontact (contacts) */
export interface EditContactRequest extends RequestBody {
  contact_id: number | string;
  country_code?: string | number;
  email: string;
  firstname: string;
  image?: string;
  is_show_portal?: JsonValue;
  lastname?: string;
  phone?: string | number;
}

/** POST customer/deletecontact (contacts) */
export interface DeleteContactRequest extends RequestBody {
  contact_id: number | string;
  subscription_id?: number | string;
}

/** POST customer/addgroup (contacts) */
export interface AddGroupRequest extends RequestBody {
  description?: string;
  image?: string;
  name: string;
  subscription_id?: number | string;
}

/** POST customer/editgroup (contacts) */
export interface EditGroupRequest extends RequestBody {
  description?: string;
  group_id: number | string;
  image?: string;
  name: string;
}

/** POST customer/deletegroup (contacts) */
export interface DeleteGroupRequest extends RequestBody {
  group_id: number | string;
}

/** POST customer/groups (contacts) */
export interface ListGroupsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
}

/** POST customer/contacts (contacts) */
export interface ListContactsRequest extends RequestBody {
  exclude_hosts?: JsonValue;
  filter_by_subscription_id?: number | string;
  from_user_id?: number | string;
  group_id?: number | string;
  limit?: number | string;
  page?: number | string;
}

/** POST customer/addcontacttogroup (contacts) */
export interface AddContactToGroupRequest extends RequestBody {
  contact_id: number | string;
  group_id: number | string;
}

/** POST customer/groupcontacts (contacts) */
export interface ListGroupContactsRequest extends RequestBody {
  group_id: number | string;
  include_contacts?: JsonValue;
  limit?: number | string;
  page?: number | string;
}

/** POST customer/addhost (hosts) */
export interface AddHostRequest extends RequestBody {
  subscription_id: number | string;
  usercontact_id: number | string;
}

/** POST customer/edithost (hosts) */
export interface EditHostRequest extends RequestBody {
  host_id: number | string;
  usercontact_id: number | string;
}

/** POST customer/deletehost (hosts) */
export interface DeleteHostRequest extends RequestBody {
  host_id: number | string;
}

/** POST customer/hosts (hosts) */
export interface ListHostsRequest extends RequestBody {}

/** POST customer/hostpermissions (hosts) */
export interface ListHostPermissionsRequest extends RequestBody {}

/** POST customer/savehostpermissions (hosts) */
export interface SaveHostPermissionsRequest extends RequestBody {
  config_settings?: JsonValue;
  create_contact?: JsonValue;
  developer_settings?: JsonValue;
  get_all_analytics?: JsonValue;
  get_all_contacts?: JsonValue;
  get_all_invoices?: JsonValue;
  get_all_recordings?: JsonValue;
  get_own_analytics?: JsonValue;
  get_own_contacts?: JsonValue;
  get_own_invoice?: JsonValue;
  get_own_recordings?: JsonValue;
  host_id: number | string;
  theme_settings?: JsonValue;
  ui_settings?: JsonValue;
}

/** POST customer/gethostpermissions (hosts) */
export interface GetHostPermissionsRequest extends RequestBody {
  host_id: number | string;
}

/** POST customer/user_details (account) */
export interface GetUserDetailsRequest extends RequestBody {
  client_subscription_id?: number | string;
  current_client_id?: number | string;
  meeting_id?: number | string;
  strip_details?: JsonValue;
  subscription?: JsonValue;
}

/** POST customer/theme_mode (account) */
export interface SetThemeModeRequest extends RequestBody {
  data?: JsonValue;
  theme_mode: ThemeMode | string;
}

/** POST customer/parallelmeeting (account) */
export interface GetParallelMeetingsRequest extends RequestBody {}

/** POST meeting/upcomingmeetings (meetings) */
export interface UpcomingMeetingsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  page?: number | string;
  show_all?: JsonValue;
}

/** POST meeting/completedmeetings (meetings) */
export interface CompletedMeetingsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  page?: number | string;
  show_all?: JsonValue;
}

/** POST meeting/missedmeetings (meetings) */
export interface MissedMeetingsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  page?: number | string;
  show_all?: JsonValue;
}

/** POST meeting/personalroom (meetings) */
export interface PersonalRoomRequest extends RequestBody {}

/** POST meeting/deletemeeting (meetings) */
export interface DeleteMeetingRequest extends RequestBody {
  meeting_id: number | string;
  occurrence_id?: number | string;
}

/** POST meeting/getContactSearch (contacts) */
export interface SearchContactsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  search_string: string;
}

/** POST meeting/removeAttendeeMeeting (meetings) */
export interface RemoveAttendeeRequest extends RequestBody {
  id: number | string;
}

/** POST meeting/schedulemeeting (meetings) */
export interface ScheduleMeetingRequest extends RequestBody {
  additional_webinar_fields?: JsonValue;
  agenda?: string;
  allow_join_before?: JsonValue;
  attend?: JsonValue[];
  client_app_meeting?: JsonValue;
  default_recording_storage?: string;
  duration_hr: number | string;
  duration_min: number | string;
  enable_pre_registration?: JsonValue;
  end_date_time?: string;
  end_times?: number | string;
  endBy?: string;
  ghostusers?: JsonValue[];
  groups?: JsonValue[];
  hostusers?: JsonValue[];
  instructions?: string;
  is_recurring?: JsonValue;
  is_show_portal?: JsonValue;
  live_stream_settings?: JsonValue;
  meeting_agenda?: string;
  meeting_date: string;
  meeting_id?: number | string;
  meeting_image?: string;
  meeting_meridiem: string;
  meeting_name: string;
  meeting_settings?: JsonValue;
  meeting_time: string;
  meeting_topic?: string;
  monthlyBy?: JsonValue;
  monthlyByDay?: JsonValue;
  monthlyByWeekday?: JsonValue;
  monthlyByWeekdayIndex?: JsonValue;
  montlyByWeekday?: JsonValue;
  montlyByWeekdayIndex?: JsonValue;
  options?: JsonValue[];
  passcode: string;
  /** Presentation mode: 1 on, 0 off. Omitted turns it on. Needs the portal change from #1563; older servers ignore it. */
  presentation_mode?: 0 | 1 | null;
  recurring_type?: string;
  repeat_interval?: number | string;
  send_calendar_invite?: JsonValue;
  /** Share audio: 1 on, 0 off. Omitted turns it on. Needs the portal change from #1563; older servers ignore it. */
  share_audio?: 0 | 1 | null;
  /** Share video: 1 on, 0 off. Omitted turns it on. Needs the portal change from #1563; older servers ignore it. */
  share_video?: 0 | 1 | null;
  show_in_portal?: JsonValue;
  subscription_id?: number | string;
  timezone: string;
  weeklyWeekDays?: number[];
}

/** POST meeting/editmeeting (meetings) */
export interface EditMeetingRequest extends RequestBody {
  additional_webinar_fields?: JsonValue;
  agenda?: string;
  allow_join_before?: JsonValue;
  allow_join_before_host?: JsonValue;
  attend?: JsonValue[];
  default_recording_storage?: string;
  duration_hr: number | string;
  duration_min: number | string;
  enable_pre_registration?: JsonValue;
  end_date_time?: string;
  end_times?: number | string;
  endBy?: string;
  ghostusers?: JsonValue[];
  groups?: JsonValue[];
  hostusers?: JsonValue[];
  instructions?: string;
  is_recurring?: JsonValue;
  is_show_portal?: JsonValue;
  live_stream_settings?: JsonValue;
  meeting_agenda?: string;
  meeting_date: string;
  meeting_id: number | string;
  meeting_meridiem: string;
  meeting_name?: string;
  meeting_settings?: JsonValue;
  meeting_time: string;
  meeting_topic?: string;
  monthlyBy?: JsonValue;
  monthlyByDay?: JsonValue;
  montlyByWeekday?: JsonValue;
  montlyByWeekdayIndex?: JsonValue;
  old_attend?: JsonValue[];
  options?: JsonValue[];
  passcode?: string;
  /** Presentation mode: 1 on, 0 off. Omitted keeps the saved value. Needs the portal change from #1563; older servers ignore it. */
  presentation_mode?: 0 | 1 | null;
  recipientUpdateChoice?: JsonValue;
  recurring_type?: string;
  repeat_interval?: number | string;
  send_calendar_invite?: JsonValue;
  /** Share audio: 1 on, 0 off. Omitted keeps the saved value. Needs the portal change from #1563; older servers ignore it. */
  share_audio?: 0 | 1 | null;
  /** Share video: 1 on, 0 off. Omitted keeps the saved value. Needs the portal change from #1563; older servers ignore it. */
  share_video?: 0 | 1 | null;
  show_in_portal?: JsonValue;
  subscription_id?: number | string;
  timezone: string;
  weeklyWeekDays?: number[];
}

/** POST meeting/viewmeeting (meetings) */
export interface ViewMeetingRequest extends RequestBody {
  meeting_id: number | string;
}

/** POST subscription/mysubscription (subscriptions) */
export interface MySubscriptionRequest extends RequestBody {}

/** POST subscription/cancelSubscription (subscriptions) */
export interface CancelSubscriptionRequest extends RequestBody {
  cancel_type?: string;
}

/** POST subscription/resumeSubscription (subscriptions) */
export interface ResumeSubscriptionRequest extends RequestBody {}

/** POST subscription/refundPreview (subscriptions) */
export interface RefundPreviewRequest extends RequestBody {}

/** POST subscription/pauseSubscription (subscriptions) */
export interface PauseSubscriptionRequest extends RequestBody {
  months: number | string;
}

/** POST subscription/cancelScheduledChange (subscriptions) */
export interface CancelScheduledChangeRequest extends RequestBody {}

/** POST subscription/updateLicenceQty (subscriptions) */
export interface UpdateLicenceQuantityRequest extends RequestBody {
  qty?: number | string;
}

/** POST subscription/updateSubscription (subscriptions) */
export interface UpdateSubscriptionRequest extends RequestBody {}

/** POST customer/currentSubscriptionFeatures (account) */
export interface GetCurrentSubscriptionFeaturesRequest extends RequestBody {}

/** POST customer/notifications (notifications) */
export interface SaveNotificationSettingsRequest extends RequestBody {
  email_notification: JsonValue;
  participant_notify_email: JsonValue;
  push_notification: JsonValue;
  sms_notification: JsonValue;
}

/** POST customer/savelivestreamsettings (storage) */
export interface SaveLiveStreamSettingsRequest extends RequestBody {
  customrtmp_stream_key?: JsonValue;
  customrtmps_stream_key?: JsonValue;
  facebook_stream_key?: JsonValue;
  instagram_stream_key?: JsonValue;
  linkedin_stream_key?: JsonValue;
  meethour_recording?: JsonValue;
  twich_stream_key?: JsonValue;
  vimeo_stream_key?: JsonValue;
  youtube_stream_key?: JsonValue;
}

/** POST customer/default_livestream_settings (storage) */
export interface SaveDefaultLiveStreamSettingsRequest extends RequestBody {}

/** POST customer/savedropboxtoken (storage) */
export interface SaveDropboxTokenRequest extends RequestBody {
  dropbox_token: string;
  expires: number | string;
  meeting_id: number | string;
  refresh_token: string;
}

/** POST customer/saveonedrivetoken (storage) */
export interface SaveOneDriveTokenRequest extends RequestBody {
  expires_in: number | string;
  meeting_id: number | string;
  onedrive_token: string;
  refresh_token: string;
}

/** POST meeting/archivemeeting (meetings) */
export interface ArchiveMeetingRequest extends RequestBody {
  id?: number | string;
  meeting_id?: number | string;
  send_calendar_invite?: JsonValue;
}

/** POST meeting/archivmeetinglist (meetings) */
export interface ArchivedMeetingsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  page?: number | string;
  show_all?: JsonValue;
}

/** POST meeting/editpersonal_meeting (meetings) */
export interface EditPersonalMeetingRequest extends RequestBody {
  allow_join_before_host?: JsonValue;
  ALLOW_JOIN_BEFORE_HOST?: JsonValue;
  click_pledge_connect?: JsonValue;
  donor_box_donation?: JsonValue;
  enable_breakout_rooms?: JsonValue;
  enable_focus_mode?: JsonValue;
  enable_livestream?: JsonValue;
  enable_loby?: JsonValue;
  enable_meeting_transcriptions?: JsonValue;
  enable_recording?: JsonValue;
  id: number | string;
  livepad?: JsonValue;
  meeting_description: string;
  meeting_id: number | string;
  meeting_name: string;
  meeting_password: string;
  /** Presentation mode: 1 on, 0 off. Omitted keeps the saved value. Needs the portal change from #1563; older servers ignore it. */
  presentation_mode?: 0 | 1 | null;
  preserve_chat_in_meeting?: JsonValue;
  restore_chat_in_meeting?: JsonValue;
  /** Share audio: 1 on, 0 off. Omitted keeps the saved value. Needs the portal change from #1563; older servers ignore it. */
  share_audio?: 0 | 1 | null;
  /** Share video: 1 on, 0 off. Omitted keeps the saved value. Needs the portal change from #1563; older servers ignore it. */
  share_video?: 0 | 1 | null;
  white_board?: JsonValue;
}

/** POST meeting/cancelmeeting (meetings) */
export interface CancelMeetingRequest extends RequestBody {
  meeting_id: number | string;
  occurrence_id?: number | string;
}

/** POST meeting/update-occurrence (meetings) */
export interface UpdateOccurrenceRequest extends RequestBody {
  meeting_date: string;
  meeting_id: number | string;
  meeting_meridiem: string;
  meeting_time: string;
  occurrence_id: number | string;
  recipientUpdateChoice?: JsonValue;
  timezone: string;
}

/** POST meeting/delete-meeting-occurrence (meetings) */
export interface DeleteOccurrenceRequest extends RequestBody {
  meeting_id?: number | string;
  occurrence_id?: number | string;
}

/** POST customer/videorecordinglist (recordings) */
export interface ListRecordingsRequest extends RequestBody {
  filter_by?: string;
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  meeting_id?: number | string;
  page?: number | string;
}

/** POST customer/deleterecording (recordings) */
export interface DeleteRecordingRequest extends RequestBody {
  recording_id: number | string;
}

/** POST customer/convert_to_free_account (account) */
export interface ConvertToFreeAccountRequest extends RequestBody {}

/** POST customer/save_default_storage (storage) */
export interface SaveDefaultStorageRequest extends RequestBody {
  default_recording_storage: string;
}

/** POST customer/addmultiplecontactstogroup (contacts) */
export interface AddContactsToGroupRequest extends RequestBody {
  contact_id: Array<number | string> | number | string;
  group_id: number | string;
}

/** POST customer/removemultiplecontactsfromgroup (contacts) */
export interface RemoveContactsFromGroupRequest extends RequestBody {
  contact_id: Array<number | string> | number | string;
  group_id: number | string;
}

/** POST customer/importgroupcontacts (contacts) */
export interface ImportGroupContactsRequest extends RequestBody {
  contacts?: JsonValue[];
  csv?: JsonValue;
  group_id: number | string;
  subscription_id?: number | string;
}

/** POST customer/available_features (account) */
export interface GetAvailableFeaturesRequest extends RequestBody {
  subscription_id?: number | string;
}

/** POST customer/delete_account (account) */
export interface DeleteAccountRequest extends RequestBody {
  email: string;
}

/** POST customer/getsinglerecording (recordings) */
export interface GetRecordingRequest extends RequestBody {
  recording_id: number | string;
}

/** POST customer/analytics (analytics) */
export interface ListAnalyticsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  meeting_id?: number | string;
  page?: number | string;
}

/** POST customer/notification_centre (notifications) */
export interface NotificationCentreRequest extends RequestBody {
  limit?: number | string;
  page?: number | string;
  unread_only?: JsonValue;
}

/** POST customer/notification_centre/read (notifications) */
export interface MarkNotificationsReadRequest extends RequestBody {
  all?: JsonValue;
  ids: JsonValue[];
}

/** POST customer/notification_centre/device (notifications) */
export interface RegisterDeviceRequest extends RequestBody {
  app_version?: string;
  platform?: string;
  token: string;
}

/** POST customer/usage_analytics (analytics) */
export interface UsageAnalyticsRequest extends RequestBody {
  from_date?: string;
  timezone?: string;
  to_date?: string;
}

/** POST customer/meeting_analytics (analytics) */
export interface MeetingAnalyticsRequest extends RequestBody {
  date?: string;
  meeting_id: number | string;
}

/** POST customer/meeting_feedback (analytics) */
export interface MeetingFeedbackRequest extends RequestBody {
  comment?: string;
  comments_total?: JsonValue;
  data?: JsonValue;
  date?: string;
  dates?: JsonValue;
  from_date?: string;
  limit?: number | string;
  meeting_id?: number | string;
  origin?: JsonValue;
  page?: number | string;
  participants?: JsonValue[];
  rating?: number | string;
  ratings?: JsonValue;
  summary?: JsonValue;
  to_date?: string;
}

/** POST customer/transcriptionslist (recordings) */
export interface ListTranscriptionsRequest extends RequestBody {
  filter_by_subscription_id?: number | string;
  limit?: number | string;
  meeting_id?: number | string;
  page?: number | string;
}

/** POST customer/viewtranscription (recordings) */
export interface ViewTranscriptionRequest extends RequestBody {
  transcription_id: number | string;
}

/** POST customer/transcriptionquota (recordings) */
export interface GetTranscriptionQuotaRequest extends RequestBody {
  current_subcription_plan?: JsonValue;
  price?: JsonValue;
  total_host_accounts?: JsonValue;
}

/** POST customer/save_language_preference (account) */
export interface SaveLanguagePreferenceRequest extends RequestBody {
  language: string;
}

/** POST customer/getLanguages (account) */
export interface GetLanguagesRequest extends RequestBody {}

/** POST customer/list_user_subcriptions (subscriptions) */
export interface ListUserSubscriptionsRequest extends RequestBody {
  client_subscription_id?: number | string;
  current_client_id?: number | string;
}

/** POST customer/switch-subscription (subscriptions) */
export interface SwitchSubscriptionRequest extends RequestBody {
  subscription_id: number | string;
}

/** POST meeting/changeSubscription (meetings) */
export interface ChangeMeetingSubscriptionRequest extends RequestBody {
  meeting_id: number | string;
  subscription_id: number | string;
}

/** POST customer/default-subscription-meeting-invitation (subscriptions) */
export interface DefaultSubscriptionMeetingInvitationRequest extends RequestBody {
  subscription_id: number | string;
}

/** POST meeting/add-participants-to-meeting (meetings) */
export interface AddParticipantsRequest extends RequestBody {
  meeting_id: number | string;
  participants: JsonValue[];
}

/** POST customer/copymultiplecontacts (contacts) */
export interface CopyContactsRequest extends RequestBody {
  contact_list_copy?: JsonValue[];
  copy_subscription_id?: number | string;
}

/** POST customer/movemultiplecontacts (contacts) */
export interface MoveContactsRequest extends RequestBody {
  contact_list_move?: JsonValue[];
  move_subscription_id?: number | string;
}

/** POST customer/assign_contacts (contacts) */
export interface AssignContactsRequest extends RequestBody {
  all_contacts?: JsonValue;
  contact_list?: JsonValue[];
  from_user_id?: number | string;
  to_user_id?: number | string;
}

/** POST customer/onedriveauth (storage) */
export interface OneDriveAuthRequest extends RequestBody {
  code: string;
  code_verifier: string;
  grant_type: string;
  redirect_uri: string;
  refresh_token: string;
  scope?: string;
}

/** POST customer/logoutCloudProviders (storage) */
export interface LogoutCloudProvidersRequest extends RequestBody {
  provider: string;
}

/** POST customer/saveVoiceClonepreference (account) */
export interface SaveVoiceClonePreferenceRequest extends RequestBody {
  voiceClone: JsonValue;
}

/** POST webinar/schedule (webinars) */
export interface ScheduleWebinarRequest extends RequestBody {
  agenda?: string;
  breakText?: string;
  breakVideoUrl?: string;
  durationSec?: number | string;
  endAt: string;
  loop?: JsonValue;
  meeting_id?: number | string;
  notify?: boolean;
  options?: JsonValue[];
  passcode?: string;
  people?: JsonValue[];
  registration?: WebinarRegistrationSettings;
  room?: string;
  setup?: JsonValue;
  startAt: string;
  timezone?: string;
  title?: string;
  topic?: string;
  videoSecureId?: number | string;
  videoSource?: string;
  videoUrl?: string;
  visitorsToggleMode?: JsonValue;
  waitingText?: string;
  waitingVideoUrl?: string;
}

/** POST webinar/view (webinars) */
export interface ViewWebinarRequest extends RequestBody {
  room: string;
}

/** POST webinar/list (webinars) */
export interface ListWebinarsRequest extends RequestBody {}

/** POST webinar/delete (webinars) */
export interface DeleteWebinarRequest extends RequestBody {
  room: string;
}

/** POST webinar/token (webinars) */
export interface WebinarTokenRequest extends RequestBody {
  email?: string;
  initial_destination?: string;
  name?: string;
  role?: WebinarRole | string;
  room: string;
  user_id?: number | string;
}

/** POST webinar/registrants/create (webinars) */
export interface CreateRegistrantRequest extends RequestBody {
  answers?: JsonValue;
  country?: string;
  email: string;
  first_name: string;
  job_title?: string;
  last_name?: string;
  org?: string;
  phone?: string | number;
  room: string;
}

/** POST webinar/registrants/list (webinars) */
export interface ListRegistrantsRequest extends RequestBody {
  limit?: number | string;
  offset?: number | string;
  room: string;
  search?: string;
}

/** POST webinar/registration/view (webinars) */
export interface ViewRegistrationRequest extends RequestBody {
  meeting_id?: number | string;
  room?: string;
}

/** POST webinar/registration/update (webinars) */
export interface UpdateRegistrationRequest extends RequestBody {
  banner?: MeetHourUploadFile;
  capacity?: number | null;
  closes_at?: string | null;
  external_url?: string | null;
  fields?: WebinarRegistrationFields;
  highlights?: string[];
  landing?: WebinarLanding;
  meeting_id?: number | string;
  mode?: WebinarRegistrationMode;
  open?: boolean;
  price?: WebinarPrice | null;
  questions?: WebinarRegistrationQuestion[];
  reminders?: WebinarReminderOffset[];
  remove_banner?: boolean;
  room?: string;
  show_host?: boolean;
  show_seats_left?: boolean;
  show_speakers?: boolean;
}

/** POST webinar/registration/media (webinars) */
export interface UploadRegistrationMediaRequest extends RequestBody {
  file: MeetHourUploadFile;
  kind: 'image' | 'photo' | 'video';
  meeting_id?: number | string;
  room?: string;
}

/** POST webinar/registrants/view (webinars) */
export interface ViewRegistrantRequest extends RequestBody {
  email?: string;
  meeting_id?: number | string;
  registrant_id?: number | string;
  room?: string;
}

/** POST webinar/registrants/delete (webinars) */
export interface DeleteRegistrantsRequest extends RequestBody {
  email?: string;
  meeting_id?: number | string;
  registrant_id?: number | string;
  registrant_ids?: Array<number | string>;
  room?: string;
}

/** POST webinar/registrants/resend (webinars) */
export interface ResendRegistrantEmailRequest extends RequestBody {
  email?: string;
  meeting_id?: number | string;
  registrant_id?: number | string;
  room?: string;
}

/** POST webinar/registrants/import (webinars) */
export interface ImportRegistrantsRequest extends RequestBody {
  contact_group_id?: number | string;
  meeting_id?: number | string;
  registrants?: WebinarRegistrantInput[];
  room?: string;
}

/** POST webinar/registrants/export (webinars) */
export interface ExportRegistrantsRequest extends RequestBody {
  meeting_id?: number | string;
  room?: string;
}

/** POST webinar/payments/list (webinars) */
export interface ListWebinarPaymentsRequest extends RequestBody {
  meeting_id?: number | string;
  room?: string;
}

/** POST webinar/participants/list (webinars) */
export interface ListParticipantsRequest extends RequestBody {
  meeting_id?: number | string;
  room?: string;
}

/** POST webinar/participants/add (webinars) */
export interface AddParticipantRequest extends RequestBody {
  email?: string;
  id?: number | string;
  initial_destination?: 'main' | 'backstage';
  meeting_id?: number | string;
  name: string;
  notify?: boolean;
  role: WebinarRole | string;
  room?: string;
}

/** POST webinar/participants/update (webinars) */
export interface UpdateParticipantRequest extends RequestBody {
  email?: string;
  initial_destination?: 'main' | 'backstage';
  meeting_id?: number | string;
  name?: string;
  notify?: boolean;
  participant_id?: number | string;
  role?: WebinarRole | string;
  room?: string;
}

/** POST webinar/participants/remove (webinars) */
export interface RemoveParticipantRequest extends RequestBody {
  email?: string;
  meeting_id?: number | string;
  notify?: boolean;
  participant_id?: number | string;
  room?: string;
}

/** POST api/v1.3/customer/meeting_analytics (analytics) */
export interface MeetingAnalyticsV13Request extends RequestBody {
  date?: string;
  meeting_id: number | string;
}
