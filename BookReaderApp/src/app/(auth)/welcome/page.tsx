import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { WelcomeForm } from "./welcome-form";

export const metadata: Metadata = { title: "خوش آمدید" };

export default async function WelcomePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.profileCompleted) redirect("/");

  return <WelcomeForm />;
}
