import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, phoneNumber } from "better-auth/plugins";
import { normalizeIranianMobile } from "@/lib/persian";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/validation";
import type { Db } from "@/server/db/client";
import * as schema from "@/server/db/schema";
import type { SmsProvider } from "@/server/sms";

/** Seconds a user must wait before asking for another code for the same number. */
export const OTP_RESEND_COOLDOWN_SEC = 60;
export const OTP_TTL_SEC = 5 * 60;
export const OTP_MAX_ATTEMPTS = 5;

/** Thrown when a new code is requested too soon; the client shows the wait time. */
export const OTP_COOLDOWN_CODE = "OTP_COOLDOWN";

export type AuthOptions = {
  db: Db;
  sms: SmsProvider;
  secret?: string;
  baseURL?: string;
  trustedOrigins?: string[];
  /** Mobiles (09xxxxxxxxx) that get the admin role when their account is created. */
  adminPhones?: string[];
  rateLimit?: boolean;
};

const isCanonicalMobile = (value: string) => normalizeIranianMobile(value) === value;

export function createAuth(opts: AuthOptions) {
  const adminPhones = new Set(opts.adminPhones ?? []);

  return betterAuth({
    appName: "روشن راه مدیران",
    secret: opts.secret,
    baseURL: opts.baseURL,
    trustedOrigins: opts.trustedOrigins,
    database: drizzleAdapter(opts.db, { provider: "pg", usePlural: true, schema }),

    user: {
      additionalFields: {
        profileCompleted: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // refresh expiry at most daily
    },
    // Email sign-up/sign-in stay off: accounts exist only through a verified mobile.
    emailAndPassword: {
      enabled: false,
      minPasswordLength: PASSWORD_MIN,
      maxPasswordLength: PASSWORD_MAX,
    },
    // Profile changes go through our own actions; Better Auth's generic update would let
    // users edit fields we don't expose.
    disabledPaths: ["/update-user", "/change-email", "/delete-user"],

    rateLimit: {
      enabled: opts.rateLimit,
      storage: "database",
      window: 60,
      max: 60,
      customRules: {
        "/phone-number/send-otp": { window: 10 * 60, max: 5 },
        "/phone-number/verify": { window: 10 * 60, max: 15 },
        "/sign-in/phone-number": { window: 10 * 60, max: 10 },
      },
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/phone-number/send-otp") return;
        const phone = String(ctx.body?.phoneNumber ?? "");
        const pending = await ctx.context.internalAdapter.findVerificationValue(
          `phone-number-otp-${phone}`,
        );
        if (!pending) return;
        const elapsed = (Date.now() - new Date(pending.createdAt).getTime()) / 1000;
        if (elapsed < OTP_RESEND_COOLDOWN_SEC) {
          throw new APIError("TOO_MANY_REQUESTS", {
            code: OTP_COOLDOWN_CODE,
            message: "Wait before requesting another code",
            retryAfter: Math.ceil(OTP_RESEND_COOLDOWN_SEC - elapsed),
          });
        }
      }),
    },

    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const phone = (user as { phoneNumber?: string }).phoneNumber;
            return {
              data: { ...user, role: phone && adminPhones.has(phone) ? "admin" : "user" },
            };
          },
        },
      },
    },

    plugins: [
      phoneNumber({
        otpLength: 6,
        expiresIn: OTP_TTL_SEC,
        allowedAttempts: OTP_MAX_ATTEMPTS,
        phoneNumberValidator: isCanonicalMobile,
        sendOTP: ({ phoneNumber, code }) => opts.sms.sendOtp(phoneNumber, code),
        signUpOnVerification: {
          // Better Auth needs a unique email; `.invalid` is reserved and never routable.
          getTempEmail: (phone) => `${phone}@phone.invalid`,
          getTempName: () => "کاربر",
        },
      }),
      admin({
        defaultRole: "user",
        adminRoles: ["admin"],
        bannedUserMessage: "حساب کاربری شما غیرفعال شده است.",
      }),
      nextCookies(), // must stay last
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
