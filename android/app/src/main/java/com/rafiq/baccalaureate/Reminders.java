package com.rafiq.baccalaureate;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.util.Calendar;

/** جدولة تذكير يومي محلي (بدون سيرفر). */
public final class Reminders {
    public static final String CHANNEL_ID = "rafiq_reminder";
    private static final String PREFS = "rafiq_prefs";
    private static final String KEY_H = "rem_hour";
    private static final String KEY_M = "rem_min";
    private static final String KEY_ON = "rem_on";
    private static final int REQ = 7;

    private Reminders() {}

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static void ensureChannel(Context c) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID,
                    c.getString(R.string.channel_name),
                    NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription(c.getString(R.string.channel_desc));
            nm.createNotificationChannel(ch);
        }
    }

    public static boolean isOn(Context c) { return prefs(c).getBoolean(KEY_ON, false); }
    public static int hour(Context c) { return prefs(c).getInt(KEY_H, 18); }
    public static int minute(Context c) { return prefs(c).getInt(KEY_M, 0); }

    public static void set(Context c, int h, int m) {
        if (h < 0) h = 0;
        if (h > 23) h = 23;
        if (m < 0) m = 0;
        if (m > 59) m = 59;
        prefs(c).edit().putBoolean(KEY_ON, true).putInt(KEY_H, h).putInt(KEY_M, m).apply();
        schedule(c);
    }

    public static void clear(Context c) {
        prefs(c).edit().putBoolean(KEY_ON, false).apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(pending(c));
    }

    private static PendingIntent pending(Context c) {
        Intent i = new Intent(c, ReminderReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, REQ, i, flags);
    }

    /** يجدول التذكير كل يوم على الساعة المحفوظة، ويستمر بعد إعادة تشغيل الموبايل. */
    public static void schedule(Context c) {
        if (!isOn(c)) return;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour(c));
        cal.set(Calendar.MINUTE, minute(c));
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }
        PendingIntent p = pending(c);
        am.cancel(p);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, p);
    }
}
