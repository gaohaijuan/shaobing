// Ads: Google Mobile Ads (AdMob) rewarded video, with the consent form (UMP)
// asked first where it is required. Called from GameBridge; events are listed
// at the top of assets/scripts/platform/Platform.ts.
//
// Order (game-studio-pipeline 07): nothing runs before game.consent says the
// age answer allows ads (adults only in this game). Then the consent form
// where required; then, only when consent allows requests (and, where GDPR
// applies, TCF purpose 1 is consented), the request configuration is set,
// read back, and the SDK starts and loads. The SDK's own start-up provider
// is removed from the manifest so it cannot start earlier.
package com.cocos.game;

import android.app.Activity;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.os.Handler;
import android.os.Looper;
import android.preference.PreferenceManager;
import android.util.Log;

import androidx.annotation.NonNull;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdapterResponseInfo;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONObject;

final class GameAds {
    private static final String TAG = "GameAds";
    private static Activity activity;
    // The age answer allows ads, and the highest content rating it allows.
    private static boolean allowed;
    // The scripts allow analytics (age, the player's switch); whether it
    // runs also depends on the consent form's answer where one applies.
    private static boolean analyticsWanted;
    private static String maxRating = RequestConfiguration.MAX_AD_CONTENT_RATING_T;
    private static boolean sdkStarted;
    private static boolean verbose;
    private static String rewardedUnit = "";
    private static RewardedAd rewarded;
    private static boolean rewardedLoading;
    private static boolean earned;
    // Where the video now playing was asked for (analytics).
    private static String placement = "";
    // Seconds before a failed load is tried again: doubles from the first to
    // the cap, back to the first after a success. Fill is low before and
    // just after release, and loads fail offline.
    private static final int RETRY_FIRST = 15;
    private static final int RETRY_MAX = 300;
    private static int retry = RETRY_FIRST;
    private static final Handler main = new Handler(Looper.getMainLooper());

    private GameAds() {}

    private static void send(String event, String json) {
        GameBridge.send(event, json);
    }

    /** game.init: remember the unit; nothing starts until game.consent. */
    static void init(Activity act, JSONObject ads) {
        activity = act;
        verbose = (act.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (ads != null) rewardedUnit = ads.optString("rewarded", "");
    }

    /** game.consent: the age answer. Ads off: drop anything loaded and never
     *  touch the SDK or the consent form. Ads on: the consent form, then the SDK. */
    static void consent(boolean adsAllowed, String rating, boolean analytics) {
        allowed = adsAllowed;
        analyticsWanted = analytics;
        if (!rating.isEmpty()) maxRating = rating;
        log("AGE eligibility ads=" + adsAllowed);
        // No unit: this build has no ads; the scripts hide the offers.
        if (!allowed || rewardedUnit.isEmpty()) {
            rewarded = null;
            send("game.ads", "{\"ready\":false,\"off\":true,\"privacy\":false}");
            // No consent form is shown: an earlier answer (TCF) still counts.
            GameAnalytics.start(activity, analyticsWanted && tcfAllows());
            return;
        }
        ConsentInformation info = UserMessagingPlatform.getConsentInformation(activity);
        ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
        info.requestConsentInfoUpdate(activity, params,
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, formError -> startSdk(info)),
            requestError -> startSdk(info));
    }

    /** game.privacy: the consent options; a changed answer applies at once. */
    static void openPrivacyOptions() {
        if (!allowed) return;
        UserMessagingPlatform.showPrivacyOptionsForm(activity, error -> startSdk(UserMessagingPlatform.getConsentInformation(activity)));
    }

    private static boolean privacyRequired(ConsentInformation info) {
        return info.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    // Where GDPR applies, TCF purpose 1 (store and access information on a
    // device) must be consented before the SDK starts.
    private static boolean tcfAllows() {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(activity);
        if (prefs.getInt("IABTCF_gdprApplies", 0) != 1) return true;
        String purposes = prefs.getString("IABTCF_PurposeConsents", "");
        return purposes.length() > 0 && purposes.charAt(0) == '1';
    }

    private static void startSdk(ConsentInformation info) {
        // The form is settled: analytics follows its answer, ads or not.
        GameAnalytics.start(activity, analyticsWanted && tcfAllows());
        boolean privacy = privacyRequired(info);
        boolean ok = allowed && info.canRequestAds() && tcfAllows();
        log("UMP status=" + info.getConsentStatus() + " canRequestAds=" + info.canRequestAds() + " tcf=" + tcfAllows() + " privacy=" + privacy);
        if (!ok) {
            rewarded = null;
            send("game.ads", "{\"ready\":false,\"off\":true,\"privacy\":" + privacy + "}");
            log("UMP ads_paused");
            return;
        }
        send("game.ads", "{\"ready\":false,\"privacy\":" + privacy + "}");
        MobileAds.setRequestConfiguration(MobileAds.getRequestConfiguration().toBuilder().setMaxAdContentRating(maxRating).build());
        if (!configOk()) return;
        if (sdkStarted) {
            load();
            return;
        }
        sdkStarted = true;
        MobileAds.initialize(activity, status -> {
            log("ADS sdk_ready readback=" + configOk());
            load();
        });
    }

    // The request configuration as the SDK holds it: anything else, no ads.
    private static boolean configOk() {
        String rating = MobileAds.getRequestConfiguration().getMaxAdContentRating();
        boolean ok = maxRating.equals(rating);
        if (!ok) log("ADS readback mismatch rating=" + rating);
        return ok;
    }

    private static void log(String line) {
        if (verbose) Log.d(TAG, line);
    }

    private static void load() {
        if (!allowed || rewardedUnit.isEmpty() || rewarded != null || rewardedLoading) return;
        if (!configOk()) return;
        rewardedLoading = true;
        RewardedAd.load(activity, rewardedUnit, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(@NonNull RewardedAd ad) {
                rewardedLoading = false;
                // The answer changed while it loaded: drop it.
                if (!allowed) return;
                rewarded = ad;
                retry = RETRY_FIRST;
                ad.setOnPaidEventListener(value -> {
                    AdapterResponseInfo from = ad.getResponseInfo().getLoadedAdapterResponseInfo();
                    GameAnalytics.adPaid(value.getValueMicros() / 1_000_000.0, value.getCurrencyCode(), ad.getAdUnitId(),
                        from == null ? "" : from.getAdSourceName(), placement);
                });
                ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                    @Override
                    public void onAdDismissedFullScreenContent() {
                        done(earned ? "done" : "skipped");
                    }

                    @Override
                    public void onAdFailedToShowFullScreenContent(@NonNull AdError error) {
                        done("unavailable");
                    }
                });
                send("game.ads", "{\"ready\":true}");
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError error) {
                rewardedLoading = false;
                rewarded = null;
                send("game.ads", "{\"ready\":false}");
                int wait = retry;
                retry = Math.min(RETRY_MAX, retry * 2);
                main.postDelayed(GameAds::load, wait * 1000L);
            }
        });
    }

    // The video is over one way or another: answer, then load the next one.
    private static void done(String result) {
        send("game.rewarded", "{\"result\":\"" + result + "\"}");
        rewarded = null;
        send("game.ads", "{\"ready\":false}");
        load();
    }

    /** game.rewarded: play the loaded video, or say there is none. */
    static void showRewarded(String where) {
        if (!allowed || rewarded == null) {
            send("game.rewarded", "{\"result\":\"unavailable\"}");
            load();
            return;
        }
        placement = where;
        earned = false;
        rewarded.show(activity, reward -> earned = true);
    }
}
