ابدأ من هنا — OFAQ Cloudflare

1) اقرأ DEPLOY_CLOUDFLARE_OWNER_DASHBOARD_AR.md.
2) ارفع محتويات ofaq_next إلى جذر مستودع GitHub بعد مراجعة الملفات.
3) لا ترفع private key أو Admin Token.
4) أنشئ Cloudflare D1 وشغّل migration.
5) انشر Cloudflare Worker واربط D1 وStatic Assets وأضف الأسرار.
6) حدّث desktop/config.json وdesktop/public.pem ثم أعد بناء EXE من GitHub Actions.

مهم: لم يعد هذا المسار يستخدم Render. Cloudflare Worker/D1 هو بديل خدمة التراخيص.
