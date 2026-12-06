# روشن راه مدیران — v2

پلتفرم مطالعه و یادگیری آنلاین. بازنویسی با Next.js 16، TypeScript و PostgreSQL.
طرح کامل بازنویسی: [`../REWRITE_PLAN.md`](../REWRITE_PLAN.md)

## شروع

```bash
npm install
cp .env.example .env.local
npm run db:migrate   # ساخت جداول
npm run dev
```

بدون `DATABASE_URL`، دیتابیس داخلی PGlite در `./.data/pglite` استفاده می‌شود و نصب Postgres لازم نیست.
در production باید `DATABASE_URL` به یک Postgres واقعی اشاره کند.

## دستورها

| دستور                     | کار                                                 |
| ------------------------- | --------------------------------------------------- |
| `npm run dev`             | سرور توسعه                                          |
| `npm run build` / `start` | خروجی production (standalone)                       |
| `npm run check`           | typecheck + lint + test                             |
| `npm run db:generate`     | ساخت migration از تغییرات `src/server/db/schema.ts` |
| `npm run db:migrate`      | اجرای migrationها                                   |
| `npm run db:studio`       | مشاهده دیتابیس                                      |

## ساختار

```
src/
  app/              مسیرها (App Router)
  components/ui     اجزای پایه سیستم طراحی
  components/layout هدر، تم، لوگو
  lib/              ابزارهای مشترک (اعداد فارسی، نرمال‌سازی موبایل)
  server/db/        schema، اتصال، migrationها
  env.ts            اعتبارسنجی متغیرهای محیطی
```

قانون: صفحه‌ها و actionها مستقیم سراغ دیتابیس نمی‌روند؛ همه از `src/server/services` عبور می‌کنند (از فاز ۱).
