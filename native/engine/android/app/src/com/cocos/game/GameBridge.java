// The bridge between the game scripts and the Android app. Events and their
// JSON payloads are listed at the top of assets/scripts/platform/Platform.ts.
// Ads live in GameAds (AdMob rewarded video + the consent form), analytics
// in GameAnalytics (Firebase), vibration in GameHaptics.
package com.cocos.game;

import android.app.Activity;

import com.cocos.lib.CocosHelper;
import com.cocos.lib.JsbBridgeWrapper;

import org.json.JSONException;
import org.json.JSONObject;

public final class GameBridge {
    private static Activity activity;

    private GameBridge() {}

    /** Called once from AppActivity.onCreate. Nothing starts here: ads and
     *  analytics wait for game.consent, sent once the age question allows
     *  them (assets/scripts/core/consent.ts). */
    public static void setup(Activity act) {
        activity = act;
        JsbBridgeWrapper bridge = JsbBridgeWrapper.getInstance();
        bridge.addScriptEventListener("game.init", arg -> ui(() -> GameAds.init(activity, parse(arg).optJSONObject("ads"))));
        bridge.addScriptEventListener("game.consent", arg -> ui(() -> {
            JSONObject o = parse(arg);
            // Analytics waits for the consent form where one applies: in the
            // EEA / UK it follows the answer (TCF purpose 1), so GameAds
            // starts it once the form is settled (studio baseline item 33).
            boolean analytics = o.optBoolean("analytics", false);
            if (analytics) GameAnalytics.pending(activity);
            else GameAnalytics.start(activity, false);
            GameAds.consent(o.optBoolean("ads", false), o.optString("maxAdRating", ""), analytics);
        }));
        bridge.addScriptEventListener("game.rewarded", arg -> ui(() -> GameAds.showRewarded(parse(arg).optString("placement", ""))));
        bridge.addScriptEventListener("game.privacy", arg -> ui(GameAds::openPrivacyOptions));
        bridge.addScriptEventListener("game.vibrate", arg -> GameHaptics.vibrate(activity, parse(arg)));
        bridge.addScriptEventListener("game.log", arg -> {
            JSONObject o = parse(arg);
            GameAnalytics.log(o.optString("name", ""), o.optJSONObject("params"));
        });
    }

    private static void ui(Runnable r) {
        activity.runOnUiThread(r);
    }

    /** Answers the scripts, which run on the game thread. */
    static void send(String event, String json) {
        CocosHelper.runOnGameThread(() -> JsbBridgeWrapper.getInstance().dispatchEventToScript(event, json));
    }

    private static JSONObject parse(String arg) {
        try {
            return new JSONObject(arg == null || arg.isEmpty() ? "{}" : arg);
        } catch (JSONException e) {
            return new JSONObject();
        }
    }
}
