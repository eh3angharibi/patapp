import type { ReactNode } from "react";

/** First-run screens: full-screen, outside the app shell. */
export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-background">{children}</div>;
}
