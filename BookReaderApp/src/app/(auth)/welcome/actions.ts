"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { nameSchema, passwordSchema } from "@/lib/validation";
import { auth } from "@/server/auth";
import { getSession } from "@/server/auth/session";
import { completeProfile } from "@/server/services/users";

export type WelcomeState = {
  errors?: { name?: string; password?: string };
  /** Echoed back so the form keeps what the user typed after a failed submit. */
  name?: string;
};

const input = z.object({
  name: nameSchema,
  password: z.union([z.literal(""), passwordSchema]),
});

export async function completeProfileAction(
  _prev: WelcomeState,
  formData: FormData,
): Promise<WelcomeState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const parsed = input.safeParse({
    name: formData.get("name") ?? "",
    password: formData.get("password") ?? "",
  });
  if (!parsed.success) {
    const errors: WelcomeState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "name" | "password";
      errors[key] ??= issue.message;
    }
    return { errors, name: String(formData.get("name") ?? "") };
  }

  if (parsed.data.password) {
    try {
      await auth.api.setPassword({
        body: { newPassword: parsed.data.password },
        headers: await headers(),
      });
    } catch {
      return {
        errors: { password: "تعیین رمز عبور ممکن نشد. دوباره تلاش کنید." },
        name: parsed.data.name,
      };
    }
  }

  await completeProfile(session.user.id, parsed.data.name);
  redirect("/");
}
