package com.rafiq.baccalaureate;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** يستقبل المنبّه اليومي ويطلع الإشعار. */
public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        notifyNow(c);
    }

    public static void notifyNow(Context c) {
        Reminders.ensureChannel(c);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(c, 8, open, flags);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            b = new Notification.Builder(c, Reminders.CHANNEL_ID);
        } else {
            b = new Notification.Builder(c);
        }
        b.setContentTitle(c.getString(R.string.notif_title))
                .setContentText(c.getString(R.string.notif_body))
                .setSmallIcon(R.drawable.ic_stat)
                .setAutoCancel(true)
                .setContentIntent(pi);
        if (Build.VERSION.SDK_INT >= 21) b.setColor(0xFF0D1B3D);
        try {
            nm.notify(1001, b.build());
        } catch (SecurityException ignored) {
            // المستخدم رافض صلاحية الإشعارات
        }
    }
}
