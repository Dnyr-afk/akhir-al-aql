# DroidLab

واجهة ويب عربية قابلة للتثبيت كـ PWA لتشخيص أولي وإدارة ملاحظات صيانة Android من الهاتف.

## التشغيل
- افتح `index.html` عبر GitHub Pages أو أي استضافة static تدعم HTTPS.
- على Android افتح الرابط في Chrome ثم اختر «إضافة إلى الشاشة الرئيسية».
- وصّل جهازًا عبر USB-C OTG عند الحاجة؛ دعم WebUSB يعتمد على المتصفح والجهاز.

## الميزات الحالية
- لوحة عربية RTL بتصميم متجاوب.
- فحص توفر WebUSB والاتصال بالإنترنت.
- إدخال وحفظ بيانات الجهاز محليًا.
- سجل صيانة وتصدير تقرير TXT.
- إرشادات استعادة حساب Google الرسمية.
- PWA مع Service Worker للتشغيل بعد أول تحميل.

## حدود تقنية وأمان
هذه نسخة ويب تشخيصية وليست أداة تفليش أو ADB. المتصفح لا يمنح تطبيق الويب صلاحيات منخفضة المستوى لتنفيذ أوامر النظام أو تثبيت Firmware على هواتف Samsung. لا تتجاوز حماية Google FRP؛ استعد الحساب أو استخدم دعم Samsung مع إثبات الملكية. لا تضع كلمات مرور أو مفاتيح API داخل الواجهة.

## خارطة التطوير
تطبيق Android أصلي لاحقًا باستخدام USB Host API، مع دعم بروتوكولات تشخيص موثقة، وفحوصات آمنة، وتحديثات رسمية فقط. يتطلب ذلك اختبارًا على أجهزة فعلية وتوقيع التطبيق.


## Guided troubleshooting update
The app now includes an interactive Arabic troubleshooting checklist for Google account verification (official recovery only), boot problems, Recovery, Download mode, and USB connection issues. Checklist progress is stored locally and included in the exported TXT service report. This remains an informational PWA: it cannot execute ADB, flash firmware, unlock a device, or bypass FRP.


## Publish with GitHub Pages
A workflow is included at `.github/workflows/droidlab-pages.yml`. From the repository's GitHub Actions tab, select **DroidLab PWA** and choose **Run workflow** on the `main` branch if the initial push did not start it automatically. The workflow validates the JavaScript and PWA files, enables Pages where repository permissions allow, and deploys the contents of this folder. The site URL appears in the successful deployment's environment details.
