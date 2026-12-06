# تطبيق أندرويد — رفيق البكالوريا

تطبيق بسيط (WebView) بيفتح https://yousefheseenn.github.io/rafiq-baccalaureate/ جوه التطبيق.

- الحزمة: `com.rafiq.baccalaureate`
- أقل إصدار أندرويد مدعوم: 5.0 (API 21)
- البناء: `.github/workflows/build-apk.yml` بيبني `assembleRelease` ويرفع الـAPK في GitHub Release بوسم `apk-<رقم التشغيل>`.
- التوقيع: `android/keystore/rafiq.jks` (alias `rafiq`، كلمة السر `rafiqbac2026`). الملف ده مقصود إنه يبقى في الريبو عشان كل نسخة تتوقّع بنفس المفتاح ويقدر المستخدم يحدّث من غير ما يمسح التطبيق. المفتاح ده للتوزيع المباشر بس (مش Google Play) ومفيهوش أي أسرار، فوجوده في ريبو عام مقبول هنا. لو التطبيق اتحوّل لجوجل بلاي لازم مفتاح جديد محفوظ في مكان آمن.

## الإشعارات (v1.1)

التطبيق بيطلع **إشعار محلي** يومي، من غير أي سيرفر ومن غير أي مكتبة خارجية:

- `Reminders.java` — بينشئ قناة `rafiq_reminder` ويجدول منبّه يومي بـ`AlarmManager`
  (الساعة محفوظة في `rafiq_prefs`)، ويستمر لو التطبيق مقفول.
- `ReminderReceiver.java` — بيستقبل المنبّه ويطلع الإشعار.
- `BootReceiver.java` — بيعيد الجدولة بعد إعادة تشغيل الموبايل أو تحديث التطبيق.
- النصوص في `app/src/main/res/values/strings.xml` (`notif_title`, `notif_body`,
  `channel_name`) — التعديل من هناك بس.
- الصلاحية `POST_NOTIFICATIONS` بتتطلب أول ما التطبيق يفتح على أندرويد ١٣+.

الجسر بين الموقع والتطبيق (`window.RafiqNative`):

```js
RafiqNative.setReminder(18, 30);   // يظبط التذكير اليومي ٦:٣٠ م
RafiqNative.clearReminder();        // يوقف التذكير
RafiqNative.getReminder();          // "18:30" أو ""
RafiqNative.testNotification();     // إشعار فوري للتجربة
RafiqNative.notificationsAllowed(); // true/false
RafiqNative.requestNotifications(); // يطلب الصلاحية تاني
RafiqNative.appVersion();           // "1.1"
```

الزرار جوه الموقع: صفحة «الإعدادات» ← «إشعارات التطبيق» (بيظهر بس جوه التطبيق).

push حقيقي من السيرفر لكل الطلاب (رسايل من الأدمن) محتاج Firebase/FCM ومفتاح
سيرفر، وده مش متعمول هنا.

## التحديث من جوه التطبيق (v1.2)

- أول ما التطبيق يفتح بيسأل GitHub Releases (`/releases`)، ويقرأ `versionCode` من
  وصف النسخة (سطر `versionCode: N` اللي الـworkflow بيكتبه).
- لو النسخة اللي على GitHub أحدث من المثبتة، بيطلع ديالوج «فيه نسخة جديدة» فيه
  زرار «تحديث». مفيش تحميل ولا تثبيت من غير ما يدوس.
- التحميل بيحصل في الخلفية لـ`cacheDir/update.apk`، وبعدها `UpdateProvider`
  (ContentProvider بسيط، من غير مكتبات) بيدي installer النظام قراءة الملف بس.
- أي فشل (مفيش نت، rate limit، رد غير متوقع) بيتعدّى بصمت والتطبيق بيفتح عادي.
- الصفحة بتتحمّل كل مرة بـcache-buster (`?open=<time>`)، فاللي يتغير في الموقع
  بيبان فورًا، والملفات الثابتة (app.js/app.css) بتفضل متكاشة.
