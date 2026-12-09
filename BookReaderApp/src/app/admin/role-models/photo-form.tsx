"use client";

import { Check } from "lucide-react";
import { useActionState } from "react";
import { MediaField } from "@/components/admin/media-field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { MediaPreview } from "@/lib/media";

type State = { ok?: boolean; message?: string; errors?: Record<string, string> };

/** Upload or remove one role model's photo. */
export function PhotoForm({
  action,
  initial,
}: {
  action: (state: State, formData: FormData) => Promise<State>;
  initial: MediaPreview | null;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-3">
      <MediaField
        kind="image"
        name="photo"
        label="عکس"
        initial={initial}
        hint="مربعی و با چهره در وسط بهتر است."
        error={state.errors?.photo}
      />
      <div className="flex items-center gap-3">
        <SubmitButton variant="secondary">ذخیره</SubmitButton>
        {state.ok && (
          <span role="status" className="flex items-center gap-1 text-sm text-success">
            <Check className="size-4" aria-hidden /> ذخیره شد
          </span>
        )}
        {state.message && (
          <span role="alert" className="text-sm font-bold text-danger">
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
