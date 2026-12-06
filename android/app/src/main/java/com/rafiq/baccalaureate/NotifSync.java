package com.rafiq.baccalaureate;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

/** مزامنة إشعارات الحساب من site_notifications كل ربع ساعة، بدون Firebase. */
public final class NotifSync {
    private static final int REQ = 11;
    private static final long EVERY = 15L * 60L * 1000L;

    private NotifSync() {}

    public static SharedPreferences prefs(Context c) {
        return Reminders.prefs(c);
    }

    public static String user(Context c) {
        String u = prefs(c).getString("uid", "");
        return u == null ? "" : u;
    }

    public static void setUser(Context c, String uid) {
        if (uid == null) uid = "";
        prefs(c).edit().putString("uid", uid.trim()).apply();
        if (uid.trim().length() > 0) schedule(c);
    }

    public static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            am.setInexactRepeating(AlarmManager.RTC_WAKEUP,
                    System.currentTimeMillis() + EVERY, EVERY, pending(c));
        } catch (Exception ignored) {
        }
    }

    static PendingIntent pending(Context c) {
        Intent i = new Intent(c, NotifSyncReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, REQ, i, flags);
    }
}
