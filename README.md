# React Native Meet Hour SDK.

Meet Hour Example project for React Native with APIs

[Meet Hour - HD Quality free video conference solution](https://meethour.io)
Meet Hour offers HD video conference solution with End to End Encrypted and many other features such as lobby mode, Donor box & Click&Pledge Connect for fundraising, Video call recording, Youtube Live Stream etc.

### Install

NPM package: https://www.npmjs.com/package/react-native-meet-hour-sdk

Version 3.1.0 (with `MeetHourClient`) is on the `master` branch. Until it is published on npm, install it from GitHub:

```bash
npm install github:v-empower/react-native-meet-hour-sdk#master
```

Once 3.1.0 is on npm, use `npm install react-native-meet-hour-sdk@^3.1.0`. Then install the peer dependencies in
`package.json` (`peerDependencies`) and run `cd ios && pod install`.

### Example project

https://github.com/v-empower/MeetHour-Web-MobileSDKs/tree/master/Mobile/ReactNative

1. Sign up at meethour.io for the Developer plan or higher. The free trial is 2 days without a card, or 5 days if you
   add a card.
2. In the dashboard, open Developers and copy your Client ID, Client Secret and API key into a token backend, for
   example the Node.js example (`Web/Javascript/NodeJS`, its `.env`). The app itself holds no secret.
3. Run the app, open Settings, enter the token backend URL (for example `http://localhost:3000/api` on the iOS
   simulator, `http://10.0.2.2:3000/api` on the Android emulator) and tap Save & connect.
4. Schedule a meeting, then join it.

```bash
cd Mobile/ReactNative/MeetHourSDKTest
npm install
cd ios && pod install && cd ..
npm run android   # or: npm run ios
```

![Meet Hour React Native example](https://raw.githubusercontent.com/v-empower/react-native-meet-hour-sdk/master/screenshot.png)


## Requirements

- The conference view needs the React Native versions supported by the native Meet Hour SDKs (Android `meet-hour-sdk`, iOS `MeetHourSDK`); they're unchanged in this release. The REST client is plain TypeScript with no native code, so it works wherever the SDK runs. Development and CI use the latest React Native (0.89) and React (19.3).
- Node 22 or newer to build.

## Conference view

You can join a meeting in two ways:

- **Mode 1, native controller:** `MeetHour.launchMeetHourView(options)` (or its alias `MeetHour.launch(options)`) opens the meeting full screen on top of your app. The promise resolves once the meeting ends and the screen is dismissed. On iOS it is presented from the top-most view controller, so your app doesn't need a navigation controller as its root. It rejects if a meeting is already open or `room` is empty. Recommended on Android if you need screen sharing.
- **Mode 2, React Native view:** render `<MeetHourView options={...} />` inside your own screen.

`MeetHour.hangUp()` makes the local participant leave the current meeting. `featureFlags` (for example `{ 'pip.enabled': true }`) are passed to the native SDK on Android and iOS in both modes.

### Usage

Get the access token from your own backend (see [REST API client](#rest-api-client)): don't ship the client secret in the app.

```jsx
import MeetHour, { MeetHourView, MeetHourClient } from 'react-native-meet-hour-sdk';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const client = new MeetHourClient({ accessToken: 'ACCESS_TOKEN_FROM_YOUR_BACKEND' });

async function prepareMeeting() {
  const scheduled = await client.meetings.scheduleMeeting({
    meeting_name: 'Quick Meeting',
    passcode: '123456',
    meeting_date: '23-02-2027', // DD-MM-YYYY, a future date
    meeting_time: '11:30',
    meeting_meridiem: 'AM',
    duration_hr: 1,
    duration_min: 0,
    timezone: 'Asia/Kolkata',
    instructions: 'Team call',
    options: ['ALLOW_GUEST', 'JOIN_ANYTIME'],
  });
  const { meeting_id, pcode } = scheduled.data;
  const { jwt } = await client.meetings.generateJwt({ meeting_id });

  return {
    room: meeting_id,
    token: jwt, // JWT for this participant
    pcode, // meeting password, from scheduleMeeting or viewMeeting
    audioMuted: false,
    videoMuted: false,
    prejoinPageEnabled: false,
    brandedURLForInvite: 'https://your.branded.url',
    disableInviteFunctions: true,
    userInfo: { displayName: 'Jane Doe', email: 'jane@example.com' },
    featureFlags: { 'pip.enabled': true },
  };
}

export default function App() {
  const [options, setOptions] = useState(null);

  const start = async (asView) => {
    try {
      const conferenceOptions = await prepareMeeting();

      if (asView) {
        // Mode 2: MeetHour as a React Native view
        setOptions(conferenceOptions);
      } else {
        // Mode 1: MeetHour on top of the app. Resolves when the meeting screen closes.
        await MeetHour.launchMeetHourView(conferenceOptions);
      }
    } catch (error) {
      Alert.alert('Meet Hour', String(error?.message ?? error));
    }
  };

  if (options) {
    return (
      <MeetHourView
        style={styles.meeting}
        options={options}
        onConferenceTerminated={() => setOptions(null)}
        onConferenceJoined={(e) => console.log(e.nativeEvent)}
        onConferenceWillJoin={(e) => console.log(e.nativeEvent)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={() => start(false)} style={styles.button}>
        <Text style={styles.buttonText}>Start MeetHour on top of the app</Text>
      </Pressable>
      <Pressable onPress={() => start(true)} style={styles.button}>
        <Text style={styles.buttonText}>Start MeetHour as a React Native view</Text>
      </Pressable>
      {Platform.OS === 'android' && (
        <Text>Use the first button on Android if you need screen sharing.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  button: {
    width: '80%',
    height: 50,
    marginVertical: 10,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4f6790',
  },
  buttonText: { fontSize: 17, fontWeight: 'bold', color: '#fff' },
  meeting: { flex: 1 },
});
```

See [Options](#options) for every conference option.

### iOS install

1.) This library uses Swift code, so make sure that you have created the `Objective-C bridging header file`.

If not, open your project in Xcode and create an empty Swift file.

Xcode will ask if you wish to create the bridging header file, please choose yes.

For more information check [Create Objective-C bridging header file](https://developer.apple.com/documentation/swift/imported_c_and_objective-c_apis/importing_objective-c_into_swift).

2.) No `AppDelegate` changes are needed for mode 1: `launchMeetHourView` presents the meeting from the top-most view controller, so a tab bar, a plain view controller or an open modal as the root all work. (Earlier versions asked you to wrap the root in a `UINavigationController`; you can remove that.)

3.) Add the camera, microphone and calendar permissions (and the keys below) to your `Info.plist`

```xml
<key>NSCameraUsageDescription</key>
<string>Camera Permission</string>
<key>NSMicrophoneUsageDescription</key>
<string>Microphone Permission</string>
<key>NSCalendarUsageDescription</key>
<string>Calendar Permission</string>
<key>GADApplicationIdentifier</key>
	<string>ca-app-pub-3940256099942544~1458002511</string>
	<key>SKAdNetworkItems</key>
	<array>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>cstr6suwn9.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>4fzdc2evr5.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>2fnua5tdw4.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>ydx93a7ass.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>p78axxw29g.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>v72qych5uu.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>ludvb6z3bs.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>cp8zw746q7.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>3sh42y64q3.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>c6k4g5qg8m.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>s39g8k73mm.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>3qy4746246.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>f38h382jlk.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>hs6bdukanm.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>mlmmfzh3r3.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>v4nxqhlyqp.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>wzmmz9fp6w.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>su67r6k2v3.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>yclnxrl5pm.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>t38b2kh725.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>7ug5zh24hu.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>gta9lk7p23.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>vutu7akeur.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>y5ghdn5j9k.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>v9wttpbfk9.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>n38lu8286q.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>47vhws6wlr.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>kbd757ywx3.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>9t245vhmpl.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>a2p9lx4jpn.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>22mmun2rn5.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>44jx6755aq.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>k674qkevps.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>4468km3ulz.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>2u9pt9hc89.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>8s468mfl3y.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>klf5c3l5u5.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>ppxm28t8ap.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>kbmxgpxpgc.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>uw77j35x4d.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>578prtvx9j.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>4dzt52r2t5.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>tl55sbb4fm.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>c3frkrj4fj.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>e5fvkxwrpn.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>8c4e2ghe7u.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>3rd42ekr43.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>97r2b46745.skadnetwork</string>
	</dict>
	<dict>
		<key>SKAdNetworkIdentifier</key>
		<string>3qcr597p9d.skadnetwork</string>
	</dict>
	</array>
```

4.) Set the iOS deployment target in your Podfile (`platform :ios, '15.1'`) and in Xcode to `15.1` or above (the Meet Hour iOS framework needs iOS 15.1).

5.) In Xcode, under `Build settings` set `Enable Bitcode` to `No` and `Always Embed Swift Standard Libraries` to `Yes`.

6.) In Xcode, under `Signing & Capabilities` add the capability `Background Modes` and check `Voice over IP`. Otherwise, it won't work well in background.

