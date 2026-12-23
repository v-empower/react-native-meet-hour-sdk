# React Native Meet Hour SDK.

Meet Hour Example project for React Native with APIs

[Meet Hour - HD Quality free video conference solution](https://meethour.io)
Meet Hour offers HD video conference solution with End to End Encrypted and many other features such as lobby mode, Donor box & Click&Pledge Connect for fundraising, Video call recording, Youtube Live Stream etc.

### NPM package (latest version: 3.1.0)

```
https://www.npmjs.com/package/react-native-meet-hour-sdk

```

Example Project is here - https://github.com/v-empower/MeetHour-Web-MobileSDKs/tree/master/Mobile/ReactNative

### Steps to Use Meet Hour React Native SDK Example

1. Go to meethour.io and signup for Developer or Higher plan. The free trial is 2 days without a card, or 5 days if you add a card.
2. Go to the dashboard and then click on developers menu.
3. Copy your Client ID, Client Secret and Api Key. After copying, paste each copied text to the respective constant in the source code src/constants/index.js
4. On Home page Click on Get Access Token
5. Then Try Schedule a Meeting & Join Meeting.

## Run Program

```
cd Mobile/ReactNative/MeetHourSDKTest

npm install

npm start

npm run android

npm run ios

```

![](screenshot.png)


## Requirements

- The conference view needs the React Native versions supported by the native Meet Hour SDKs (Android `meet-hour-sdk`, iOS `MeetHourSDK`); they're unchanged in this release. The REST client is plain TypeScript with no native code, so it works wherever the SDK runs. Development and CI use the latest React Native (0.89) and React (19.3).
- Node 22 or newer to build.

## Conference view

- `MeetHour.launchMeetHourView(options)` (or its alias `MeetHour.launch`) opens the meeting and resolves once it ends and the view is dismissed. On iOS it is presented full screen from the top-most view controller, so your app doesn't need a navigation controller as its root. It rejects if a meeting is already open or `room` is empty.
- `featureFlags` (for example `{ 'pip.enabled': true }`) are passed to the native SDK on Android and iOS.
- iOS: set the deployment target in your Podfile and in Xcode to 15.1 or above (the Meet Hour iOS framework needs iOS 15.1).
- Android: add `maven { url "https://repo.meethour.io/maven/releases/" }` next to `google()` and `mavenCentral()` (in `settings.gradle` on current React Native, or `allprojects.repositories` in `android/build.gradle` on older projects; `jcenter()` is shut down), and set `minSdkVersion` to 24 or above. No `bundleAssetName` / `getBundleAssetName` changes are needed.

## REST API client

`MeetHourClient` covers every public endpoint of the Meet Hour API v1.2 (114 endpoints): meetings (including recurring occurrences and cancel), join tokens, contacts and groups, hosts, recordings and transcriptions, storage and live-stream settings, analytics, notifications, subscriptions and webinars (with registration, registrants, payments and participants). It's the same client as the React web SDK.

**Keep the client secret off the device.** An app can't hide a secret. Sign in on your own backend, and give the app only an access token (or just a meeting JWT from `generateJwt`).

```ts
import MeetHour, { MeetHourClient, MeetHourApiError } from 'react-native-meet-hour-sdk';

const client = new MeetHourClient({ accessToken: tokenFromYourBackend });

try {
  const { meetings } = await client.meetings.upcomingMeetings({ limit: 10 });
  const { jwt } = await client.meetings.generateJwt({ meeting_id: meetings[0].meeting_id });
  MeetHour.launchMeetHourView({ room: meetings[0].meeting_id, token: jwt });
} catch (e) {
  if (e instanceof MeetHourApiError) {
    console.warn(e.status, e.code, e.message, e.errors);
  }
}
```

- Options: `baseUrl` (default `https://api.meethour.io`), `apiVersion` (`v1.2`), `timeout` (30 s), `accessToken`, and `refreshToken` + `clientId` + `clientSecret` for one automatic refresh after a 401 (server-side use only).
- Every method is on its group (`client.meetings.cancelMeeting()`) and on the client (`client.cancelMeeting()`). Missing required fields throw `MeetHourValidationError` before anything is sent. API errors throw `MeetHourApiError` (`status`, `code`, `message`, `errors`, `body`), and connection failures throw `MeetHourNetworkError`.
- `weeklyWeekDays` (weekly recurrence) is an array of weekdays, 1 = Sunday … 7 = Saturday.
- The 3.0 static `ApiServices` still works with the same methods. Its calls now throw `MeetHourApiError` (with the API's JSON body in `data` and the method name in `endpoint`; `status` 0 when the API couldn't be reached) instead of logging the error and resolving with `undefined`, so wrap them in `try/catch`.

### Methods

#### `client.auth`

| Method | Endpoint | Required fields |
|---|---|---|
| `login()` | `POST /oauth/token` | `client_id`, `client_secret`, `username`, `password` |
| `refreshToken()` | `POST /oauth/token` | `client_id`, `client_secret`, `refresh_token` |
| `forgotPassword()` | `POST /api/v1.2/forgotpassword` | `client_id`, `client_secret`, `email` |

#### `client.meetings`

| Method | Endpoint | Required fields |
|---|---|---|
| `generateJwt()` | `POST /api/v1.2/getjwt` | `meeting_id` |
| `upcomingMeetings()` | `POST /api/v1.2/meeting/upcomingmeetings` | – |
| `completedMeetings()` | `POST /api/v1.2/meeting/completedmeetings` | – |
| `missedMeetings()` | `POST /api/v1.2/meeting/missedmeetings` | – |
| `personalRoom()` | `POST /api/v1.2/meeting/personalroom` | – |
| `deleteMeeting()` | `POST /api/v1.2/meeting/deletemeeting` | `meeting_id` |
| `removeAttendee()` | `POST /api/v1.2/meeting/removeAttendeeMeeting` | `id` |
| `scheduleMeeting()` | `POST /api/v1.2/meeting/schedulemeeting` | `duration_hr`, `duration_min`, `meeting_date`, `meeting_meridiem`, `meeting_name`, `meeting_time`, `passcode`, `timezone` |
| `editMeeting()` | `POST /api/v1.2/meeting/editmeeting` | `duration_hr`, `duration_min`, `meeting_date`, `meeting_id`, `meeting_meridiem`, `meeting_time`, `timezone` |
| `viewMeeting()` | `POST /api/v1.2/meeting/viewmeeting` | `meeting_id` |
| `archiveMeeting()` | `POST /api/v1.2/meeting/archivemeeting` | `id` |
| `archivedMeetings()` | `POST /api/v1.2/meeting/archivmeetinglist` | – |
| `editPersonalMeeting()` | `POST /api/v1.2/meeting/editpersonal_meeting` | `id`, `meeting_description`, `meeting_id`, `meeting_name`, `meeting_password` |
| `cancelMeeting()` | `POST /api/v1.2/meeting/cancelmeeting` | `meeting_id` |
| `updateOccurrence()` | `POST /api/v1.2/meeting/update-occurrence` | `meeting_date`, `meeting_id`, `meeting_meridiem`, `meeting_time`, `occurrence_id`, `timezone` |
| `deleteOccurrence()` | `POST /api/v1.2/meeting/delete-meeting-occurrence` | – |
| `changeMeetingSubscription()` | `POST /api/v1.2/meeting/changeSubscription` | `meeting_id`, `subscription_id` |
| `addParticipants()` | `POST /api/v1.2/meeting/add-participants-to-meeting` | `meeting_id`, `participants` |

#### `client.account`

| Method | Endpoint | Required fields |
|---|---|---|
| `getUserDetailsFromToken()` | `GET /api/v1.2/userdetails` | – |
| `getDashboard()` | `POST /api/v1.2/customer/dashboard` | – |
| `changePassword()` | `POST /api/v1.2/customer/changepassword` | `connewpwd`, `cpwd`, `newpwd` |
| `editProfile()` | `POST /api/v1.2/customer/editprofile` | `email`, `mobile`, `name` |
| `getUserDetails()` | `POST /api/v1.2/customer/user_details` | – |
| `setThemeMode()` | `POST /api/v1.2/customer/theme_mode` | `theme_mode` |
| `getParallelMeetings()` | `POST /api/v1.2/customer/parallelmeeting` | – |
| `getCurrentSubscriptionFeatures()` | `POST /api/v1.2/customer/currentSubscriptionFeatures` | – |
| `convertToFreeAccount()` | `POST /api/v1.2/customer/convert_to_free_account` | – |
| `getAvailableFeatures()` | `POST /api/v1.2/customer/available_features` | – |
| `deleteAccount()` | `POST /api/v1.2/customer/delete_account` | `email` |
| `saveLanguagePreference()` | `POST /api/v1.2/customer/save_language_preference` | `language` |
| `getLanguages()` | `POST /api/v1.2/customer/getLanguages` | – |
| `saveVoiceClonePreference()` | `POST /api/v1.2/customer/saveVoiceClonepreference` | `voiceClone` |

#### `client.utility`

| Method | Endpoint | Required fields |
|---|---|---|
| `getCountries()` | `POST /api/v1.2/getCountrylist` | – |
| `getTimezones()` | `POST /api/v1.2/getTimezone` | – |

#### `client.contacts`

| Method | Endpoint | Required fields |
|---|---|---|
| `addContact()` | `POST /api/v1.2/customer/addcontact` | `email`, `firstname` |
| `editContact()` | `POST /api/v1.2/customer/editcontact` | `contact_id`, `email`, `firstname` |
| `deleteContact()` | `POST /api/v1.2/customer/deletecontact` | `contact_id` |
| `addGroup()` | `POST /api/v1.2/customer/addgroup` | `name` |
| `editGroup()` | `POST /api/v1.2/customer/editgroup` | `group_id`, `name` |
| `deleteGroup()` | `POST /api/v1.2/customer/deletegroup` | `group_id` |
| `listGroups()` | `POST /api/v1.2/customer/groups` | – |
| `listContacts()` | `POST /api/v1.2/customer/contacts` | – |
| `addContactToGroup()` | `POST /api/v1.2/customer/addcontacttogroup` | `contact_id`, `group_id` |
| `listGroupContacts()` | `POST /api/v1.2/customer/groupcontacts` | `group_id` |
| `searchContacts()` | `POST /api/v1.2/meeting/getContactSearch` | `search_string` |
| `addContactsToGroup()` | `POST /api/v1.2/customer/addmultiplecontactstogroup` | `contact_id`, `group_id` |
| `removeContactsFromGroup()` | `POST /api/v1.2/customer/removemultiplecontactsfromgroup` | `contact_id`, `group_id` |
| `importGroupContacts()` | `POST /api/v1.2/customer/importgroupcontacts` | `group_id` |
| `copyContacts()` | `POST /api/v1.2/customer/copymultiplecontacts` | – |
| `moveContacts()` | `POST /api/v1.2/customer/movemultiplecontacts` | – |
| `assignContacts()` | `POST /api/v1.2/customer/assign_contacts` | – |

#### `client.hosts`

| Method | Endpoint | Required fields |
|---|---|---|
| `addHost()` | `POST /api/v1.2/customer/addhost` | `subscription_id`, `usercontact_id` |
| `editHost()` | `POST /api/v1.2/customer/edithost` | `host_id`, `usercontact_id` |
| `deleteHost()` | `POST /api/v1.2/customer/deletehost` | `host_id` |
| `listHosts()` | `POST /api/v1.2/customer/hosts` | – |
| `listHostPermissions()` | `POST /api/v1.2/customer/hostpermissions` | – |
| `saveHostPermissions()` | `POST /api/v1.2/customer/savehostpermissions` | `host_id` |
| `getHostPermissions()` | `POST /api/v1.2/customer/gethostpermissions` | `host_id` |

#### `client.subscriptions`

| Method | Endpoint | Required fields |
|---|---|---|
| `mySubscription()` | `POST /api/v1.2/subscription/mysubscription` | – |
| `cancelSubscription()` | `POST /api/v1.2/subscription/cancelSubscription` | – |
| `resumeSubscription()` | `POST /api/v1.2/subscription/resumeSubscription` | – |
| `refundPreview()` | `POST /api/v1.2/subscription/refundPreview` | – |
| `pauseSubscription()` | `POST /api/v1.2/subscription/pauseSubscription` | `months` |
| `cancelScheduledChange()` | `POST /api/v1.2/subscription/cancelScheduledChange` | – |
| `updateLicenceQuantity()` | `POST /api/v1.2/subscription/updateLicenceQty` | – |
| `updateSubscription()` | `POST /api/v1.2/subscription/updateSubscription` | – |
| `listUserSubscriptions()` | `POST /api/v1.2/customer/list_user_subcriptions` | – |
| `switchSubscription()` | `POST /api/v1.2/customer/switch-subscription` | `subscription_id` |
| `defaultSubscriptionMeetingInvitation()` | `POST /api/v1.2/customer/default-subscription-meeting-invitation` | `subscription_id` |

#### `client.notifications`

| Method | Endpoint | Required fields |
|---|---|---|
| `saveNotificationSettings()` | `POST /api/v1.2/customer/notifications` | `email_notification`, `participant_notify_email`, `push_notification`, `sms_notification` |
| `notificationCentre()` | `POST /api/v1.2/customer/notification_centre` | – |
| `markNotificationsRead()` | `POST /api/v1.2/customer/notification_centre/read` | `ids` |
| `registerDevice()` | `POST /api/v1.2/customer/notification_centre/device` | `token` |

#### `client.storage`

| Method | Endpoint | Required fields |
|---|---|---|
| `saveLiveStreamSettings()` | `POST /api/v1.2/customer/savelivestreamsettings` | – |
| `saveDefaultLiveStreamSettings()` | `POST /api/v1.2/customer/default_livestream_settings` | – |
| `saveDropboxToken()` | `POST /api/v1.2/customer/savedropboxtoken` | `dropbox_token`, `expires`, `meeting_id`, `refresh_token` |
| `saveOneDriveToken()` | `POST /api/v1.2/customer/saveonedrivetoken` | `expires_in`, `meeting_id`, `onedrive_token`, `refresh_token` |
| `saveDefaultStorage()` | `POST /api/v1.2/customer/save_default_storage` | `default_recording_storage` |
| `oneDriveAuth()` | `POST /api/v1.2/customer/onedriveauth` | `code`, `code_verifier`, `grant_type`, `redirect_uri`, `refresh_token` |
| `logoutCloudProviders()` | `POST /api/v1.2/customer/logoutCloudProviders` | `provider` |

#### `client.recordings`

| Method | Endpoint | Required fields |
|---|---|---|
| `listRecordings()` | `POST /api/v1.2/customer/videorecordinglist` | – |
| `deleteRecording()` | `POST /api/v1.2/customer/deleterecording` | `recording_id` |
| `getRecording()` | `POST /api/v1.2/customer/getsinglerecording` | `recording_id` |
| `listTranscriptions()` | `POST /api/v1.2/customer/transcriptionslist` | – |
| `viewTranscription()` | `POST /api/v1.2/customer/viewtranscription` | `transcription_id` |
| `getTranscriptionQuota()` | `POST /api/v1.2/customer/transcriptionquota` | – |

#### `client.analytics`

| Method | Endpoint | Required fields |
|---|---|---|
| `listAnalytics()` | `POST /api/v1.2/customer/analytics` | – |
| `usageAnalytics()` | `POST /api/v1.2/customer/usage_analytics` | – |
| `meetingAnalytics()` | `POST /api/v1.2/customer/meeting_analytics` | `meeting_id` |
| `meetingFeedback()` | `POST /api/v1.2/customer/meeting_feedback` | – |
| `meetingAnalyticsV13()` | `POST /api/v1.3/customer/meeting_analytics` | `meeting_id` |

#### `client.webinars`

| Method | Endpoint | Required fields |
|---|---|---|
| `scheduleWebinar()` | `POST /api/v1.2/webinar/schedule` | `startAt`, `endAt` |
| `viewWebinar()` | `POST /api/v1.2/webinar/view` | `room` |
| `listWebinars()` | `POST /api/v1.2/webinar/list` | – |
| `deleteWebinar()` | `POST /api/v1.2/webinar/delete` | `room` |
| `webinarToken()` | `POST /api/v1.2/webinar/token` | `room` |
| `createRegistrant()` | `POST /api/v1.2/webinar/registrants/create` | `room`, `email`, `first_name` |
| `listRegistrants()` | `POST /api/v1.2/webinar/registrants/list` | `room` |
| `viewRegistration()` | `POST /api/v1.2/webinar/registration/view` | `room` or `meeting_id` |
| `updateRegistration()` | `POST /api/v1.2/webinar/registration/update` | `room` or `meeting_id`; optional `banner` file |
| `uploadRegistrationMedia()` | `POST /api/v1.2/webinar/registration/media` | `kind`, `file` |
| `viewRegistrant()` | `POST /api/v1.2/webinar/registrants/view` | `registrant_id` or `email` |
| `deleteRegistrants()` | `POST /api/v1.2/webinar/registrants/delete` | `registrant_id`, `email` or `registrant_ids` |
| `resendRegistrantEmail()` | `POST /api/v1.2/webinar/registrants/resend` | `registrant_id` or `email` |
| `importRegistrants()` | `POST /api/v1.2/webinar/registrants/import` | `registrants` and/or `contact_group_id` |
| `exportRegistrants()` | `POST /api/v1.2/webinar/registrants/export` | returns the CSV as a string |
| `listWebinarPayments()` | `POST /api/v1.2/webinar/payments/list` | – |
| `listParticipants()` ¹ | `POST /api/v1.2/webinar/participants/list` | – |
| `addParticipant()` ¹ | `POST /api/v1.2/webinar/participants/add` | `name`, `role` |
| `updateParticipant()` ¹ | `POST /api/v1.2/webinar/participants/update` | `participant_id` or `email` |
| `removeParticipant()` ¹ | `POST /api/v1.2/webinar/participants/remove` | `participant_id` or `email` |

Every webinar method takes the webinar as `room` or `meeting_id`. `scheduleWebinar()` also takes `registration` (the same settings as `updateRegistration()`, without price, reminders and banner) and `notify` (e-mail the people you add; default false). Prices are sent in major units (`19.99`); responses report minor units.

¹ Available once Meet Hour deploys webinar participants (portal PR #1581); until then the API answers 404.

**Files in React Native:** pass `{ uri, name, type }`, as from an image or document picker, in `banner` or `file`. The request is then sent as `multipart/form-data`, with nested fields in bracket notation and booleans as `1`/`0`; without a file it is JSON. React Native's `Blob` can't be built from bytes, so `Uint8Array` / `ArrayBuffer` values work only on the web. An empty list can't be expressed in a form: send it in a call without a file.

```ts
await client.webinars.updateRegistration({
  meeting_id: meetingId,
  mode: 'page',
  capacity: 200,
  price: { amount: 19.99, currency: 'usd' },
  banner: { uri: asset.uri, name: 'banner.jpg', type: 'image/jpeg' },
});
const csv: string = await client.webinars.exportRegistrants({ meeting_id: meetingId });
```

## Development

```bash
npm install
npm run typescript
npm test
npm run prepare   # builds lib/ with react-native-builder-bob
```

`spec/endpoints.json` lists the API's public endpoints, and `src/__tests__/coverage.test.ts` fails if one is missing. `src/__tests__/live.test.ts` calls the real API only when `MEETHOUR_CLIENT_ID`, `MEETHOUR_CLIENT_SECRET`, `MEETHOUR_USERNAME` and `MEETHOUR_PASSWORD` are set.
