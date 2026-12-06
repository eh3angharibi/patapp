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

## ورود و نقش‌ها

- ورود با کد پیامکی (OTP) یا رمز عبور، با [Better Auth](https://www.better-auth.com). اولین ورود با کد، حساب را می‌سازد و کاربر به `/welcome` می‌رود تا نام (و در صورت تمایل رمز) را تعیین کند.
- در توسعه `SMS_PROVIDER=console` است: کد ورود در لاگ سرور چاپ می‌شود (`[sms:console]`).
- کد ۵ دقیقه اعتبار دارد، بعد از ۵ تلاش اشتباه باطل می‌شود، و ارسال دوباره برای یک شماره ۶۰ ثانیه فاصله لازم دارد. در production محدودیت نرخ درخواست برای هر IP در دیتابیس نگه داشته می‌شود.
- اولین ادمین: شماره را پیش از اولین ورودش در `ADMIN_PHONES` بگذارید، یا بعداً `npm run user:role -- 09xxxxxxxxx` (برای برگرداندن: `... 09xxxxxxxxx user`).
- سشن‌ها در دیتابیس‌اند؛ تغییر نقش یا غیرفعال‌سازی کاربر در درخواست بعدی اعمال می‌شود.

> PGlite فقط یک پروسه را هم‌زمان می‌پذیرد: پیش از `db:migrate` یا `user:role`، سرور توسعه را متوقف کنید.
