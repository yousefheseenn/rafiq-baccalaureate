# تطبيق أندرويد — رفيق البكالوريا

تطبيق بسيط (WebView) بيفتح https://yousefheseenn.github.io/rafiq-baccalaureate/ جوه التطبيق.

- الحزمة: `com.rafiq.baccalaureate`
- أقل إصدار أندرويد مدعوم: 5.0 (API 21)
- البناء: `.github/workflows/build-apk.yml` بيبني `assembleRelease` ويرفع الـAPK في GitHub Release بوسم `apk-<رقم التشغيل>`.
- التوقيع: `android/keystore/rafiq.jks` (alias `rafiq`، كلمة السر `rafiqbac2026`). الملف ده مقصود إنه يبقى في الريبو عشان كل نسخة تتوقّع بنفس المفتاح ويقدر المستخدم يحدّث من غير ما يمسح التطبيق. المفتاح ده للتوزيع المباشر بس (مش Google Play) ومفيهوش أي أسرار، فوجوده في ريبو عام مقبول هنا. لو التطبيق اتحوّل لجوجل بلاي لازم مفتاح جديد محفوظ في مكان آمن.
