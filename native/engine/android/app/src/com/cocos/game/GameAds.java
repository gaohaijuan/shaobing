// Ads: Google Mobile Ads (AdMob) rewarded video, with the consent form (UMP)
// asked first where it is required. Called from GameBridge; events are listed
// at the top of assets/scripts/platform/Platform.ts.
package com.cocos.game;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;

import androidx.annotation.NonNull;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdapterResponseInfo;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONObject;

final class GameAds {
    private static Activity activity;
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

    /** game.init: remember the unit, ask for consent, then start the SDK. */
    static void start(Activity act, JSONObject ads) {
        activity = act;
        if (ads != null) rewardedUnit = ads.optString("rewarded", "");
        // No unit: this build has no ads; the scripts hide the offers.
        if (rewardedUnit.isEmpty()) {
            send("game.ads", "{\"ready\":false,\"off\":true}");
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
        UserMessagingPlatform.showPrivacyOptionsForm(activity, error -> startSdk(UserMessagingPlatform.getConsentInformation(activity)));
    }

    private static void startSdk(ConsentInformation info) {
        if (!info.canRequestAds()) {
            send("game.ads", "{\"ready\":false}");
            return;
        }
        MobileAds.initialize(activity, status -> load());
    }

    private static void load() {
        if (rewardedUnit.isEmpty() || rewarded != null || rewardedLoading) return;
        rewardedLoading = true;
        RewardedAd.load(activity, rewardedUnit, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(@NonNull RewardedAd ad) {
                rewardedLoading = false;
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
        if (rewarded == null) {
            send("game.rewarded", "{\"result\":\"unavailable\"}");
            load();
            return;
        }
        placement = where;
        earned = false;
        rewarded.show(activity, reward -> earned = true);
    }
}
