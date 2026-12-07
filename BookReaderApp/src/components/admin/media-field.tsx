"use client";

import { FileAudio, ImageUp, LoaderCircle, RefreshCw, Trash2, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  MEDIA_ACCEPT,
  MEDIA_FORMATS,
  MEDIA_LIMITS,
  formatBytes,
  formatClock,
  mediaUrl,
  type MediaKind,
  type MediaPreview,
} from "@/lib/media";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

/** Length of an audio file, read by the browser before upload (best effort). */
function measureDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (value: number | null) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => done(null), 5000);
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      clearTimeout(timer);
      done(Number.isFinite(audio.duration) ? audio.duration : null);
    };
    audio.onerror = () => {
      clearTimeout(timer);
      done(null);
    };
    audio.src = url;
  });
}

type Upload = { progress: number; abort: () => void };

/**
 * Uploads one image or audio file and keeps its id in a hidden input named `name`, so the
 * surrounding form saves it with everything else.
 */
export function MediaField({
  kind,
  name,
  label,
  initial,
  hint,
  error,
  children,
}: {
  kind: MediaKind;
  name: string;
  label: string;
  initial: MediaPreview | null;
  hint?: string;
  error?: string;
  /** Extra inputs (alt text, title) shown while a file is set. */
  children?: ReactNode;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState<MediaPreview | null>(initial);
  const [upload, setUpload] = useState<Upload | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const message = problem ?? error;

  async function start(file: File) {
    setProblem(null);
    if (file.size > MEDIA_LIMITS[kind]) {
      setProblem(`حجم فایل بیش از ${formatBytes(MEDIA_LIMITS[kind])} است`);
      return;
    }
    const duration = kind === "audio" ? await measureDuration(file) : null;
    const xhr = new XMLHttpRequest();
    setUpload({ progress: 0, abort: () => xhr.abort() });
    xhr.open("POST", "/api/admin/media");
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    if (duration) xhr.setRequestHeader("X-Duration", String(duration));
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUpload((u) => (u ? { ...u, progress: Math.round((e.loaded / e.total) * 100) } : u));
      }
    };
    xhr.onload = () => {
      setUpload(null);
      let body: { media?: MediaPreview; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // Fall through to the generic message.
      }
      if (xhr.status === 201 && body.media) {
        if (body.media.kind !== kind) {
          setProblem(kind === "image" ? "این فایل تصویر نیست" : "این فایل صوتی نیست");
          return;
        }
        setCurrent(body.media);
      } else {
        setProblem(body.error ?? "بارگذاری انجام نشد؛ دوباره تلاش کنید");
      }
    };
    xhr.onerror = () => {
      setUpload(null);
      setProblem("ارتباط قطع شد؛ دوباره تلاش کنید");
    };
    xhr.onabort = () => setUpload(null);
    xhr.send(file);
  }

  const pick = () => inputRef.current?.click();
  const Icon = kind === "image" ? ImageUp : FileAudio;

  return (
    <fieldset className="space-y-2" aria-describedby={message ? `${id}-error` : `${id}-hint`}>
      <legend className="text-sm font-bold">{label}</legend>
      <input type="hidden" name={name} value={current?.id ?? ""} />
      <input
        ref={inputRef}
        type="file"
        accept={MEDIA_ACCEPT[kind]}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void start(file);
        }}
      />

      {upload ? (
        <div className="space-y-2 rounded-lg border bg-surface p-3" role="status">
          <div className="flex items-center gap-2 text-sm">
            <LoaderCircle className="size-4 animate-spin text-muted-foreground" />
            <span className="flex-1">در حال بارگذاری… {toPersianDigits(upload.progress)}٪</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={upload.abort}
              aria-label="لغو بارگذاری"
            >
              <X />
            </Button>
          </div>
          <Progress value={upload.progress} label="پیشرفت بارگذاری" />
        </div>
      ) : current ? (
        <div className="space-y-3 rounded-lg border bg-surface p-3">
          {kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
            <img
              src={mediaUrl(current.id)}
              alt=""
              className="max-h-56 rounded-md border bg-surface-sunken object-contain"
            />
          ) : (
            <audio controls preload="none" src={mediaUrl(current.id)} className="w-full" />
          )}
          <p className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            <span className="max-w-full truncate" dir="auto">
              {current.originalName ?? "فایل"}
            </span>
            <span>{formatBytes(current.sizeBytes)}</span>
            {current.width && current.height && (
              <span dir="ltr">{toPersianDigits(`${current.width}×${current.height}`)}</span>
            )}
            {current.durationSec != null && <span>{formatClock(current.durationSec)}</span>}
          </p>
          {children}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={pick}
              className="flex-1 sm:flex-none"
            >
              <RefreshCw /> جایگزینی
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setCurrent(null)}
              className="flex-1 text-danger sm:flex-none"
            >
              <Trash2 /> برداشتن
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          className={cn(
            "flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed bg-surface p-4 text-sm text-muted-foreground hover:border-border-strong hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            message && "border-danger/60",
          )}
        >
          <Icon className="size-6" aria-hidden />
          <span className="font-bold text-foreground">
            {kind === "image" ? "انتخاب تصویر" : "انتخاب فایل صوتی"}
          </span>
        </button>
      )}

      {message ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-bold text-danger">
          {message}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint ? `${hint} ` : ""}
          {MEDIA_FORMATS[kind]}، حداکثر {formatBytes(MEDIA_LIMITS[kind])}.
        </p>
      )}
    </fieldset>
  );
}
