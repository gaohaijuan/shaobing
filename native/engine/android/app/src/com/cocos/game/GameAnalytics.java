// Firebase Analytics. Without app/google-services.json the build has no
// Firebase app: every call here then does nothing (and logs nothing).
// Event names and parameters come from the scripts (config/analytics.ts);
// ad revenue is reported from GameAds as Firebase's own ad_impression event.
package com.cocos.game;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.os.Bundle;
import android.util.Log;

import com.google.firebase.FirebaseApp;
import com.google.firebase.analytics.FirebaseAnalytics;

import org.json.JSONObject;

import java.util.EnumMap;
import java.util.Iterator;
import java.util.Map;

final class GameAnalytics {
    private static final String TAG = "GameAnalytics";
    private static FirebaseAnalytics analytics;
    // Debuggable builds print every event to logcat (tag GameAnalytics), with or without Firebase.
    private static boolean verbose;

    private GameAnalytics() {}

    /** game.consent: collection is off in the manifest until an answer
     *  allows it; the data is never used for ads (consent mode: analytics
     *  storage only). Turning it off again stops collection at once. */
    static void start(Activity act, boolean allowed) {
        verbose = (act.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (verbose) Log.d(TAG, "AGE analytics allowed=" + allowed);
        if (!allowed) {
            if (analytics != null) analytics.setAnalyticsCollectionEnabled(false);
            analytics = null;
            return;
        }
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
        } catch (Throwable t) {
            Log.w(TAG, "Firebase did not start: analytics off", t);
            analytics = null;
        }
    }

    /** One event; params hold strings and numbers only. */
    static void log(String name, JSONObject params) {
        if (verbose) Log.d(TAG, "event " + name + " " + params);
        if (analytics == null || name == null || name.isEmpty()) return;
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

    /** One paid ad impression (AdMob's OnPaidEvent), value in currency units. */
    static void adPaid(double value, String currency, String unit, String source, String placement) {
        if (verbose) Log.d(TAG, "ad_impression " + value + " " + currency + " " + placement + " " + source);
        if (analytics == null) return;
        Bundle b = new Bundle();
        b.putString(FirebaseAnalytics.Param.AD_PLATFORM, "admob");
        b.putString(FirebaseAnalytics.Param.AD_FORMAT, "rewarded");
        b.putString(FirebaseAnalytics.Param.AD_UNIT_NAME, unit);
        b.putString(FirebaseAnalytics.Param.AD_SOURCE, source);
        b.putString(FirebaseAnalytics.Param.CURRENCY, currency);
        b.putDouble(FirebaseAnalytics.Param.VALUE, value);
        b.putString("placement", placement);
        analytics.logEvent(FirebaseAnalytics.Event.AD_IMPRESSION, b);
    }
}
