// Vibration for game moments. The scripts send how long and how strong
// (assets/scripts/config/audio.ts VIBRATION); nothing is decided here but
// which of the two the phone's motor can do.
package com.cocos.game;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

import org.json.JSONObject;

final class GameHaptics {
    private GameHaptics() {}

    /** {"ms", "amp"}: a motor with amplitude control plays `ms` at `amp`
     *  (1-255). {"coarseMs"}: one without it plays that long at its only
     *  strength; short pulses cannot be felt on those. */
    static void vibrate(Context context, JSONObject o) {
        Vibrator v = vibrator(context);
        if (v == null || !v.hasVibrator()) return;
        boolean fine = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && v.hasAmplitudeControl();
        long ms = fine ? o.optLong("ms", 0) : o.optLong("coarseMs", 0);
        if (ms <= 0) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            int amp = fine ? Math.max(1, Math.min(255, o.optInt("amp", 255))) : VibrationEffect.DEFAULT_AMPLITUDE;
            v.vibrate(VibrationEffect.createOneShot(ms, amp));
        } else {
            v.vibrate(ms);
        }
    }

    private static Vibrator vibrator(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager m = (VibratorManager) context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return m == null ? null : m.getDefaultVibrator();
        }
        return (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
    }
}
