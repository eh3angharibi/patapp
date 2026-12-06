import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { Route } from "next";
import { safeNextPath } from "@/lib/safe-redirect";
import { getSession } from "@/server/auth/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "ورود" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNextPath((await searchParams).next);
  const session = await getSession();
  if (session) redirect((session.user.profileCompleted ? next : "/welcome") as Route);

  return <LoginForm next={next} />;
}
