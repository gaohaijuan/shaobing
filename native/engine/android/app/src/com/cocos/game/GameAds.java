// Ads: Google Mobile Ads (AdMob) rewarded video, with the consent form (UMP)
// asked first where it is required. Called from GameBridge; events are listed
// at the top of assets/scripts/platform/Platform.ts.
//
// Order (game-studio-pipeline 07 sections 2-3): nothing runs before
// game.consent brings the age answer. Then one of two paths:
//   under 18 (child): the consent request is tagged under the age of
//     consent, so no form is shown; the request configuration is child
//     directed with content rated G (never personalised, no advertising
//     ID), read back, and the SDK starts and loads. No consent is needed
//     for these limited requests, so TCF does not gate them.
//   18 or over: the consent form where required; then, only when consent
//     allows requests (and, where GDPR applies, TCF purpose 1 is
//     consented), the configuration (content up to T, no child tag) is
//     set, read back, and the SDK starts and loads.
// The SDK's own start-up provider is removed from the manifest so it cannot
// start earlier. With play-services-ads 25.3 or later, setAgeRestrictedTreatment
// replaces the child-directed tag used here (23.6).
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
    // The player is under 18: child treatment on every request.
    private static boolean child = true;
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
        // 广告位按包来：正式包真实、QA 包测试，由 build.gradle 的 admob_rewarded 给；
        // 没有这个资源时才用脚本传来的（旧包兼容）。
        int res = act.getResources().getIdentifier("admob_rewarded", "string", act.getPackageName());
        if (res != 0) rewardedUnit = act.getString(res);
        else if (ads != null) rewardedUnit = ads.optString("rewarded", "");
    }

    /** game.consent: the age answer. Ads off: drop anything loaded and never
     *  touch the SDK or the consent form. Ads on: the consent form, then the SDK. */
    static void consent(boolean adsAllowed, String rating, boolean childTreatment) {
        allowed = adsAllowed;
        child = childTreatment;
        if (!rating.isEmpty()) maxRating = rating;
        log("AGE eligibility ads=" + adsAllowed + " mode=" + (child ? "child" : "adult") + " rating=" + maxRating);
        // No unit: this build has no ads; the scripts hide the offers.
        if (!allowed || rewardedUnit.isEmpty()) {
            rewarded = null;
            send("game.ads", "{\"ready\":false,\"off\":true,\"privacy\":false}");
            // No consent form runs, so nothing is known about the region:
            // analytics storage stays denied (UMP may have written an
            // earlier answer).
            return;
        }
        ConsentInformation info = UserMessagingPlatform.getConsentInformation(activity);
        // Under 18: tagged under the age of consent, the form is never shown.
        ConsentRequestParameters.Builder pb = new ConsentRequestParameters.Builder().setTagForUnderAgeOfConsent(child);
        qaDebugGeography(info, pb);
        ConsentRequestParameters params = pb.build();
        info.requestConsentInfoUpdate(activity, params,
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, formError -> startSdk(info)),
            requestError -> startSdk(info));
    }

    /** 欧洲同意流程验收（工作室 07）：只有可调试的 QA 包认这些启动参数，正式包没有入口。
     *  adb shell am start -n <包名>/com.cocos.game.AppActivity --ez qa_eea true
     *      [--es qa_device <logcat 里 UMP 打印的测试设备哈希>] [--ez qa_consent_reset true]
     *  模拟器自动算测试设备；真机要带 qa_device。 */
    private static void qaDebugGeography(ConsentInformation info, ConsentRequestParameters.Builder pb) {
        if (!verbose || activity.getIntent() == null) return;
        android.content.Intent it = activity.getIntent();
        if (it.getBooleanExtra("qa_consent_reset", false)) {
            info.reset();
            log("UMP qa reset");
        }
        if (!it.getBooleanExtra("qa_eea", false)) return;
        com.google.android.ump.ConsentDebugSettings.Builder d = new com.google.android.ump.ConsentDebugSettings.Builder(activity)
            .setDebugGeography(com.google.android.ump.ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_EEA);
        String device = it.getStringExtra("qa_device");
        if (device != null && !device.isEmpty()) d.addTestDeviceHashedId(device);
        pb.setConsentDebugSettings(d.build());
        log("UMP qa debug geography EEA device=" + (device == null ? "" : device));
    }

    /** game.privacy: the consent options; a changed answer applies at once. */
    static void openPrivacyOptions() {
        if (!allowed || child) return;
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
        // The form is settled: outside the regions that need it analytics
        // storage is granted; inside, UMP's consent mode already wrote the
        // answer to Firebase.
        if (!child) GameAnalytics.consentSettled(info.getConsentStatus() == ConsentInformation.ConsentStatus.NOT_REQUIRED);
        boolean privacy = !child && privacyRequired(info);
        // Child requests are limited ads and need no consent; adults need the
        // form's leave.
        boolean ok = allowed && (child || (info.canRequestAds() && tcfAllows()));
        log("UMP status=" + info.getConsentStatus() + " canRequestAds=" + info.canRequestAds() + " tcf=" + tcfAllows() + " privacy=" + privacy);
        if (!ok) {
            rewarded = null;
            send("game.ads", "{\"ready\":false,\"off\":true,\"privacy\":" + privacy + "}");
            log("UMP ads_paused");
            return;
        }
        send("game.ads", "{\"ready\":false,\"privacy\":" + privacy + "}");
        MobileAds.setRequestConfiguration(MobileAds.getRequestConfiguration().toBuilder()
            .setTagForChildDirectedTreatment(childTag())
            .setMaxAdContentRating(maxRating).build());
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
        RequestConfiguration c = MobileAds.getRequestConfiguration();
        String rating = c.getMaxAdContentRating();
        boolean ok = maxRating.equals(rating) && c.getTagForChildDirectedTreatment() == childTag();
        if (!ok) log("ADS readback mismatch rating=" + rating + " childTag=" + c.getTagForChildDirectedTreatment());
        return ok;
    }

    private static int childTag() {
        return child ? RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE : RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_FALSE;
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
                    // 视频真正开始播放：脚本据此停掉“没反应”的超时，看多久都不会被判失败。
                    @Override
                    public void onAdShowedFullScreenContent() {
                        send("game.rewarded", "{\"result\":\"showing\"}");
                    }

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
