package go.meethour.io.react.sdk;

import android.os.Bundle;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.ReadableType;

import java.util.ArrayList;

/**
 * Reads the options both ways of joining take (MeetHour.launch() and &lt;MeetHourView&gt;) that are maps or
 * typed values: featureFlags, welcomePageEnabled, configOverrides, toolbarButtons, interfaceConfigOverrides
 * and colorScheme. Each value keeps its JavaScript type: a flag such as {@code resolution: 720} is a number,
 * not a boolean (reading every flag with getBoolean threw on those).
 */
final class MeetHourOptionsReader {

  /** Where the values go: the native SDK's builder (launch) or this package's own (view). */
  interface Target {
    void featureFlag(String key, boolean value);

    void featureFlag(String key, String value);

    void featureFlag(String key, int value);

    /** Boolean, Integer, Double, String, ArrayList&lt;String&gt; or Bundle. */
    void configOverride(String key, Object value);

    /** Boolean or String. */
    void interfaceConfigOverride(String key, Object value);

    void colorScheme(Bundle colorScheme);
  }

  private MeetHourOptionsReader() {
  }

  static void apply(ReadableMap options, Target target) {
    if (options.hasKey("featureFlags") && options.getType("featureFlags") == ReadableType.Map) {
      ReadableMap flags = options.getMap("featureFlags");
      ReadableMapKeySetIterator iterator = flags.keySetIterator();

      while (iterator.hasNextKey()) {
        String key = iterator.nextKey();

        switch (flags.getType(key)) {
          case Boolean:
            target.featureFlag(key, flags.getBoolean(key));
            break;
          case Number:
            double number = flags.getDouble(key);
            if (number == Math.rint(number) && Math.abs(number) <= Integer.MAX_VALUE) {
              target.featureFlag(key, (int) number);
            } else {
              target.featureFlag(key, String.valueOf(number));
            }
            break;
          case String:
            target.featureFlag(key, flags.getString(key));
            break;
          default:
            break;
        }
      }
    }

    if (options.hasKey("welcomePageEnabled") && options.getType("welcomePageEnabled") == ReadableType.Boolean) {
      target.featureFlag("welcomepage.enabled", options.getBoolean("welcomePageEnabled"));
    }

    if (options.hasKey("configOverrides") && options.getType("configOverrides") == ReadableType.Map) {
      ReadableMap overrides = options.getMap("configOverrides");
      ReadableMapKeySetIterator iterator = overrides.keySetIterator();

      while (iterator.hasNextKey()) {
        String key = iterator.nextKey();
        Object value = valueOf(overrides, key);

        if (value != null) {
          target.configOverride(key, value);
        }
      }
    }

    // After configOverrides, so the dedicated option wins over a configOverrides.toolbarButtons.
    if (options.hasKey("toolbarButtons") && options.getType("toolbarButtons") == ReadableType.Array) {
      target.configOverride("toolbarButtons", stringsOf(options.getArray("toolbarButtons")));
    }

    if (options.hasKey("interfaceConfigOverrides")
        && options.getType("interfaceConfigOverrides") == ReadableType.Map) {
      ReadableMap overrides = options.getMap("interfaceConfigOverrides");
      ReadableMapKeySetIterator iterator = overrides.keySetIterator();

      while (iterator.hasNextKey()) {
        String key = iterator.nextKey();

        if (overrides.getType(key) == ReadableType.Boolean) {
          target.interfaceConfigOverride(key, overrides.getBoolean(key));
        } else if (overrides.getType(key) == ReadableType.String) {
          target.interfaceConfigOverride(key, overrides.getString(key));
        }
      }
    }

    if (options.hasKey("colorScheme") && options.getType("colorScheme") == ReadableType.Map) {
      target.colorScheme(Arguments.toBundle(options.getMap("colorScheme")));
    }
  }

  private static Object valueOf(ReadableMap map, String key) {
    switch (map.getType(key)) {
      case Boolean:
        return map.getBoolean(key);
      case Number:
        double number = map.getDouble(key);
        if (number == Math.rint(number) && Math.abs(number) <= Integer.MAX_VALUE) {
          return (int) number;
        }
        return number;
      case String:
        return map.getString(key);
      case Array:
        return stringsOf(map.getArray(key));
      case Map:
        return Arguments.toBundle(map.getMap(key));
      default:
        return null;
    }
  }

  private static ArrayList<String> stringsOf(ReadableArray array) {
    ArrayList<String> values = new ArrayList<>();

    for (int i = 0; i < array.size(); i++) {
      if (array.getType(i) == ReadableType.String) {
        values.add(array.getString(i));
      }
    }

    return values;
  }
}
