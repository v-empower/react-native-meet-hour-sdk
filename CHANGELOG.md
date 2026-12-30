# Changelog

## 3.1.0 - 2026-12-22

### Added
- Native SDKs: iOS `MeetHourSDK/ReactNative` 5.0.31 (CocoaPods), Android `meet-hour-sdk` 5.0.27.
- `MeetHourClient`: all 114 public endpoints of the Meet Hour API v1.2, grouped as `auth`, `account`, `contacts`, `hosts`, `meetings`, `recordings`, `storage`, `analytics`, `notifications`, `subscriptions`, `webinars` and `utility`, and also available directly on the client. It's the same client as the React web SDK 2.1. New endpoints include hosts, groups and bulk contacts, cancel meeting and recurring occurrences, add participants, transcriptions, analytics (v1.2 and v1.3), usage analytics, meeting feedback, notification centre, subscription management and webinars.
- Webinar registration (portal PR #1576): `viewRegistration`, `updateRegistration`, `uploadRegistrationMedia`, `viewRegistrant`, `deleteRegistrants`, `resendRegistrantEmail`, `importRegistrants`, `exportRegistrants` (returns the CSV as a string) and `listWebinarPayments`; `scheduleWebinar` takes `registration` and `notify`. Typed settings: `WebinarRegistrationSettings`, `WebinarRegistrationQuestion`, `WebinarLanding`, `WebinarPrice` (major units), `WebinarReminderOffset`, `WebinarRegistrantInput`.
- Webinar participants (`listParticipants`, `addParticipant`, `updateParticipant`, `removeParticipant`, portal PR #1581).
- File uploads: `{ uri, name, type }` in `banner` / `file` sends the request as `multipart/form-data`; otherwise JSON.
- Per-instance base URL, API version, timeout and tokens. One automatic token refresh after a 401.
- `MeetHourApiError`, `MeetHourValidationError` (missing required fields, checked before sending) and `MeetHourNetworkError`.
- `presentation_mode`, `share_audio`, `share_video` (`0 | 1`, optional) on schedule, edit and edit-personal meeting requests (portal PR #1563; an older server ignores them).
- `login`/`refreshToken` reject when the response has no `access_token` (wrong credentials come back as HTTP 200 with `error: invalid_grant`). `getTimezones`/`getCountries` send the bearer token. Bulk add/remove contacts to a group send `contact_id` as a list.
- The request types and endpoint table list no visitors-mode meeting fields: the API no longer offers `enable_visitors_mode`, `visitors_toggle_mode` or `visitors_auto_promote` on schedule/edit meeting (portal PR #1579) and ignores them if sent; webinar audience settings are unchanged.
- `launch()` (alias of `launchMeetHourView`) and `brandedURLForInvite` on the types, which also export `MeetHourConferenceOptions`, `MeetHourUserInfo`, `MeetHourViewProps` and `MeetHourType`.
- Typed request interfaces for every endpoint. Unit tests, a coverage test against `spec/endpoints.json` and an opt-in live test.

### Changed
- Built with the latest toolchain: TypeScript 6, Jest 30, react-native-builder-bob 0.44, React Native 0.89 and React 19.3 for development. The REST client has no native code, so the supported React Native versions are still the ones the native SDKs support.
- `weeklyWeekDays` in `ScheduleMeetingType`/`EditMeetingType` is `number[]`, as the API requires. Code that passed a single number must wrap it in an array.
- `package-lock.json` is the lock file, and the stale `yarn.lock` is removed.
- The 3.0 static `ApiServices` throws `MeetHourApiError` (with `data`, the API's JSON body, and `endpoint`) instead of logging the error and resolving with `undefined`; requests use `https://api.meethour.io` and `completedMeetings` calls `meeting/completedmeetings`. Callers that checked for `undefined` need a `try/catch`.
- Podspec minimum iOS version 15.1 (the Meet Hour iOS framework needs it).

### Fixed
- iOS: `featureFlags` are passed to the native SDK, as on Android, for `launchMeetHourView`/`launch` and `<MeetHourView>`.
- iOS: `launchMeetHourView` presents the meeting full screen from the top-most view controller instead of assuming a navigation-controller root (which crashed apps with a tab bar or plain root on close). Closing dismisses it and clears it, so the next launch works; it rejects when a meeting is already open or `room` is empty.
- README: free trial length, iOS 15.1, current Android setup.

### Not changed
- The native SDK versions.
