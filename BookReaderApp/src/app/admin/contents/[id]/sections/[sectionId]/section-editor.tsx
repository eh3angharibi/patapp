"use client";

import { Check } from "lucide-react";
import { useActionState } from "react";
import { MediaField } from "@/components/admin/media-field";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import type { MediaPreview } from "@/lib/media";

type State = { ok?: boolean; message?: string; errors?: Record<string, string> };

export function SectionEditor({
  action,
  title,
  body,
  image,
  audio,
}: {
  action: (state: State, formData: FormData) => Promise<State>;
  title: string;
  body: unknown;
  image: { media: MediaPreview | null; alt: string; caption: string };
  audio: { media: MediaPreview | null; title: string };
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
      <div className="grid gap-5 rounded-xl border bg-surface-sunken/50 p-3 sm:grid-cols-2 sm:p-4">
        <MediaField
          kind="image"
          name="imageMediaId"
          label="تصویر بخش (اختیاری)"
          initial={image.media}
          hint="بالای متن بخش نمایش داده می‌شود."
          error={e.imageMediaId}
        >
          <Field
            id="imageAlt"
            label="توضیح تصویر برای نابینایان"
            hint="آنچه در تصویر است، در یک جمله."
            error={e.imageAlt}
          >
            <Input
              name="imageAlt"
              defaultValue={image.alt}
              {...describedBy("imageAlt", e.imageAlt, "hint")}
            />
          </Field>
          <Field id="imageCaption" label="زیرنویس (اختیاری)" error={e.imageCaption}>
            <Input
              name="imageCaption"
              defaultValue={image.caption}
              {...describedBy("imageCaption", e.imageCaption)}
            />
          </Field>
        </MediaField>
        <MediaField
          kind="audio"
          name="audioMediaId"
          label="صوت بخش (اختیاری)"
          initial={audio.media}
          hint="برای شنیدن به‌جای خواندن."
          error={e.audioMediaId}
        >
          <Field id="audioTitle" label="عنوان صوت (اختیاری)" error={e.audioTitle}>
            <Input
              name="audioTitle"
              defaultValue={audio.title}
              placeholder="مثلاً: نسخه صوتی همین بخش"
              {...describedBy("audioTitle", e.audioTitle)}
            />
          </Field>
        </MediaField>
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
