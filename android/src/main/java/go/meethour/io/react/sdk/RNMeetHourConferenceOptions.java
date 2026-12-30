package go.meethour.io.react.sdk;

import android.os.Bundle;
import android.os.Parcel;
import android.os.Parcelable;

import java.net.URL;

public class RNMeetHourConferenceOptions implements Parcelable {
  private URL serverURL;
  private String room;
  private String token;
  private String pcode;
  private Bundle config;
  private Bundle featureFlags;
  private Bundle interfaceConfig;
  private Bundle colorScheme;
  private RNMeetHourUserInfo userInfo;

  public URL getServerURL() {
    return serverURL;
  }

  public String getRoom() {
    return room;
  }

  public String getToken() {
    return token;
  }

  public String getPcode() {
    return pcode;
  }

  public Bundle getFeatureFlags() {
    return featureFlags;
  }

  public RNMeetHourUserInfo getUserInfo() {
    return userInfo;
  }

  public static class Builder {
    private URL serverURL;
    private String room;
    private String token;
    private String pcode;

    private Bundle config;
    private Bundle featureFlags;
    private Bundle interfaceConfig;
    private Bundle colorScheme;

    private RNMeetHourUserInfo userInfo;

    public Builder() {
      config = new Bundle();
      featureFlags = new Bundle();
      interfaceConfig = new Bundle();
    }

    public Builder setServerURL(URL url) {
      this.serverURL = url;

      return this;
    }

    public Builder setRoom(String room) {
      this.room = room;

      return this;
    }

    public Builder setSubject(String subject) {
      setConfigOverride("subject", subject);

      return this;
    }

    public Builder setToken(String token) {
      this.token = token;

      return this;
    }

    public Builder setPcode(String pcode) {
      this.pcode = pcode;

      return this;
    }

    public Builder setAudioMuted(boolean audioMuted) {
      setConfigOverride("startWithAudioMuted", audioMuted);

      return this;
    }

    public Builder setAudioOnly(boolean audioOnly) {
      setConfigOverride("startAudioOnly", audioOnly);

      return this;
    }

    public Builder setVideoMuted(boolean videoMuted) {
      setConfigOverride("startWithVideoMuted", videoMuted);

      return this;
    }

    public Builder setPrejoinPageEnabled(boolean prejoinPageEnabled) {
      setConfigOverride("prejoinPageEnabled", prejoinPageEnabled);

      return this;
    }

     public Builder setBrandedURLForInvite(String brandedURLForInvite) {
       setConfigOverride("brandedURLForInvite", brandedURLForInvite);

       return this;
     }

    public Builder setDisableInviteFunctions(boolean disableInviteFunctions) {
      setConfigOverride("disableInviteFunctions", disableInviteFunctions);

      return this;
    }

    public Builder setFeatureFlag(String flag, boolean value) {
      this.featureFlags.putBoolean(flag, value);

      return this;
    }

    public Builder setFeatureFlag(String flag, String value) {
      this.featureFlags.putString(flag, value);

      return this;
    }

    public Builder setFeatureFlag(String flag, int value) {
      this.featureFlags.putInt(flag, value);

      return this;
    }

    public Builder setUserInfo(RNMeetHourUserInfo userInfo) {
      this.userInfo = userInfo;

      return this;
    }

    public Builder setConfigOverride(String config, String value) {
      this.config.putString(config, value);

      return this;
    }

    public Builder setConfigOverride(String config, int value) {
      this.config.putInt(config, value);

      return this;
    }

    public Builder setConfigOverride(String config, boolean value) {
      this.config.putBoolean(config, value);

      return this;
    }

    public Builder setConfigOverride(String config, Bundle bundle) {
      this.config.putBundle(config, bundle);

      return this;
    }

    public Builder setConfigOverride(String config, String[] list) {
      this.config.putStringArray(config, list);

      return this;
    }