7.) Clean your project and run `npx pod-install`.

### Android install

1.) Add the Meet Hour Maven repository. On current React Native (Gradle 8, `settings.gradle` with `dependencyResolutionManagement`), add it there; on older projects add it to `allprojects.repositories` in `android/build.gradle`. `jcenter()` is shut down: use `google()` and `mavenCentral()`.

```groovy
// android/settings.gradle (or allprojects { repositories { ... } } in android/build.gradle)
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven { url "https://www.jitpack.io" }
        maven { url "https://repo.meethour.io/maven/releases/" } // <---- Add this line
    }
}
```

The SDK pulls in `go.meethour.io.react:meet-hour-sdk:5.0.27` from that repository. No `bundleAssetName` / `getBundleAssetName` changes are needed: keep React Native's defaults.

2.) In the `<application>` section of `android/app/src/main/AndroidManifest.xml`, add (ONLY required for mode 1. If you're using mode 2, skip this step)

```xml
<activity
    android:configChanges="keyboard|keyboardHidden|orientation|screenLayout|screenSize|smallestScreenSize"
    android:launchMode="singleTask"
    android:resizeableActivity="true"
    android:supportsPictureInPicture="true"
    android:windowSoftInputMode="adjustResize"
    android:name="go.meethour.io.react.sdk.MeetHourActivityExtended">
</activity>
```

3.) And set your minSdkVersion to be at least 24.

