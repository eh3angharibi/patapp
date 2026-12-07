import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { sampleStats } from "@/lib/sample-path";
import { requireUser } from "@/server/auth/session";

export default async function LearnerLayout({ children }: { children: ReactNode }) {
  const { user } = await requireUser();
  // Stats are sample values until progress tracking lands (phase 2).
  return (
    <AppShell user={user} stats={sampleStats}>
      {children}
    </AppShell>
  );
}
