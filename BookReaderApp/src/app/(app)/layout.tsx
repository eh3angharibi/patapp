import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/server/auth/session";
import { getOnboarding } from "@/server/services/users";

export default async function LearnerLayout({ children }: { children: ReactNode }) {
  const { user } = await requireUser();
  // First visit: the intro (three slides and role-model picks) comes before the app.
  if (!(await getOnboarding(user.id)).onboarded) redirect("/intro");
  return <AppShell user={user}>{children}</AppShell>;
}
