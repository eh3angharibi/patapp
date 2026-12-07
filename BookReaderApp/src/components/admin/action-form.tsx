"use client";

import { useActionState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type State = { ok?: boolean; message?: string; errors?: Record<string, string> };

/**
 * A form for a small admin action (publish, move, delete) that shows the
 * action's error message, if any, right below it.
 */
export function ActionForm({
  action,
  children,
  className,
}: {
  action: (state: State, formData: FormData) => Promise<State>;
  children: ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className={cn("contents", className)}>
      {children}
      {state.message && (
        <p role="alert" className="basis-full text-sm font-bold text-danger">
          {state.message}
        </p>
      )}
    </form>
  );
}
