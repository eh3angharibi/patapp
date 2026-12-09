"use client";

import { Check } from "lucide-react";
import { createElement, useActionState } from "react";
import { MediaField } from "@/components/admin/media-field";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { TRACK_KIND_LABEL } from "@/lib/labels";
import { TONE_NAMES, TONES } from "@/lib/tones";
import { TRACK_ICONS } from "@/lib/track-icons";
import type { MediaPreview } from "@/lib/media";
import { cn } from "@/lib/utils";

type State = { ok?: boolean; message?: string; errors?: Record<string, string> };
export type TrackDefaults = {
  kind: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  tone: string;
  cover?: MediaPreview | null;
};

const TONE_LABEL: Record<string, string> = {
  navy: "سرمه‌ای",
  teal: "سبزآبی",
  wine: "شرابی",
  olive: "زیتونی",
  brass: "برنجی",
  slate: "خاکستری",
};

export function TrackForm({
  action,
  defaults,
  submitLabel,
}: {
  action: (state: State, formData: FormData) => Promise<State>;
  defaults?: TrackDefaults;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const e = state.errors ?? {};
  const d = defaults;
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <Field id="kind" label="نوع مسیر" error={e.kind}>
        <Select name="kind" defaultValue={d?.kind ?? "category"} {...describedBy("kind", e.kind)}>
          {Object.entries(TRACK_KIND_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="title" label="عنوان" error={e.title}>
        <Input name="title" defaultValue={d?.title} required {...describedBy("title", e.title)} />
      </Field>
      <Field
        id="tagline"
        label="شعار کوتاه"
        hint="یک جمله زیر عنوان در کارت مسیر."
        error={e.tagline}
      >
        <Input
          name="tagline"
          defaultValue={d?.tagline}
          {...describedBy("tagline", e.tagline, "hint")}
        />
      </Field>
      <Field id="description" label="توضیح" error={e.description}>
        <Textarea
          name="description"
          rows={4}
          defaultValue={d?.description}
          {...describedBy("description", e.description)}
        />
      </Field>

      <MediaField
        kind="image"
        name="coverMediaId"
        label="تصویر کارت (اختیاری)"
        initial={d?.cover ?? null}
        hint="در کارت و دایره این مسیر نمایش داده می‌شود؛ بدون تصویر، آیکن و رنگ زیر استفاده می‌شوند. تصویر مربعی یا افقی بهتر است. بعد از بارگذاری، فرم را ذخیره کنید."
        error={e.coverMediaId}
      />

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-bold">آیکن</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(TRACK_ICONS).map(([key, icon]) => (
            <label key={key} className="cursor-pointer">
              <input
                type="radio"
                name="icon"
                value={key}
                defaultChecked={(d?.icon ?? "compass") === key}
                className="peer sr-only"
              />
              <span className="grid size-11 place-items-center rounded-lg border bg-surface text-muted-foreground peer-checked:border-primary peer-checked:bg-primary-soft peer-checked:text-primary-soft-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                {createElement(icon, { className: "size-5", "aria-hidden": true })}
                <span className="sr-only">{key}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-bold">رنگ</legend>
        <div className="flex flex-wrap gap-2">
          {TONE_NAMES.map((tone) => (
            <label key={tone} className="cursor-pointer">
              <input
                type="radio"
                name="tone"
                value={tone}
                defaultChecked={(d?.tone ?? "navy") === tone}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-11 items-center gap-2 rounded-lg border bg-surface px-3 text-sm peer-checked:border-primary peer-checked:font-bold peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                )}
              >
                <span className={cn("size-5 rounded", TONES[tone].cover)} aria-hidden />
                {TONE_LABEL[tone]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        id="slug"
        label="نشانی (اختیاری)"
        hint="حروف کوچک انگلیسی و خط تیره؛ مثل finance. خالی بگذارید تا خودکار ساخته شود."
        error={e.slug}
      >
        <Input
          name="slug"
          dir="ltr"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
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