    /** A value from MeetHourOptionsReader: Boolean, Integer, Double, String, ArrayList&lt;String&gt; or Bundle. */
    @SuppressWarnings("unchecked")
    public Builder setConfigOverride(String config, Object value) {
      if (value instanceof Boolean) {
        this.config.putBoolean(config, (Boolean) value);
      } else if (value instanceof Integer) {
        this.config.putInt(config, (Integer) value);
      } else if (value instanceof Double) {
        this.config.putDouble(config, (Double) value);
      } else if (value instanceof String) {
        this.config.putString(config, (String) value);
      } else if (value instanceof java.util.ArrayList) {
        this.config.putStringArrayList(config, (java.util.ArrayList<String>) value);
      } else if (value instanceof Bundle) {
        this.config.putBundle(config, (Bundle) value);
      }

      return this;
    }

    /** Sent like the #interfaceConfig.KEY=value part of a meeting link (Boolean or String). */
    public Builder setInterfaceConfigOverride(String key, Object value) {
      if (value instanceof Boolean) {
        this.interfaceConfig.putBoolean(key, (Boolean) value);
      } else if (value instanceof String) {
        this.interfaceConfig.putString(key, (String) value);
      }

      return this;
    }

    public Builder setColorScheme(Bundle colorScheme) {
      this.colorScheme = colorScheme;

      return this;
    }

    public RNMeetHourConferenceOptions build() {
      RNMeetHourConferenceOptions options = new RNMeetHourConferenceOptions();

      options.serverURL = this.serverURL;
      options.room = this.room;
      options.token = this.token;
      options.pcode = this.pcode;
      options.config = this.config;
      options.featureFlags = this.featureFlags;
      options.interfaceConfig = this.interfaceConfig;
      options.colorScheme = this.colorScheme;
      options.userInfo = this.userInfo;

      return options;
    }
  }

  private RNMeetHourConferenceOptions() {
  }

  private RNMeetHourConferenceOptions(Parcel in) {
    serverURL = (URL) in.readSerializable();
    room = in.readString();
    token = in.readString();
    pcode = in.readString();
    config = in.readBundle();
    featureFlags = in.readBundle();
    userInfo = new RNMeetHourUserInfo(in.readBundle());
    interfaceConfig = in.readBundle();
    colorScheme = in.readBundle();
  }

  Bundle asProps() {
    Bundle props = new Bundle();

    if (!featureFlags.containsKey("pip.enabled")) {
      featureFlags.putBoolean("pip.enabled", true);
    }

    props.putBundle("flags", featureFlags);

    if (colorScheme != null) {
      props.putBundle("colorScheme", colorScheme);
    }

    Bundle urlProps = new Bundle();

    if (room != null && room.contains("://")) {
      urlProps.putString("url", room);
    } else {
      if (serverURL != null) {
        urlProps.putString("serverURL", serverURL.toString());
      }
      if (room != null) {
        urlProps.putString("room", room);
      }
    }

    if (token != null) {
      urlProps.putString("jwt", token);
    }

    if (pcode != null) {
      urlProps.putString("pcode", pcode);
    }

    if (userInfo != null) {
      props.putBundle("userInfo", userInfo.asBundle());
    }

    urlProps.putBundle("config", config);

    // Sent as the link's #interfaceConfig.KEY=value.
    if (interfaceConfig != null && !interfaceConfig.isEmpty()) {
      urlProps.putBundle("interfaceConfig", interfaceConfig);
    }
    props.putBundle("url", urlProps);

    return props;
  }

  public static final Creator<RNMeetHourConferenceOptions> CREATOR = new Creator<RNMeetHourConferenceOptions>() {
    @Override
    public RNMeetHourConferenceOptions createFromParcel(Parcel in) {
      return new RNMeetHourConferenceOptions(in);
    }

    @Override
    public RNMeetHourConferenceOptions[] newArray(int size) {
      return new RNMeetHourConferenceOptions[size];
    }
  };

  @Override
  public void writeToParcel(Parcel dest, int flags) {
    dest.writeSerializable(serverURL);
    dest.writeString(room);
    dest.writeString(token);
    dest.writeString(pcode);
    dest.writeBundle(config);
    dest.writeBundle(featureFlags);
    dest.writeBundle(userInfo != null ? userInfo.asBundle() : new Bundle());
    dest.writeBundle(interfaceConfig);
    dest.writeBundle(colorScheme);
  }

  @Override
  public int describeContents() {
    return 0;
  }
}
