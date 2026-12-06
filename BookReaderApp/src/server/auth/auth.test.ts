import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "@/server/db/client";
import { runMigrations } from "@/server/db/migrate";
import { users, verifications } from "@/server/db/schema";
import { createAuth, OTP_COOLDOWN_CODE, OTP_MAX_ATTEMPTS } from "./config";

const conn = openDatabase("pglite:memory");
const db = conn.db;
const sent = new Map<string, string>();
const auth = createAuth({
  db,
  sms: { sendOtp: async (phone, code) => void sent.set(phone, code) },
  secret: "test-secret-test-secret-test-secret-1234",
  baseURL: "http://localhost:3000",
  adminPhones: ["09120000001"],
  rateLimit: false,
});

beforeAll(() => runMigrations("pglite:memory", db), 60_000);
afterAll(() => conn.close());

/** Lets the next send for this number skip the resend cooldown. */
async function expireCooldown(phone: string) {
  await db
    .update(verifications)
    .set({ createdAt: new Date(Date.now() - 10 * 60_000) })
    .where(eq(verifications.identifier, `phone-number-otp-${phone}`));
}

async function signInWithOtp(phone: string) {
  await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: phone } });
  const res = await auth.api.verifyPhoneNumber({
    body: { phoneNumber: phone, code: sent.get(phone)! },
    returnHeaders: true,
  });
  const cookie = res.headers.get("set-cookie")!.split(";")[0]!;
  return { ...res.response, headers: new Headers({ cookie }) };
}

describe("OTP sign-in", () => {
  it("creates a user on first verification, with profile not completed", async () => {
    const { user, headers } = await signInWithOtp("09121111111");
    expect(user).toMatchObject({ phoneNumber: "09121111111", phoneNumberVerified: true });

    const session = await auth.api.getSession({ headers });
    expect(session?.user).toMatchObject({ role: "user", profileCompleted: false });
  });

  it("gives the admin role to configured phones", async () => {
    const { headers } = await signInWithOtp("09120000001");
    const session = await auth.api.getSession({ headers });
    expect(session?.user.role).toBe("admin");
  });

  it("rejects numbers that are not canonical 09xxxxxxxxx", async () => {
    for (const phoneNumber of ["9121111111", "+989121111111", "12345"]) {
      await expect(auth.api.sendPhoneNumberOTP({ body: { phoneNumber } })).rejects.toThrow();
    }
  });

  it("enforces the resend cooldown", async () => {
    const phone = "09122222222";
    await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: phone } });
    await expect(
      auth.api.sendPhoneNumberOTP({ body: { phoneNumber: phone } }),
    ).rejects.toMatchObject({
      body: { code: OTP_COOLDOWN_CODE },
    });
  });

  it("burns the code after too many wrong guesses", async () => {
    const phone = "09123333333";
    await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: phone } });
    const right = sent.get(phone)!;
    const wrong = right === "000000" ? "111111" : "000000";
    for (let i = 0; i < OTP_MAX_ATTEMPTS; i++) {
      await expect(
        auth.api.verifyPhoneNumber({ body: { phoneNumber: phone, code: wrong } }),
      ).rejects.toThrow();
    }
    await expect(
      auth.api.verifyPhoneNumber({ body: { phoneNumber: phone, code: right } }),
    ).rejects.toThrow();
  });

  it("does not accept a code twice", async () => {
    const phone = "09124444444";
    await signInWithOtp(phone);
    await expect(
      auth.api.verifyPhoneNumber({ body: { phoneNumber: phone, code: sent.get(phone)! } }),
    ).rejects.toThrow();
  });

  it("blocks banned users", async () => {
    const phone = "09125555555";
    await signInWithOtp(phone);
    await db.update(users).set({ banned: true }).where(eq(users.phoneNumber, phone));
    await expireCooldown(phone);
    await expect(signInWithOtp(phone)).rejects.toThrow();
  });
});

describe("password sign-in", () => {
  it("works after the user sets a password, and rejects a wrong one", async () => {
    const phone = "09126666666";
    const { headers } = await signInWithOtp(phone);
    await auth.api.setPassword({ body: { newPassword: "correct-horse-1" }, headers });

    const ok = await auth.api.signInPhoneNumber({
      body: { phoneNumber: phone, password: "correct-horse-1" },
    });
    expect(ok.user.phoneNumber).toBe(phone);

    await expect(
      auth.api.signInPhoneNumber({ body: { phoneNumber: phone, password: "wrong-password" } }),
    ).rejects.toThrow();
  });

  it("does not expose email sign-up", async () => {
    await expect(
      auth.api.signUpEmail({ body: { email: "a@b.co", password: "12345678", name: "x" } }),
    ).rejects.toThrow();
  });
});
