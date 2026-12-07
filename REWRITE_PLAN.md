# طرح بازنویسی «روشن راه مدیران» (BookReaderApp v2)

تاریخ: ۲۰۲۶-۱۲-۰۶ — نسخه پشتیبان کد فعلی: `D:\Work\followup\backups\BookReaderApp-legacy-2026-12-06.tar.gz`

تصمیم‌های گرفته‌شده: Next.js + TypeScript + Postgres · امکانات فعلی + جدید · طراحی کاملاً جدید · جایگزینی درجا در `BookReaderApp/`

---

## ۱. استک

| لایه | انتخاب | چرا |
|---|---|---|
| فریم‌ورک | Next.js 16 (App Router)، TypeScript strict | Server Components به‌جای fetch سمت کلاینت؛ Server Actions برای تغییرات |
| دیتابیس | PostgreSQL + Drizzle ORM + drizzle-kit migrations | داده‌ها رابطه‌ای‌اند (کتاب ← بخش ← پیشرفت/لایک)؛ کلید خارجی، ایندکس یکتا، تراکنش |
| احراز هویت | Better Auth (plugin شماره موبایل + OTP، سشن در دیتابیس) | rate-limit و شمارش تلاش داخلی، ابطال فوری سشن، نقش‌ها |
| اعتبارسنجی | Zod (مشترک بین فرم و سرور) | یک منبع حقیقت برای قوانین |
| فایل‌ها | رابط Storage با دو درایور: دیسک محلی (dev) و S3-compatible (آروان/لیارا/MinIO) | `public/uploads` در production قابل اتکا نیست |
| پیامک | رابط SmsProvider: درایور ملی‌پیامک (REST) + درایور console برای dev | تست بدون مصرف اعتبار |
| UI | Tailwind 4 + shadcn/ui (RTL)، فونت Vazirmatn با `next/font/local`، حالت تاریک | سیستم طراحی یکدست، موبایل‌اول |
| ویرایشگر محتوا | Tiptap (خروجی JSON/HTML امن) | جایگزین textarea ساده |
| تست | Vitest (سرویس‌ها) + Playwright (مسیرهای اصلی) | |
| کیفیت | ESLint + Prettier + `tsc --noEmit`، اعتبارسنجی env با Zod | |

## ۲. ساختار پوشه‌ها

```
src/
  app/
    (auth)/login/            ورود با OTP یا رمز
    (reader)/                کتابخانه، کتاب، بخش، علاقه‌مندی‌ها، جستجو، پروفایل
    admin/                   داشبورد، کتاب‌ها، بخش‌ها، کاربران، رسانه
    api/                     فقط: auth، آپلود، استریم صوت
  server/
    db/ (schema.ts, client.ts, migrations/)
    services/ (books, sections, progress, likes, access, users, media)
    auth/ (better-auth config, guards: requireUser / requireAdmin)
    sms/ storage/
  components/ (ui/ = shadcn، reader/، admin/)
  lib/ (validation schemas, persian digits, utils)
scripts/ migrate-from-mongo.ts, seed.ts
```

قانون: route/page/action هیچ‌وقت مستقیم دیتابیس را صدا نمی‌زند؛ همه از `server/services` می‌گذرد و هر سرویس دسترسی را خودش چک می‌کند.

## ۳. مدل داده

> از فاز ۲، مدل «کتاب و بخش» با مدل «محتوا و مسیر» جایگزین شد (جزئیات در README پروژه، بخش «مدل یادگیری»). فهرست زیر طرح اولیه است.

- `users` — id، name، phone (یکتا، نرمال‌شده `09xxxxxxxxx`)، password_hash (اختیاری)، role (`user`|`admin`)، is_active
- `sessions`، `verifications` — جداول Better Auth (OTP هش‌شده، انقضا، شمارش تلاش)
- `books` — id، slug، title، description، cover_media_id، position (یکتا)، status (`draft`|`published`)
- `sections` — id، book_id (FK, cascade)، position (یکتا در کتاب)، title، body (rich text)، image_media_id، audio_media_id، status
- `media` — id، storage_key، kind (`image`|`audio`)، mime، size، duration، uploaded_by
- `section_progress` — PK(user_id, section_id)، completed_at، audio_position_sec ← «ادامه از همین‌جا»
- `section_likes` — PK(user_id, section_id) ← جایگزین دو آرایه ناهماهنگ فعلی
- `reading_state` — PK(user_id, book_id)، last_section_id، updated_at ← «ادامه مطالعه»
- `audit_log` — تغییرات ادمین

