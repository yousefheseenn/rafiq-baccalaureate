package com.rafiq.baccalaureate;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** بيقرأ إشعارات الحساب من Supabase ويعرضها كإشعارات أندرويد. */
public class NotifSyncReceiver extends BroadcastReceiver {
    private static final String BASE =
            "https://rwnpsdfqanojmwwcanpp.supabase.co/rest/v1/site_notifications";
    private static final String KEY = "sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6";

    @Override
    public void onReceive(final Context ctx, Intent intent) {
        final PendingResult pr = goAsync();
        new Thread(new Runnable() {
            public void run() {
                try {
                    fetch(ctx);
                } catch (Exception ignored) {
                } finally {
                    try {
                        pr.finish();
                    } catch (Exception ignored) {
                    }
                }
            }
        }).start();
    }

    private void fetch(Context ctx) throws Exception {
        SharedPreferences p = NotifSync.prefs(ctx);
        String uid = NotifSync.user(ctx);
        if (uid.length() == 0) return;
        long lastId = p.getLong("last_note_id", 0L);
        String url = BASE + "?select=id,title,body&user_id=eq." + uid
                + "&id=gt." + lastId + "&order=id.asc&limit=5";
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setRequestProperty("apikey", KEY);
        c.setRequestProperty("Authorization", "Bearer " + KEY);
        c.setConnectTimeout(15000);
        c.setReadTimeout(15000);
        int code = c.getResponseCode();
        if (code != 200) {
            c.disconnect();
            return;
        }
        InputStream in = c.getInputStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        in.close();
        c.disconnect();
        JSONArray arr = new JSONArray(bo.toString("UTF-8"));
        long maxId = lastId;
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.getJSONObject(i);
            long id = o.optLong("id", 0L);
            if (id > maxId) maxId = id;
            String title = o.optString("title", "إشعار جديد");
            String body = o.optString("body", "");
            post(ctx, title, body, (int) (id % 100000L));
        }
        if (maxId > lastId) p.edit().putLong("last_note_id", maxId).apply();
    }

    private void post(Context ctx, String title, String body, int id) {
        NotificationManager nm =
                (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Reminders.ensureChannel(ctx);
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(ctx, id, open, flags);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            b = new Notification.Builder(ctx, Reminders.CHANNEL_ID);
        } else {
            b = new Notification.Builder(ctx);
        }
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(body)
                .setAutoCancel(true)
                .setContentIntent(pi);
        nm.notify(id, b.build());
    }
}