```groovy
buildscript {
    ext {
        minSdkVersion = 24 // <-- this line
        compileSdkVersion = 35
        targetSdkVersion = 35
    }
    ...
}
```

4.) Turn off backup (`android:allowBackup="false"`) in `AndroidManifest.xml`. The `tools:replace` on the WebView file provider needs the `tools` namespace on `<manifest>`.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  xmlns:tools="http://schemas.android.com/tools"
  package="com.sdktest">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
      android:name=".MainApplication"
      android:label="@string/app_name"
      android:icon="@mipmap/ic_launcher"
      android:roundIcon="@mipmap/ic_launcher_round"
      android:allowBackup="false" <-- this line
      android:theme="@style/AppTheme">
      <activity
        android:name=".MainActivity"
        android:label="@string/app_name"
        android:configChanges="keyboard|keyboardHidden|orientation|screenSize|uiMode"
        android:launchMode="singleTask"
        android:windowSoftInputMode="adjustResize">
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
      </activity>
      <provider
        android:name="com.reactnativecommunity.webview.RNCWebViewFileProvider"
        android:authorities="${applicationId}.fileprovider"
        android:enabled="false"
        android:exported="true"
        tools:replace="android:authorities,android:exported">
      </provider>
    </application>
</manifest>
```

### Options

| key           | Data type | Default             | Description                                                                                                     |
| ------------ | --------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| room         | string    | required            | Room name (meeting ID)                                                                                        |
| serverUrl    | string    | https://meethour.io | Valid server URL                                                                                                |
| token        | string    | ""                  | JWT token  
| pcode        | string    | ""                  | Password of meeting to be passed dynamically                                                                    |
| subject      | string    | ""                  | Conference subject (will change the global subject for all participants)                                        |
| audioOnly    | boolean   | false               | Controls whether the participant will join the conference in audio-only mode (no video is sent or recieved)     |
| audioMuted   | boolean   | false               | Controls whether the participant will join the conference with the microphone muted                             |
| videoMuted   | boolean   | false               | Controls whether the participant will join the conference with the camera muted                                 |
| prejoinPageEnabled   | boolean   | true        |  Make it true to Skip PrejoinPage  
| brandedURLForInvite   | string   | ''        |  Provide your branded URL 
| disableInviteFunctions | boolean   | true      |  To disable invite functions in Mobile SDK 
| userInfo     | object    | {}                  | Object that contains information about the participant starting the meeting. See [UserInfo](#userinfo)          |
| featureFlags | object    | {}                  | Feature flags passed to the native SDK on Android and iOS, e.g. `{ 'pip.enabled': true }`.                      |

### UserInfo

| key         | Data type | Description                   |
| ----------- | --------- | ----------------------------- |
| displayName | string    | Name shown in the meeting     |
| email       | string    | Participant's e-mail          |
| avatar      | string    | URL of the participant's avatar |

### Troubleshooting

If your having problems with `duplicate_classes` errors, try exclude them from the react-native-meet-hour-sdk project implementation with the following code:

```groovy
implementation(project(':react-native-meet-hour-sdk')) {
  
      // Un-comment below if using hermes
//    exclude group: 'com.facebook',module:'hermes'

      // Un-comment any packages below that you have added to your project to prevent `duplicate_classes` errors
//     exclude group: 'com.facebook.react',module:'react-native-locale-detector'
//     exclude group: 'com.facebook.react',module:'react-native-vector-icons'
//     exclude group: 'com.facebook.react',module:'react-native-async-storage'
//     exclude group: 'com.facebook.react',module:'react-native-community_netinfo'
//     exclude group: 'com.facebook.react',module:'react-native-svg'
//     exclude group: 'com.facebook.react', module:'react-native-gesture-handler'
//     exclude group: 'com.facebook.react',module:'react-native-fetch-blob'
//     exclude group: 'com.facebook.react',module:'react-native-webview'
//     exclude group: 'com.facebook.react',module:'react-native-linear-gradient'
//     exclude group: 'com.facebook.react',module:'react-native-sound'
//     exclude group: 'com.facebook.react',module:'react-native-add-calendar-event'
}
```

If you are having problems -> Suggestion: add 'tools:replace="android:exported"' to <provider> element at AndroidManifest.xml to override.

Please add the below code in manifest.xml

```
    <provider
        android:name="com.reactnativecommunity.webview.RNCWebViewFileProvider"
        android:authorities="${applicationId}.fileprovider"
        android:enabled="false"
        android:exported="true"
        tools:replace="android:authorities,android:exported">
    </provider>
