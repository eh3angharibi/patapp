"use server";

import type { Route } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { safeNextPath } from "@/lib/safe-redirect";
import { nameSchema, passwordSchema, phoneSchema } from "@/lib/validation";
import { auth } from "@/server/auth";
import { PhoneTakenError, signUpWithPassword } from "@/server/services/accounts";
import { clientIp, hitRateLimit } from "@/server/services/rate-limit";

type Field = "name" | "phone" | "password";

export type SignUpState = {
  errors?: Partial<Record<Field | "form", string>>;
  /** Echoed back so the form keeps what the user typed. */
  values?: { name: string; phone: string };
};

const input = z.object({ name: nameSchema, phone: phoneSchema, password: passwordSchema });

export async function signUpAction(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  };
  const parsed = input.safeParse({ ...values, password: String(formData.get("password") ?? "") });
  if (!parsed.success) {
    const errors: SignUpState["errors"] = {};
    for (const issue of parsed.error.issues) errors[issue.path[0] as Field] ??= issue.message;
    return { errors, values };
  }

  const h = await headers();
  if (!(await hitRateLimit(`signup:${clientIp(h)}`, 60 * 60, 10))) {
    return {
      errors: { form: "تعداد ثبت‌نام‌ها از این دستگاه زیاد است. کمی بعد دوباره تلاش کنید." },
      values,
    };
  }

  try {
    await signUpWithPassword(parsed.data);
  } catch (error) {
    if (error instanceof PhoneTakenError) {
      return {
        errors: { phone: "با این شماره قبلاً ثبت‌نام شده است. از بخش «ورود» وارد شوید." },
        values,
      };
    }
    throw error;
  }

  // Signs the new user in; the nextCookies plugin writes the session cookie.
  await auth.api.signInPhoneNumber({
    body: { phoneNumber: parsed.data.phone, password: parsed.data.password },
    headers: h,
  });
  redirect(safeNextPath(String(formData.get("next") ?? "")) as Route);
}
