"use client";

import { Check } from "lucide-react";
import { useActionState } from "react";
import { MediaField } from "@/components/admin/media-field";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { KIND_LABEL, LEVEL_LABEL } from "@/lib/labels";
import type { MediaPreview } from "@/lib/media";

type State = { ok?: boolean; message?: string; errors?: Record<string, string> };
export type ContentDefaults = {
  kind: string;
  title: string;
  slug: string;
  subtitle: string;
  author: string;
  excerpt: string;
  level: string;
  cover: MediaPreview | null;
};

export function ContentForm({
  action,
  defaults,
  submitLabel,
}: {
  action: (state: State, formData: FormData) => Promise<State>;
  defaults?: ContentDefaults;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const e = state.errors ?? {};
  const d = defaults;
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="kind" label="نوع" error={e.kind}>
          <Select name="kind" defaultValue={d?.kind ?? "article"} {...describedBy("kind", e.kind)}>
            {Object.entries(KIND_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="level" label="سطح" error={e.level}>
          <Select
            name="level"
            defaultValue={d?.level ?? "intro"}
            {...describedBy("level", e.level)}
          >
            {Object.entries(LEVEL_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field id="title" label="عنوان" error={e.title}>
        <Input name="title" defaultValue={d?.title} required {...describedBy("title", e.title)} />
      </Field>
      <Field id="subtitle" label="زیرعنوان (اختیاری)" error={e.subtitle}>
        <Input
          name="subtitle"
          defaultValue={d?.subtitle}
          {...describedBy("subtitle", e.subtitle)}
        />
      </Field>
      <Field
        id="author"
        label="نویسنده (اختیاری)"
        hint="برای خلاصه کتاب، نام نویسنده کتاب."
        error={e.author}
      >
        <Input
          name="author"
          defaultValue={d?.author}
          {...describedBy("author", e.author, "hint")}
        />
      </Field>
      <Field
        id="excerpt"
        label="معرفی کوتاه"
        hint="یکی دو جمله که در فهرست‌ها نمایش داده می‌شود."
        error={e.excerpt}
      >
        <Textarea
          name="excerpt"
          rows={3}
          defaultValue={d?.excerpt}
          {...describedBy("excerpt", e.excerpt, "hint")}
        />
      </Field>
      <MediaField
        kind="image"
        name="coverMediaId"
        label="تصویر جلد (اختیاری)"
        initial={d?.cover ?? null}
        hint="عمودی با نسبت ۳ به ۴، مثل جلد کتاب. بعد از بارگذاری، فرم را ذخیره کنید."
        error={e.coverMediaId}
      />
      <Field
        id="slug"
        label="نشانی (اختیاری)"
        hint="بخش انتهای آدرس صفحه؛ حروف کوچک انگلیسی و خط تیره. خالی بگذارید تا خودکار ساخته شود."
        error={e.slug}
      >
        <Input
          name="slug"
          dir="ltr"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="cash-flow"
          defaultValue={d?.slug}
          {...describedBy("slug", e.slug, "hint")}
        />
      </Field>
      {state.message && (
        <p role="alert" className="text-sm font-bold text-danger">
          {state.message}
        </p>
      )}
      <div className="flex items-center gap-3">
        <SubmitButton className="w-full sm:w-auto">{submitLabel}</SubmitButton>
        {state.ok && (
          <span role="status" className="flex items-center gap-1 text-sm text-success">
            <Check className="size-4" /> ذخیره شد
          </span>
        )}
      </div>
    </form>
  );
}
