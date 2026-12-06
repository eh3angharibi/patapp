/** Persian messages for Better Auth error codes shown on the login screens. */
const MESSAGES: Record<string, string> = {
  INVALID_OTP: "کد وارد شده درست نیست.",
  OTP_EXPIRED: "کد منقضی شده است. کد جدید بگیرید.",
  OTP_NOT_FOUND: "کدی برای این شماره فعال نیست. کد جدید بگیرید.",
  TOO_MANY_ATTEMPTS: "تلاش‌های ناموفق زیاد بود و کد باطل شد. کد جدید بگیرید.",
  INVALID_PHONE_NUMBER: "شماره موبایل معتبر نیست.",
  INVALID_PHONE_NUMBER_OR_PASSWORD: "شماره موبایل یا رمز عبور درست نیست.",
  UNEXPECTED_ERROR: "برای این حساب رمز عبور تعیین نشده است. با کد پیامکی وارد شوید.",
  BANNED_USER: "حساب کاربری شما غیرفعال شده است.",
  OTP_COOLDOWN: "کمی صبر کنید و دوباره کد بگیرید.",
};

export type AuthErrorLike = { code?: string; message?: string; status?: number } | null | undefined;

export function authErrorMessage(error: AuthErrorLike): string {
  if (error?.code && MESSAGES[error.code]) return MESSAGES[error.code]!;
  if (error?.status === 429) return "تعداد درخواست‌ها زیاد است. چند دقیقه بعد دوباره تلاش کنید.";
  if (error?.status && error.status >= 500)
    return "ارسال پیامک یا ورود با خطا روبه‌رو شد. دوباره تلاش کنید.";
  return "خطایی رخ داد. دوباره تلاش کنید.";
}
