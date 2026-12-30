import type { ComponentType } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface MeetHourUserInfo {
  displayName?: string;
  email?: string;
  avatar?: string;
}

export interface MeetHourConferenceOptions {
  room: string;
  serverUrl?: string;
  userInfo?: MeetHourUserInfo;
  token?: string;
  pcode?: string;
  subject?: string;
  audioOnly?: boolean;
  audioMuted?: boolean;
  prejoinPageEnabled?: boolean;
  brandedURLForInvite?: string;
  videoMuted?: boolean;
  disableInviteFunctions?: boolean;
  /**
   * Feature flags passed to the native SDK, e.g. `{ 'pip.enabled': true, resolution: 720 }`. Android and iOS.
   * Values keep their type: booleans, numbers and strings.
   */
  featureFlags?: { [key: string]: boolean | number | string };
  /** Turns the SDK's welcome page on (same as the `welcomepage.enabled` flag). Off by default. */
  welcomePageEnabled?: boolean;
  /**
   * Config overrides, sent like the `#config.KEY=value` part of a meeting link, so they go through the meeting's
   * config whitelist. The typed options above (audioMuted, prejoinPageEnabled, subject, ...) win over them.
   * Needs the native SDKs 5.0.32 or later.
   */
  configOverrides?: {
    [key: string]:
      boolean | number | string | string[] | { [key: string]: unknown };
  };
  /** The toolbar buttons, in order (`config.toolbarButtons`), e.g. `['microphone', 'camera', 'chat', 'hangup']`. */
  toolbarButtons?: string[];
  /**
   * Interface config overrides, sent like the `#interfaceConfig.KEY=value` part of a meeting link: DISABLE_TOURS,
   * DISABLE_THEME_MODE, DEFAULT_THEME_MODE ('light' | 'dark' | 'system'), DISABLE_HOST_CONTROLS, DISABLE_NOTES,
   * DISABLE_LANGUAGE.
   */
  interfaceConfigOverrides?: { [key: string]: boolean | string };
  /** Colour scheme overrides for the meeting's native UI. */
  colorScheme?: { [key: string]: unknown };
  /** iOS CallKit: the call handle, for apps that report incoming calls themselves. */
  callHandle?: string;
  /** iOS CallKit: the call UUID (a UUID string), for apps that report incoming calls themselves. */
  callUUID?: string;
}

interface MeetHourEvent {
  nativeEvent: {
    error?: string;
    url?: string;
  };
}

export interface MeetHourViewProps {
  options: MeetHourConferenceOptions;
  style?: StyleProp<ViewStyle>;
  onConferenceTerminated?: (e: MeetHourEvent) => void;
  onConferenceJoined?: (e: MeetHourEvent) => void;
  onConferenceWillJoin?: (e: MeetHourEvent) => void;
}

export interface MeetHourType {
  /** Opens the meeting full screen. Resolves when the meeting screen closes. */
  launchMeetHourView: (options: MeetHourConferenceOptions) => Promise<void>;
  /** Same as `launchMeetHourView`. */
  launch: (options: MeetHourConferenceOptions) => Promise<void>;
  hangUp: () => void;
}

export type MeetHourViewType = ComponentType<MeetHourViewProps>;
