# Changelog

## 3.1.0 - 2026-12-31

### Added
- Native SDKs 5.0.32: iOS `MeetHourSDK/ReactNative` 5.0.32 (CocoaPods), Android
  `go.meethour.io.react:meet-hour-sdk-react-native` 5.0.32, a new artifact for React Native apps.
- Conference options `configOverrides` (sent like `#config.KEY=value`, through the meeting's config whitelist),
  `toolbarButtons`, `interfaceConfigOverrides`, `welcomePageEnabled`, `colorScheme`, and on iOS `callHandle` / `callUUID`.
  Android and iOS, `MeetHour.launch()` and `<MeetHourView>`.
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
- Feature flags keep their type: `{ resolution: 720 }` is passed as a number. Android read every flag as a boolean and
  threw on anything else.
- The meeting opens on React Native 0.85 (Expo SDK 56), not only 0.84.1. iOS: MeetHourSDK.framework
  5.0.31 stopped at launch on 0.85+ (`Symbol not found: facebook::react::EventEmitter::EventEmitter(...)`); those
  symbols came from Google Mobile Ads' views, which 5.0.32 no longer contains. Android: the SDK brought its own builds
  of react-native-screens, -svg, -safe-area-context and the other peer modules, whose native code needed 0.84.1;
  `meet-hour-sdk-react-native` leaves them to your app, which autolinks its own.
- The meeting uses your app's builds of the peer modules on both platforms: on Android its React instance registers
  your app's autolinked packages (without them Reanimated/Worklets reported "Native part of Worklets doesn't seem to
  be initialized"), and on iOS it registers your app's generated Fabric components (the SDK's own list named
  component classes that newer react-native-screens versions don't have).
- Android: opening a meeting no longer crashes with `NoSuchFieldError: ... WebRTCModuleOptions.cameraEnumerator`. The
  Android SDK 5.0.27 that 3.0.47 used was published against the WebRTC build of 5.0.25, which lacks the fields 5.0.27
  sets; 5.0.32 is published with its own.
- iOS: `GADApplicationIdentifier` is no longer required in `Info.plist` (the SDK used to stop the app at launch without
  it): Google Mobile Ads is not part of the SDK any more.
- iOS: MeetHourSDK.framework no longer carries a second copy of classes your app generates itself
  (`RCTAppDependencyProvider`, `RCTThirdPartyComponentsProvider`, `Native*SpecBase` of the peer modules, ...), which the
  Objective-C runtime reported as "implemented in both".
- Android: no manifest merger failure on react-native-webview's file provider (the SDK declared it `exported="true"`),
  so the `<provider ... tools:replace>` entry is not needed any more.
- Android: `android/build.gradle` no longer uses `jcenter()`, which Gradle 9 removed, and sets its `namespace`.
- `<MeetHourView>`: "Go back" on the pre-join screen (and leaving before the meeting connects) now ends the meeting
  with `onConferenceTerminated`, as leaving a joined meeting does, instead of leaving a blank view.
- iOS: `featureFlags` are passed to the native SDK, as on Android, for `launchMeetHourView`/`launch` and `<MeetHourView>`.
- iOS: `launchMeetHourView` presents the meeting full screen from the top-most view controller instead of assuming a navigation-controller root (which crashed apps with a tab bar or plain root on close). Closing dismisses it and clears it, so the next launch works; it rejects when a meeting is already open or `room` is empty.
- README: free trial length, iOS 15.1, current Android setup.

### Upgrading from 3.0.x
- Android: remove what you added so the SDK's copies of the peer modules didn't clash with yours:
  `platforms: { android: null }` overrides in `react-native.config.js`, `exclude group: 'com.facebook.react'` on the
  SDK, `pickFirst` rules for `libreact_codegen_*.so`, and any `resolutionStrategy.force` of `meet-hour-sdk`.
- iOS: remove `GADApplicationIdentifier` / `SKAdNetworkItems` from `Info.plist` unless your app uses AdMob itself.
- Install the `peerDependencies` at exactly the listed versions.
- `react-native-add-calendar-event` is no longer a peer dependency: the SDK brings its own copy (its Android build script
  calls `jcenter()`, which Gradle 9 removed). Uninstall it unless your app uses it itself; if it does, keep it and leave
  the SDK's Android copy out with `configurations.configureEach { exclude group: 'com.facebook.react', module:
  'react-native-add-calendar-event' }` in `android/app/build.gradle` (see the README).