**قانون قفل ترتیبی:** کتاب N فقط وقتی باز است که همه بخش‌های منتشرشده کتاب N-1 تکمیل شده باشد. این قانون در `access` service و در **همه** مسیرهای خواندن (صفحه کتاب، صفحه بخش، استریم صوت، ثبت پیشرفت) اعمال می‌شود، نه فقط در لیست.

## ۴. مشکلات فعلی که این طرح می‌بندد

- OTP قابل brute-force از مسیر signIn، تولید با `Math.random` ← Better Auth (کد امن، حداکثر تلاش، rate-limit در DB)
- ناسازگاری فرمت شماره (`9…` در OTP و `09…` در User) و فیلدهای ناموجود `mobile`/`mobileVerifiedAt` ← یک تابع نرمال‌سازی واحد
- قفل کتاب فقط در UI ← اعمال سمت سرور
- `isAdmin` ماندگار در JWT، عدم بررسی `isActive` ← سشن دیتابیسی، بررسی در هر درخواست
- path traversal در حذف فایل ← حذف با شناسه `media` نه نام فایل
- لایک‌های دوگانه، `/api/progress` خراب، نبود ایندکس یکتا، N+1 در لیست کتاب‌ها ← جداول نرمال و یک کوئری تجمیعی
- secret واقعی در `.env.example` ← حذف و چرخش secret

## ۵. امکانات جدید

1. **ادامه مطالعه** — کارت «از همین‌جا ادامه بده» در صفحه اصلی
2. **پخش‌کننده صوتی کامل** — سرعت پخش، ±۱۵ ثانیه، ذخیره موقعیت، Media Session API (کنترل از قفل صفحه)
3. **جستجو** — Postgres full-text در عنوان و متن بخش‌ها
4. **داشبورد ادمین** — کاربران فعال، نرخ تکمیل هر کتاب، بخش‌های پرلایک
5. **مدیریت محتوای بهتر** — ویرایشگر Tiptap، مرتب‌سازی با drag-and-drop، پیش‌نویس/انتشار، کتابخانه رسانه
6. **PWA** — نصب روی گوشی، کش صفحات خوانده‌شده برای خواندن آفلاین
7. **پروفایل** — تغییر نام، تنظیم/تغییر رمز، اندازه فونت و حالت تاریک

## ۶. فازها

| فاز | خروجی |
|---|---|
| ۰. پایه | git، اسکلت Next.js+TS، lint، schema و migration اولیه، اعتبارسنجی env، سیستم طراحی و layout |
| ۱. احراز هویت | ورود/ثبت‌نام OTP و رمز، نقش‌ها، محافظت مسیرها |
| ۲. مسیرهای یادگیری | داشبورد گزارش (زمان مطالعه، کتاب/مقاله خوانده‌شده، نشان‌شده‌ها، روزهای پیاپی)، سبک‌های مدیریتی و دسته‌بندی‌ها، صفحه مسیر گام‌به‌گام، خواننده مقاله/خلاصه کتاب، نشان کردن، کتابخانه |
| ۳. ادمین ✅ | داشبورد آمار و فعالیت مدیران، مدیریت محتوا و بخش‌ها با ویرایشگر Tiptap و مرتب‌سازی، مدیریت مسیرها و گام‌ها، مدیریت کاربران (نقش، مسدودی)، ثبت همه تغییرات در audit_log |
| ۳ب. رسانه | آپلود تصویر جلد و فایل صوتی برای محتوا |
| ۴. مهاجرت داده | اسکریپت Mongo → Postgres (کاربران، کتاب‌ها، بخش‌ها، پیشرفت، لایک‌ها، فایل‌های `public/uploads`) |
| ۵. امکانات جدید | بند ۵ بالا |
| ۶. تست و استقرار | تست‌های Vitest/Playwright، Dockerfile با خروجی standalone، راهنمای استقرار |

هر فاز در یک commit جدا و قابل اجرا تمام می‌شود.

## ۷. پیش‌نیازهایی که از شما لازم است

1. **Postgres** — روی این سیستم Postgres و Docker نصب نیست. یکی از این‌ها: نصب Postgres محلی، یا یک دیتابیس ابری (Neon/لیارا/آروان) و دادن `DATABASE_URL`.
2. **داده فعلی Mongo** — برای فاز ۴ دسترسی به MongoDB فعلی (یا نصب `mongorestore` برای بازگردانی `database/BookReaderApp.archive.gz`).
3. **ملی‌پیامک** — نام کاربری، کلید/رمز API و شماره الگوی OTP (در `.env`، نه در چت). تا آن موقع درایور console کد را در لاگ سرور چاپ می‌کند.
4. **فضای ذخیره فایل در production** — کدام سرویس S3-compatible؟ (تا آن موقع دیسک محلی)
