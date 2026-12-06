package com.rafiq.baccalaureate;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** فحص التحديث من GitHub Releases + تنزيل الـAPK وفتح installer النظام. */
public final class Updater {
    private static final String RELEASES = "https://api.github.com/repos/yousefheseenn/rafiq-baccalaureate/releases";
    private static final Pattern CODE = Pattern.compile("versionCode\\s*[:=]?\\s*(\\d+)", Pattern.CASE_INSENSITIVE);

    private Updater() {}

    public static int installedVersionCode(Context context) {
        try {
            PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= 28) return (int) info.getLongVersionCode();
            return info.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    private static boolean online(Context context) {
        try {
            ConnectivityManager cm = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            NetworkInfo info = cm.getActiveNetworkInfo();
            return info != null && info.isConnected();
        } catch (Exception e) {
            return false;
        }
    }

    /** بيتشغل في الخلفية، ولو لقى نسخة أحدث بيعرض ديالوج. أي فشل بيعدّي بصمت. */
    public static void check(final Activity activity) {
        if (!online(activity)) return;
        new Thread(new Runnable() {
            public void run() {
                try {
                    final String[] found = findNewer(activity);
                    if (found == null) return;
                    activity.runOnUiThread(new Runnable() {
                        public void run() {
                            showDialog(activity, found[0], found[1]);
                        }
                    });
                } catch (Exception ignored) {
                    // نت قطع، rate limit، أو رد مش متوقع: التطبيق بيكمّل عادي
                }
            }
        }).start();
    }

    /** بيرجع [versionName, downloadUrl] لو فيه أحدث، وإلا null. */
    private static String[] findNewer(Context context) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(RELEASES).openConnection();
        connection.setConnectTimeout(8000);
        connection.setReadTimeout(8000);
        connection.setRequestProperty("User-Agent", "RafiqApp");
        connection.setRequestProperty("Accept", "application/vnd.github+json");
        try {
            if (connection.getResponseCode() != 200) return null;
            InputStream in = new BufferedInputStream(connection.getInputStream());
            StringBuilder builder = new StringBuilder();
            byte[] buffer = new byte[8192];
            int read;
            while ((read = in.read(buffer)) > 0) builder.append(new String(buffer, 0, read, "UTF-8"));
            in.close();

            int installed = installedVersionCode(context);
            JSONArray releases = new JSONArray(builder.toString());
            for (int i = 0; i < releases.length(); i++) {
                JSONObject release = releases.getJSONObject(i);
                String body = release.optString("body", "");
                Matcher matcher = CODE.matcher(body);
                if (!matcher.find()) continue;
                int code;
                try {
                    code = Integer.parseInt(matcher.group(1));
                } catch (NumberFormatException e) {
                    continue;
                }
                if (code <= installed) return null;
                JSONArray assets = release.optJSONArray("assets");
                if (assets == null || assets.length() == 0) continue;
                String url = assets.getJSONObject(0).optString("browser_download_url", "");
                if (url.isEmpty()) continue;
                String name = release.optString("name", "");
                Matcher version = Pattern.compile("(\\d+\\.\\d+)").matcher(name);
                return new String[]{version.find() ? version.group(1) : "", url};
            }
            return null;
        } finally {
            connection.disconnect();
        }
    }

    private static void showDialog(final Activity activity, final String version, final String url) {
        if (activity.isFinishing()) return;
        new AlertDialog.Builder(activity)
                .setTitle(activity.getString(R.string.update_title))
                .setMessage(version.isEmpty()
                        ? activity.getString(R.string.update_body_plain)
                        : activity.getString(R.string.update_body, version))
                .setPositiveButton(activity.getString(R.string.update_now), new DialogInterface.OnClickListener() {
                    public void onClick(DialogInterface dialog, int which) {
                        download(activity, url);
                    }
                })
                .setNegativeButton(activity.getString(R.string.update_later), null)
                .show();
    }

    private static void download(final Activity activity, final String url) {
        Toast.makeText(activity, R.string.update_downloading, Toast.LENGTH_SHORT).show();
        new Thread(new Runnable() {
            public void run() {
                File target = UpdateProvider.file(activity);
                try {
                    HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
                    connection.setConnectTimeout(15000);
                    connection.setReadTimeout(30000);
                    connection.setInstanceFollowRedirects(true);
                    connection.setRequestProperty("User-Agent", "RafiqApp");
                    if (connection.getResponseCode() != 200) throw new Exception("http " + connection.getResponseCode());
                    InputStream in = new BufferedInputStream(connection.getInputStream());
                    FileOutputStream out = new FileOutputStream(target);
                    byte[] buffer = new byte[16384];
                    int read;
                    while ((read = in.read(buffer)) > 0) out.write(buffer, 0, read);
                    out.flush();
                    out.close();
                    in.close();
                    connection.disconnect();

                    activity.runOnUiThread(new Runnable() {
                        public void run() {
                            install(activity);
                        }
                    });
                } catch (Exception e) {
                    activity.runOnUiThread(new Runnable() {
                        public void run() {
                            Toast.makeText(activity, R.string.update_failed, Toast.LENGTH_LONG).show();
                        }
                    });
                }
            }
        }).start();
    }

    private static void install(Activity activity) {
        try {
            Uri uri = UpdateProvider.uri();
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            activity.startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(activity, R.string.update_failed, Toast.LENGTH_LONG).show();
        }
    }
}
