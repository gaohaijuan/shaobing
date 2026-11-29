// Firebase Analytics. Without app/google-services.json the build has no
// Firebase app: every call here then does nothing (and logs nothing).
// Event names and parameters come from the scripts (config/analytics.ts).
// Ad revenue: once AdMob is linked to the Firebase project (impression-level
// ad revenue on), the SDK logs ad_impression with its value by itself;
// logging it here as well would count every impression twice (studio
// 08-analytics-firebase), so paid events only go to logcat.
package com.cocos.game;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.os.Bundle;
import android.util.Log;

import com.google.firebase.FirebaseApp;
import com.google.firebase.analytics.FirebaseAnalytics;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

final class GameAnalytics {
    private static final String TAG = "GameAnalytics";
    private static FirebaseAnalytics analytics;
    // Debuggable builds print every event to logcat (tag GameAnalytics), with or without Firebase.
    private static boolean verbose;
    // Between the scripts allowing analytics and the consent form being
    // settled: events wait here, in memory only, then go or are dropped.
    private static final int HOLD_MAX = 100;
    private static List<Object[]> held = null;

    private GameAnalytics() {}

    /** Analytics is allowed by the scripts; the consent form decides next. */
    static void pending(Activity act) {
        verbose = (act.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (analytics == null && held == null) held = new ArrayList<>();
    }

    /** game.consent: collection is off in the manifest until an answer
     *  allows it; the data is never used for ads (consent mode: analytics
     *  storage only). Turning it off again stops collection at once. */
    static void start(Activity act, boolean allowed) {
        verbose = (act.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (verbose) Log.d(TAG, "AGE analytics allowed=" + allowed);
        List<Object[]> waiting = held;
        held = null;
        if (!allowed) {
            if (analytics != null) {
                // Withdrawn (the player's switch, or the consent answer):
                // stop at once and refuse every kind of storage.
                Map<FirebaseAnalytics.ConsentType, FirebaseAnalytics.ConsentStatus> none = new EnumMap<>(FirebaseAnalytics.ConsentType.class);
                for (FirebaseAnalytics.ConsentType t : FirebaseAnalytics.ConsentType.values()) none.put(t, FirebaseAnalytics.ConsentStatus.DENIED);
                analytics.setConsent(none);
                analytics.setAnalyticsCollectionEnabled(false);
            }
            analytics = null;
            return;
        }
        if (analytics != null) return;
        try {
            // Null when google-services.json was not in the build.
            if (FirebaseApp.initializeApp(act) == null && FirebaseApp.getApps(act).isEmpty()) {
                Log.w(TAG, "No Firebase app (google-services.json missing): analytics off");
                return;
            }
            analytics = FirebaseAnalytics.getInstance(act);
            Map<FirebaseAnalytics.ConsentType, FirebaseAnalytics.ConsentStatus> consent = new EnumMap<>(FirebaseAnalytics.ConsentType.class);
            consent.put(FirebaseAnalytics.ConsentType.ANALYTICS_STORAGE, FirebaseAnalytics.ConsentStatus.GRANTED);
            consent.put(FirebaseAnalytics.ConsentType.AD_STORAGE, FirebaseAnalytics.ConsentStatus.DENIED);
            consent.put(FirebaseAnalytics.ConsentType.AD_USER_DATA, FirebaseAnalytics.ConsentStatus.DENIED);
            consent.put(FirebaseAnalytics.ConsentType.AD_PERSONALIZATION, FirebaseAnalytics.ConsentStatus.DENIED);
            analytics.setConsent(consent);
            analytics.setAnalyticsCollectionEnabled(true);
            if (waiting != null) for (Object[] e : waiting) log((String) e[0], (JSONObject) e[1]);
        } catch (Throwable t) {
            Log.w(TAG, "Firebase did not start: analytics off", t);
            analytics = null;
        }
    }

    /** One event; params hold strings and numbers only. */
    static void log(String name, JSONObject params) {
        if (verbose) Log.d(TAG, "event " + name + " " + params);
        if (name == null || name.isEmpty()) return;
        if (analytics == null) {
            if (held != null && held.size() < HOLD_MAX) held.add(new Object[] { name, params });
            return;
        }
        Bundle b = new Bundle();
        if (params != null) {
            for (Iterator<String> it = params.keys(); it.hasNext();) {
                String key = it.next();
                Object v = params.opt(key);
                if (v instanceof Integer || v instanceof Long) b.putLong(key, ((Number) v).longValue());
                else if (v instanceof Number) b.putDouble(key, ((Number) v).doubleValue());
                else if (v != null) b.putString(key, String.valueOf(v));
            }
        }
        analytics.logEvent(name, b);
    }

    /** One paid ad impression (AdMob's OnPaidEvent): logcat only, for checks
     *  on debuggable builds; Firebase gets it from the AdMob link. */
    static void adPaid(double value, String currency, String unit, String source, String placement) {
        if (verbose) Log.d(TAG, "ad_impression " + value + " " + currency + " " + placement + " " + source);
    }
}
