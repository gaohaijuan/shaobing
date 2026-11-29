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
            // Firebase starts before the consent form (its four consent types
            // denied until then); the form's answer reaches it through UMP's
            // consent mode in the EEA / UK / Switzerland (studio rule
            // 2026-11-29, baseline item 33).
            GameAnalytics.start(activity, o.optBoolean("analytics", false));
            GameAds.consent(o.optBoolean("ads", false), o.optString("maxAdRating", ""), o.optBoolean("child", true));
        }));
        bridge.addScriptEventListener("game.rewarded", arg -> ui(() -> GameAds.showRewarded(parse(arg).optString("placement", ""))));
        bridge.addScriptEventListener("game.privacy", arg -> ui(GameAds::openPrivacyOptions));
        bridge.addScriptEventListener("game.vibrate", arg -> GameHaptics.vibrate(activity, parse(arg)));
        // Events go through the UI thread like game.consent, so they are
        // handled in the order the scripts sent them: run on the game thread,
        // the events sent right after the age answer overtook the consent
        // (still queued on the UI thread) and were dropped before analytics
        // had started (android-consent-verify: the first tutorial step lost
        // on a Redmi).
        bridge.addScriptEventListener("game.log", arg -> ui(() -> {
            JSONObject o = parse(arg);
            GameAnalytics.log(o.optString("name", ""), o.optJSONObject("params"));
        }));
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
