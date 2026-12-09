import path from "node:path";
import { z } from "zod";

/**
 * Server environment, validated once at startup.
 * Do not import from client components.
 */
const phoneList = z
  .string()
  .default("")
  .transform((v) =>
    v
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  );

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    /**
     * Postgres connection string (postgres://...), or `pglite:<dir>` / `pglite:memory`
     * for the embedded dev database that needs no install.
     */
    DATABASE_URL: z.string().min(1).default("pglite:./.data/pglite"),
    /** Public origin of the app, used for absolute links and auth callbacks. */
    APP_URL: z.url().default("http://localhost:3000"),

    /**
     * Folder for uploaded covers, images and audio (outside `public`). In production it must be
     * on a persistent disk that survives deploys.
     */
    STORAGE_DIR: z.string().min(1).default("./.data/uploads"),

    /** Signs session cookies. Generate with `openssl rand -base64 32`. */
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    /** Comma-separated mobiles that become admins when they first sign up. */
    ADMIN_PHONES: phoneList,

    /**
     * `1` lets a production build run on this machine with PGlite and console SMS, to try the
     * real build before deploying. Only accepted when APP_URL is localhost.
     */
    LOCAL_PREVIEW: z
      .enum(["0", "1"])
      .default("0")
      .transform((v) => v === "1"),

    /** `console` prints codes to the server log (development only). */
    SMS_PROVIDER: z.enum(["console", "melipayamak", "smsir"]).default("console"),
    MELIPAYAMAK_USERNAME: z.string().optional(),
    MELIPAYAMAK_PASSWORD: z.string().optional(),
    /** Id of the approved OTP pattern (bodyId) in the Melipayamak panel. */
    MELIPAYAMAK_PATTERN_ID: z.coerce.number().int().positive().optional(),
    /** sms.ir: API key from the panel's developer section. */
    SMSIR_API_KEY: z.string().optional(),
    /** sms.ir: id of the approved verify template. */
    SMSIR_TEMPLATE_ID: z.coerce.number().int().positive().optional(),
    /** sms.ir: name of the template variable that receives the code (`#CODE#` -> `CODE`). */
    SMSIR_PARAMETER_NAME: z.string().min(1).default("CODE"),
  })
  .superRefine((e, ctx) => {
    if (e.LOCAL_PREVIEW && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(e.APP_URL)) {
      ctx.addIssue({
        code: "custom",
        path: ["LOCAL_PREVIEW"],
        message: "is only allowed when APP_URL is localhost",
      });
    }
    // A local preview is a production build with the development database and SMS driver.
    const prod = e.NODE_ENV === "production" && !e.LOCAL_PREVIEW;
    if (prod && e.DATABASE_URL.startsWith("pglite:")) {
      ctx.addIssue({
        code: "custom",
        path: ["DATABASE_URL"],
        message: "must be a real Postgres URL in production",
      });
    }
    // The standalone server changes its working directory to .next/standalone, so a relative
    // folder would end up inside the build output and be lost on the next deploy.
    if (prod && !path.isAbsolute(e.STORAGE_DIR)) {
      ctx.addIssue({
        code: "custom",
        path: ["STORAGE_DIR"],
        message: "must be an absolute path in production",
      });
    }
    if (e.NODE_ENV === "production" && !e.BETTER_AUTH_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_SECRET"],
        message: "is required in production",
      });
    }
    if (prod && e.SMS_PROVIDER === "console") {
      ctx.addIssue({
        code: "custom",
        path: ["SMS_PROVIDER"],
        message: "console cannot be used in production",
      });
    }
    if (e.SMS_PROVIDER === "melipayamak") {
      for (const key of [
        "MELIPAYAMAK_USERNAME",
        "MELIPAYAMAK_PASSWORD",
        "MELIPAYAMAK_PATTERN_ID",
      ] as const) {
        if (!e[key])
          ctx.addIssue({ code: "custom", path: [key], message: "is required for melipayamak" });
      }
    }
    if (e.SMS_PROVIDER === "smsir") {
      for (const key of ["SMSIR_API_KEY", "SMSIR_TEMPLATE_ID"] as const) {
        if (!e[key])
          ctx.addIssue({ code: "custom", path: [key], message: "is required for smsir" });
      }
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Invalid environment variables:\n${issues.join("\n")}`);
}

export const env = parsed.data;
export type Env = typeof env;
