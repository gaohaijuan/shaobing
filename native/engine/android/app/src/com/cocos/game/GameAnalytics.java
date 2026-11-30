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
import com.google.firebase.crashlytics.FirebaseCrashlytics;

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
     *  allows it, and the four consent types default to denied there. It
     *  starts here, before the consent form runs (studio rule 2026-11-29:
     *  Firebase first, then UMP, which writes its answer into Firebase's
     *  consent mode in the EEA / UK / Switzerland). Turning it off again
     *  stops collection at once and refuses every kind of storage. */
    static void start(Activity act, boolean allowed) {
        verbose = (act.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (verbose) Log.d(TAG, "AGE analytics allowed=" + allowed);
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
            crashReports(act, false);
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
            analytics.setAnalyticsCollectionEnabled(true);
            crashReports(act, true);
        } catch (Throwable t) {
            Log.w(TAG, "Firebase did not start: analytics off", t);
            analytics = null;
        }
    }

    /** Crash reports follow the same answer as analytics (studio 08, rule 33):
     *  off in the manifest; on once allowed. When not allowed (under 18, or
     *  withdrawn) reports waiting on the device are deleted, not kept for
     *  later, so nothing from a child's session is ever sent. */
    private static void crashReports(Activity act, boolean on) {
        try {
            if (FirebaseApp.getApps(act).isEmpty()) return;
            FirebaseCrashlytics c = FirebaseCrashlytics.getInstance();
            c.setCrashlyticsCollectionEnabled(on);
            if (!on) c.deleteUnsentReports();
            if (verbose) Log.d(TAG, "AGE crashlytics enabled=" + on);
        } catch (Throwable t) {
            Log.w(TAG, "Crashlytics switch failed", t);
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

    /** The consent form is settled. Where it did not need asking (outside
     *  the EEA / UK / Switzerland) analytics storage is granted here, ad
     *  storage never; where it did, UMP's consent mode has written the
     *  player's answer and nothing is granted here. */
    static void consentSettled(boolean formNotRequired) {
        if (verbose) Log.d(TAG, "UMP analytics formNotRequired=" + formNotRequired);
        if (analytics == null || !formNotRequired) return;
        Map<FirebaseAnalytics.ConsentType, FirebaseAnalytics.ConsentStatus> consent = new EnumMap<>(FirebaseAnalytics.ConsentType.class);
        consent.put(FirebaseAnalytics.ConsentType.ANALYTICS_STORAGE, FirebaseAnalytics.ConsentStatus.GRANTED);
        consent.put(FirebaseAnalytics.ConsentType.AD_STORAGE, FirebaseAnalytics.ConsentStatus.DENIED);
        consent.put(FirebaseAnalytics.ConsentType.AD_USER_DATA, FirebaseAnalytics.ConsentStatus.DENIED);
        consent.put(FirebaseAnalytics.ConsentType.AD_PERSONALIZATION, FirebaseAnalytics.ConsentStatus.DENIED);
        analytics.setConsent(consent);
    }

    /** One paid ad impression (AdMob's OnPaidEvent): logcat only, for checks
     *  on debuggable builds; Firebase gets it from the AdMob link. */
    static void adPaid(double value, String currency, String unit, String source, String placement) {
        if (verbose) Log.d(TAG, "ad_impression " + value + " " + currency + " " + placement + " " + source);
    }
}
