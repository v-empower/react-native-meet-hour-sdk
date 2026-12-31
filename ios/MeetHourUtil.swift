import Foundation
import MeetHourSDK

struct MeetHourUtil {
  static func buildConferenceOptions(_ options: NSDictionary) -> MeetHourConferenceOptions {
    return MeetHourConferenceOptions.fromBuilder { (builder) in
      guard let room = options["room"] as? String else {
        fatalError("Room must not be empty")
      }
      
      builder.room = room
      
      builder.serverURL = URL(string: (options["serverUrl"] as? String) ?? "https://meethour.io")
      
      if let userInfo = options["userInfo"] as? NSDictionary {
        let conferenceUserInfo = MeetHourUserInfo()
        
        if let displayName = userInfo["displayName"] as? String {
          conferenceUserInfo.displayName = displayName
        }
        
        if let email = userInfo["email"] as? String {
          conferenceUserInfo.email = email
        }
        
        if let avatar = userInfo["avatar"] as? String {
          conferenceUserInfo.avatar = URL(string: avatar)
        }
        
        builder.userInfo = conferenceUserInfo
      }
      
      if let token = options["token"] as? String {
        builder.token = token
      }

      if let pcode = options["pcode"] as? String {
        builder.pcode = pcode
      }

      // Set built-in config overrides
      if let subject = options["subject"] as? String {
        builder.subject = subject
      }

      if let audioOnly = options["audioOnly"] as? Bool {
        builder.audioOnly = audioOnly
      }

      if let audioMuted = options["audioMuted"] as? Bool {
        builder.audioMuted = audioMuted
      }

      if let videoMuted = options["videoMuted"] as? Bool {
        builder.videoMuted = videoMuted
      }

      if let prejoinPageEnabled = options["prejoinPageEnabled"] as? Bool {
        builder.prejoinPageEnabled = prejoinPageEnabled
      }

      if let brandedURLForInvite = options["brandedURLForInvite"] as? String {
        builder.brandedURLForInvite = brandedURLForInvite
      }

      if let disableInviteFunctions = options["disableInviteFunctions"] as? Bool {
        builder.disableInviteFunctions = disableInviteFunctions
      }

      // Same as Android: every entry is passed to the SDK as a feature flag, with its own type (a number such as
      // `resolution: 720` stays a number; only a JavaScript boolean becomes a boolean).
      if let featureFlags = options["featureFlags"] as? NSDictionary {
        for (key, value) in featureFlags {
          guard let flag = key as? String else { continue }
          if isBoolean(value) {
            builder.setFeatureFlag(flag, withBoolean: (value as? Bool) ?? false)
          } else {
            builder.setFeatureFlag(flag, withValue: value)
          }
        }
      }

      if let welcomePageEnabled = options["welcomePageEnabled"] as? Bool {
        builder.setFeatureFlag("welcomepage.enabled", withBoolean: welcomePageEnabled)
      }

      // Sent as the link's #config.KEY=value, through the conference's config whitelist.
      if let configOverrides = options["configOverrides"] as? NSDictionary {
        for (key, value) in configOverrides {
          guard let name = key as? String else { continue }
          builder.setConfigOverride(name, withValue: value)
        }
      }

      // After configOverrides, so the dedicated option wins over a configOverrides.toolbarButtons.
      if let toolbarButtons = options["toolbarButtons"] as? [String] {
        builder.setToolbarButtons(toolbarButtons)
      }

      // Sent as the link's #interfaceConfig.KEY=value.
      if let interfaceConfigOverrides = options["interfaceConfigOverrides"] as? NSDictionary {
        for (key, value) in interfaceConfigOverrides {
          guard let name = key as? String else { continue }
          builder.setInterfaceConfigOverride(name, withValue: value)
        }
      }

      if let colorScheme = options["colorScheme"] as? [AnyHashable: Any] {
        builder.colorScheme = colorScheme
      }

      // CallKit, for apps that report incoming calls themselves.
      if let callHandle = options["callHandle"] as? String {
        builder.callHandle = callHandle
      }

      if let callUUID = options["callUUID"] as? String, let uuid = UUID(uuidString: callUUID) {
        builder.callUUID = uuid
      }
    }
  }

  /// True for a JavaScript boolean (bridged as a CFBoolean), false for a number, even 0 or 1.
  private static func isBoolean(_ value: Any) -> Bool {
    return CFGetTypeID(value as CFTypeRef) == CFBooleanGetTypeID()
  }
}
