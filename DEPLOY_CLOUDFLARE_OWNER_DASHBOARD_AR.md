# نشر لوحة مالك OFAQ على Cloudflare

## المكونات
- Cloudflare Workers: تشغيل API التفعيل وإدارة التراخيص.
- Cloudflare D1: حفظ بيانات التراخيص فقط (لا توجد بيانات موظفين/رواتب).
- Worker Static Assets: استضافة واجهة لوحة المالك على نفس العنوان.
- لا نستخدم Render أو Express أو SQLite على Cloudflare.

## 1) تجهيز D1
من لوحة Cloudflare:
1. افتح Workers & Pages > D1 SQL Database.
2. Create database باسم `ofaq-licenses`.
3. افتح قاعدة البيانات > Console.
4. انسخ محتوى `cloudflare/migrations/0001_create_licenses.sql` وشغّله.
5. انسخ Database ID من صفحة قاعدة البيانات.

## 2) تجهيز مفاتيح التوقيع
1. افتح `cloudflare/keygen.html` محليًا في متصفح حديث عبر HTTPS أو localhost. عند فتحه كملف محلي قد تمنع بعض المتصفحات WebCrypto؛ إذا حدث ذلك استخدم صفحة مؤقتة محلية آمنة أو أداة WebCrypto على localhost.
2. اضغط توليد زوج مفاتيح RSA.
3. احفظ المفتاح العام في `desktop/public.pem` (بما في ذلك BEGIN/END).
4. في Cloudflare Worker > Settings > Variables and Secrets:
   - Variable `OFAQ_PUBLIC_KEY`: الصق المفتاح العام كاملًا.
   - Secret `OFAQ_PRIVATE_KEY_B64`: الصق قيمة Base64 الخاصة.
   - Secret `OFAQ_ADMIN_TOKEN`: أنشئ كلمة سر طويلة وفريدة (32+ حرفًا) واحفظها في مدير كلمات مرور.
لا تضع المفتاح الخاص أو Admin Token في GitHub.

## 3) ربط Worker بقاعدة D1
1. عدّل `cloudflare/wrangler.toml` واستبدل `REPLACE_WITH_D1_DATABASE_ID` بالـ Database ID.
2. انشر Worker من Cloudflare Dashboard > Workers & Pages > Create > Worker، وارفع مجلد `cloudflare` عبر Wrangler/CLI أو Git integration.
3. اربط D1 binding باسم `DB` إلى قاعدة `ofaq-licenses`.
4. اربط Static Assets من مجلد `cloudflare/public` باسم binding `ASSETS`.
5. اضبط Compatibility Date حسب تاريخ إنشاء المشروع.

## 4) ربط تطبيق Windows
بعد النشر، خذ عنوان Worker مثل `https://ofaq-license-service.<account>.workers.dev`.
- `desktop/config.json`:
  `{ "licenseApiUrl": "https://YOUR-WORKER.workers.dev" }`
- تأكد أن `desktop/public.pem` هو نفس المفتاح العام في Worker.
- ارفع التغييرات إلى GitHub وأعد تشغيل GitHub Actions لبناء EXE متصل بالخدمة.

## 5) اختبار
- افتح `/health` ويجب أن ترى `ok: true`.
- افتح جذر عنوان Worker لتظهر لوحة OFAQ.
- أدخل Admin Token ثم أنشئ ترخيصًا تجريبيًا.
- فعّل الكود على جهاز الاختبار فقط. اختبر رفض جهاز آخر، الإيقاف، وإعادة الربط.

## تنبيه أمني
- لا تنشر لوحة الإدارة علنًا دون Admin Token قوي. أضف لاحقًا Cloudflare Access أو MFA.
- لا تضع الأسرار في GitHub.
- احتفظ بنسخة احتياطية آمنة للمفتاح الخاص؛ فقدانه يمنع إصدار/تجديد رموز متوافقة مع النسخ المثبتة.
- لا توزع النسخة الحالية على عملاء حقيقيين حتى تنجح اختبارات التفعيل والإيقاف على أجهزة فعلية.
- مفاتيح API لا ينبغي تخزينها في Worker variables العادية؛ استخدم Secrets للمفتاح الخاص ورمز الإدارة.
