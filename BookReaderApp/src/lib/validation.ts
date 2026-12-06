import { z } from "zod";
import { normalizeIranianMobile, toEnglishDigits } from "./persian";

/** Shared input rules, used by forms (client) and actions (server). */

export const phoneSchema = z.string().transform((v, ctx) => {
  const phone = normalizeIranianMobile(v);
  if (!phone) {
    ctx.addIssue({ code: "custom", message: "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)" });
    return z.NEVER;
  }
  return phone;
});

export const otpSchema = z
  .string()
  .transform((v) => toEnglishDigits(v).replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, "کد تأیید ۶ رقمی است"));

export const nameSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(2, "نام باید حداقل ۲ حرف باشد")
      .max(50, "نام نمی‌تواند بیش از ۵۰ حرف باشد")
      .regex(/^[\p{L}\p{M}\u200c ]+$/u, "نام فقط می‌تواند شامل حروف و فاصله باشد"),
  );

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, `رمز عبور باید حداقل ${"۸"} کاراکتر باشد`)
  .max(PASSWORD_MAX, "رمز عبور بیش از حد طولانی است");