```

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

### Full HD / Ultra HD video

`ScheduleMeetingType` and `EditMeetingType` take an optional `video_quality`: `'1080'` (Full HD), `'2160'` (Ultra HD / 4K), `'auto'`, or `''` to use the account's Config Settings. Leave it out on edit to keep the saved value. Full HD / Ultra HD need the meeting owner's plan (Developer, Webinar, Enterprise or Enterprise Self Host) or exclusive access from Meet Hour; otherwise the API answers code `1151` (an unknown value answers `1152`). `GenerateJwtType.config.customResolution` also accepts `1080` and `2160`.

```ts
// Schedule a meeting in Full HD
const meeting = await ApiServices.scheduleMeeting(token, {
    meeting_name: 'Product demo',
    passcode: '123456',
    meeting_date: '15-01-2027',
    meeting_time: '10:00',
    meeting_meridiem: 'AM',
    timezone: 'America/New_York',
    video_quality: '1080', // '2160' = Ultra HD, 'auto', or '' = the account's Config Settings
});
if (meeting.code === 1151) {
    // The plan does not include Full HD / Ultra HD
}

// customResolution 1080 / 2160: a starting quality and ceiling, not a lock (720, 480, 360 or 240 still lock).
// The mobile apps receive Full HD but never send it, and do not use Ultra HD.
const { jwt } = await ApiServices.generateJwt(token, {
    meeting_id: meeting.data.meeting_id,
    config: { customResolution: 1080 },
});
```

In the meeting, Ultra HD is used only in one-to-one calls and Full HD for up to two videos at once; the quality steps down automatically on hot or slow devices, on cameras that cannot capture it and on slow connections. The mobile apps receive Full HD but never send it.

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
| `archiveMeeting()` | `POST /api/v1.2/meeting/archivemeeting` | `id` or `meeting_id` |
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
| `listParticipants()` | `POST /api/v1.2/webinar/participants/list` | – |
| `addParticipant()` | `POST /api/v1.2/webinar/participants/add` | `name`, `role` |
| `updateParticipant()` | `POST /api/v1.2/webinar/participants/update` | `participant_id` or `email` |
| `removeParticipant()` | `POST /api/v1.2/webinar/participants/remove` | `participant_id` or `email` |

Every webinar method takes the webinar as `room` or `meeting_id`. `scheduleWebinar()` also takes `registration` (the same settings as `updateRegistration()`, without price, reminders and banner) and `notify` (e-mail the people you add; default false). Prices are sent in major units (`19.99`); responses report minor units.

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
