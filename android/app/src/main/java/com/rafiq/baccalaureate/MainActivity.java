package com.rafiq.baccalaureate;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private static final String START_URL = "https://yousefheseenn.github.io/rafiq-baccalaureate/";
    private long lastLoad = 0;
    private static final int REQ_NOTIF = 21;
    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Reminders.ensureChannel(this);
        Reminders.schedule(this);
        NotifSync.schedule(this);
        askNotificationPermission();

        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setBackgroundColor(Color.parseColor("#0f1b3d"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "RafiqNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("https://yousefheseenn.github.io/")) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception ignored) {
                }
                return true;
            }
        });
        loadFresh();
        setContentView(web);
        Updater.check(this);
    }

    /** بيحمّل الصفحة من الشبكة كل مرة (cache-buster)، والملفات الثابتة بتتكاش عادي. */
    private void loadFresh() {
        lastLoad = System.currentTimeMillis();
        web.loadUrl(START_URL + "?open=" + lastLoad);
    }

    @Override
    protected void onResume() {
        super.onResume();
        // لو التطبيق رجع بعد فترة طويلة، نحدّث الصفحة عشان أي تعديل في الموقع يبان
        if (web != null && lastLoad > 0 && System.currentTimeMillis() - lastLoad > 10 * 60 * 1000) {
            loadFresh();
        }
    }

    private void askNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            try {
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
            } catch (Exception ignored) {
            }
        }
    }

    /** الجسر اللي الموقع بينده عليه: RafiqNative.setReminder(h, m) */
    public class Bridge {
        @JavascriptInterface
        public String appVersion() {
            return "1.4";
        }

        @JavascriptInterface
        public boolean notificationsAllowed() {
            if (Build.VERSION.SDK_INT >= 33) {
                return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            }
            return true;
        }

        @JavascriptInterface
        public void requestNotifications() {
            runOnUiThread(new Runnable() {
                public void run() { askNotificationPermission(); }
            });
        }

        @JavascriptInterface
        public String setUser(String uid) {
            NotifSync.setUser(MainActivity.this, uid);
            return "ok";
        }

        @JavascriptInterface
        public String setReminder(int hour, int minute) {
            Reminders.set(MainActivity.this, hour, minute);
            return "ok";
        }

        @JavascriptInterface
        public String clearReminder() {
            Reminders.clear(MainActivity.this);
            return "ok";
        }

        /** بيرجع "18:30" أو "" لو مفيش تذكير. */
        @JavascriptInterface
        public String getReminder() {
            if (!Reminders.isOn(MainActivity.this)) return "";
            int h = Reminders.hour(MainActivity.this);
            int m = Reminders.minute(MainActivity.this);
            return (h < 10 ? "0" + h : "" + h) + ":" + (m < 10 ? "0" + m : "" + m);
        }

        @JavascriptInterface
        public void testNotification() {
            runOnUiThread(new Runnable() {
                public void run() { ReminderReceiver.notifyNow(MainActivity.this); }
            });
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) {
            web.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }
}
