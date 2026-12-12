# إثمار — موقع المبادرة وبوابة الأعضاء

الموقع الرسمي لمبادرة إثمار للتوعية المالية (برنامج الشراكة الطلابية، جامعة الملك سعود):
الموقع العام، وصفحات «المتميّزون» الشهرية مع شهادات التكريم، وبوابة الأعضاء.

- الموقع: https://ethmarspp.vercel.app
- البوابة وقاعدة البيانات: [docs/portal.md](docs/portal.md)
- قواعد التعديل المشتركة مع Lovable: [AGENTS.md](AGENTS.md)

## التشغيل

يستخدم المشروع [Bun](https://bun.sh) (ملف القفل `bun.lock`).

```sh
bun install --frozen-lockfile
bun run dev                     # الموقع + البوابة على Supabase الحقيقي
VITE_PORTAL_MOCK=1 bun run dev  # البوابة ببيانات تجريبية بلا قاعدة بيانات
```

## قبل أي دمج إلى `main`

```sh
bun run check   # tsc + eslint + vitest + vite build
```

نفس الفحوص تعمل تلقائيًا على كل Pull Request (`.github/workflows/ci.yml`)، ومعها اختبارات
صلاحيات SQL على قاعدة محلية. **الإنتاج يُنشر من `main` فقط.**

## إضافة شهر تكريم جديد

1. في `src/data/featured.ts` أضف شهرًا جديدًا **أعلى** مصفوفة `featuredMonths` بقيمة `period` جديدة
   (مثل `"2026-12"`). لا تحذف الأشهر السابقة، ولا تغيّر `period` أو `id` بعد النشر: روابط الشهادات
   المنشورة (`/featured/<period>/<id>`) تعتمد عليهما.
2. شغّل الموقع (`bun run dev`) ثم `bun run certificates` لإنشاء صور معاينة الروابط في
   `public/certificates/<period>/` وتحديث `public/sitemap.xml`.
3. ادمج عبر Pull Request.

## متغيرات البيئة

| المتغير | الاستخدام |
| --- | --- |
| `VITE_SITE_URL` | عنوان الموقع في الروابط القانونية وروابط المشاركة ورمز QR في الشهادة (الافتراضي `https://ethmarspp.vercel.app`) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | مشروع Supabase (المفتاح العام فقط) |
| `PORTAL_URL` (دوال الحافة) | العنوان الوحيد المسموح في روابط البريد التي تحمل رموز الدخول |
| `PORTAL_EXTRA_ORIGINS` (دوال الحافة) | عناوين إضافية مملوكة للفريق، مفصولة بفواصل (مطابقة تامة) |
| `ALLOW_LOCAL_ORIGIN=1` (دوال الحافة) | يسمح بروابط `localhost` أثناء التطوير فقط |
| `SMTP_*`, `MAIL_FROM` (دوال الحافة) | إرسال البريد. بدونه لا تُرسل روابط الدخول لأي حساب قائم |
