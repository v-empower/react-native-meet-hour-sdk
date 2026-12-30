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

      // Same as Android: every entry is passed to the SDK as a feature flag.
      if let featureFlags = options["featureFlags"] as? NSDictionary {
        for (key, value) in featureFlags {
          guard let flag = key as? String else { continue }
          if let enabled = value as? Bool {
            builder.setFeatureFlag(flag, withBoolean: enabled)
          } else {
            builder.setFeatureFlag(flag, withValue: value)
          }
        }
      }

    }
  }
}
