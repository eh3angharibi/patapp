"use client";

import { Check } from "lucide-react";
import { useActionState } from "react";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

type State = { ok?: boolean; message?: string; errors?: Record<string, string> };

export function SectionEditor({
  action,
  title,
  body,
}: {
  action: (state: State, formData: FormData) => Promise<State>;
  title: string;
  body: unknown;
}) {
  const [state, formAction] = useActionState(action, {});
  const e = state.errors ?? {};
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <Field id="title" label="عنوان بخش" error={e.title}>
        <Input name="title" defaultValue={title} required {...describedBy("title", e.title)} />
      </Field>
      <div className="space-y-1.5">
        <p id="body-label" className="text-sm font-bold">
          متن
        </p>
        <RichTextEditor
          name="body"
          initial={body}
          labelledBy="body-label"
          invalid={Boolean(e.body)}
        />
        {e.body && (
          <p role="alert" className="text-sm font-bold text-danger">
            {e.body}
          </p>
        )}
      </div>
      {state.message && (
        <p role="alert" className="text-sm font-bold text-danger">
          {state.message}
        </p>
      )}
      {/* Phones: save stays in thumb reach above the tab bar. */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <SubmitButton size="lg" className="flex-1 lg:flex-none">
          ذخیره بخش
        </SubmitButton>
        {state.ok && (
          <span role="status" className="flex items-center gap-1 text-sm text-success">
            <Check className="size-4" /> ذخیره شد
          </span>
        )}
      </div>
    </form>
  );
}
