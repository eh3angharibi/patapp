"use client";

import { ArrowRight, KeyRound, Loader2, MessageSquareText, UserPlus } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage, type AuthErrorLike } from "@/lib/auth-errors";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";
import { otpSchema, passwordSchema, phoneSchema } from "@/lib/validation";
import { signUpAction, type SignUpState } from "./actions";

type Step = "phone" | "otp" | "password";

const RESEND_SECONDS = 60;

type Mode = "signin" | "signup";

/** Login card: «ورود» (SMS code or password) and «ثبت‌نام» (simple sign-up, no SMS). */
export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  return (
    <Card className="space-y-6 p-6 shadow-float sm:p-7">
      <div
        role="tablist"
        aria-label="نوع ورود"
        className="grid grid-cols-2 gap-1 rounded-2xl bg-surface-sunken p-1.5"
      >
        <Tab active={mode === "signin"} onClick={() => setMode("signin")}>
          ورود
        </Tab>
        <Tab active={mode === "signup"} onClick={() => setMode("signup")}>
          ثبت‌نام
        </Tab>
      </div>
      {mode === "signin" ? (
        <SignInPanel next={next} onSignUp={() => setMode("signup")} />
      ) : (
        <SignUpPanel next={next} onSignIn={() => setMode("signin")} />
      )}
    </Card>
  );
}

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "h-10 rounded-xl text-sm font-black transition-all",
        active
          ? "bg-surface text-foreground shadow-card"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function SignInPanel({ next, onSignUp }: { next: string; onSignUp: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phoneInput, setPhoneInput] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  useEffect(() => {
    if (step === "otp") codeRef.current?.focus();
  }, [step]);

  function done() {
    // The target page sends users without a name to /welcome.
    router.replace(next as Route);
    router.refresh();
  }

  function readPhone(): string | null {
    const parsed = phoneSchema.safeParse(phoneInput);
    if (!parsed.success) {
      setError(parsed.error.issues[0]!.message);
      return null;
    }
    setPhone(parsed.data);
    return parsed.data;
  }

  async function sendCode(target: string) {
    setError(null);
    setPending(true);
    const { error } = await authClient.phoneNumber.sendOtp({ phoneNumber: target });
    setPending(false);
    if (error) {
      const retry = (error as AuthErrorLike & { retryAfter?: number }).retryAfter;
      if (error.code === "OTP_COOLDOWN") {
        // A code was sent moments ago: go to the code step and wait out the timer.
        setStep("otp");
        setResendIn(retry ?? RESEND_SECONDS);
        return;
      }
      setError(authErrorMessage(error));
      return;
    }
    setCode("");
    setStep("otp");
    setResendIn(RESEND_SECONDS);
  }

  async function onPhoneSubmit(e: FormEvent) {
    e.preventDefault();
    const target = readPhone();
    if (target) await sendCode(target);
  }

  async function verify(value: string) {
    const parsed = otpSchema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]!.message);
      return;
    }
    setError(null);
    setPending(true);
    const { error } = await authClient.phoneNumber.verify({
      phoneNumber: phone,
      code: parsed.data,
    });
    if (error) {
      setPending(false);
      setCode("");
      setError(authErrorMessage(error));
      return;
    }
    done();
  }

  async function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    const target = readPhone();
    if (!target) return;
    const parsed = passwordSchema.safeParse(password);
    if (!parsed.success) {
      setError(parsed.error.issues[0]!.message);
      return;
    }
    setError(null);
    setPending(true);
    const { error } = await authClient.signIn.phoneNumber({ phoneNumber: target, password });
    if (error) {
      setPending(false);
      setError(authErrorMessage(error));
      return;
    }
    done();
  }

  function goTo(s: Step) {
    setError(null);
    setStep(s);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold">
          {step === "otp" ? "کد تأیید را وارد کنید" : "ورود به حساب"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {step === "otp"
            ? `کد ۶ رقمی به ${toPersianDigits(phone)} پیامک شد.`
            : step === "password"
              ? "با شماره موبایل و رمز عبور وارد شوید."
              : "با کد پیامکی وارد شوید. اگر حساب ندارید، با همین کد ساخته می‌شود."}
        </p>
      </div>

      {step === "phone" && (
        <form onSubmit={onPhoneSubmit} className="space-y-4" noValidate>
          <PhoneField value={phoneInput} onChange={setPhoneInput} />
          {error && <ErrorText>{error}</ErrorText>}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <MessageSquareText />}
            دریافت کد تأیید
          </Button>
          <Button type="button" variant="link" className="w-full" onClick={() => goTo("password")}>
            <KeyRound /> ورود با رمز عبور
          </Button>
        </form>
      )}

      {step === "otp" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void verify(code);
          }}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="code" className="sr-only">
              کد تأیید
            </Label>
            <Input
              ref={codeRef}
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              maxLength={6}
              placeholder="------"
              className="h-14 text-center text-2xl font-bold tracking-[0.6em]"
              value={code}
              aria-invalid={!!error}
              disabled={pending}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^\d۰-۹٠-٩]/g, "").slice(0, 6);
                setCode(digits);
                if (digits.length === 6) void verify(digits);
              }}
            />
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <Button type="submit" size="lg" className="w-full" disabled={pending || code.length < 6}>
            {pending && <Loader2 className="animate-spin" />}
            تأیید و ورود
          </Button>
          <div className="flex items-center justify-between text-sm">
            <Button type="button" variant="ghost" size="sm" onClick={() => goTo("phone")}>
              <ArrowRight /> تغییر شماره
            </Button>
            {resendIn > 0 ? (
              <span className="text-muted-foreground">
                ارسال دوباره تا {toPersianDigits(resendIn)} ثانیه
              </span>
            ) : (
              <Button
                type="button"
                variant="link"
                size="sm"
                disabled={pending}
                onClick={() => void sendCode(phone)}
              >
                ارسال دوباره کد
              </Button>
            )}
          </div>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={onPasswordSubmit} className="space-y-4" noValidate>
          <PhoneField value={phoneInput} onChange={setPhoneInput} />
          <div className="space-y-2">
            <Label htmlFor="password">رمز عبور</Label>
            <Input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            ورود
          </Button>
          <Button type="button" variant="link" className="w-full" onClick={() => goTo("phone")}>
            <MessageSquareText /> ورود با کد پیامکی (رمز را فراموش کرده‌ام)
          </Button>
        </form>
      )}
      <p className="text-center text-sm text-muted-foreground">
        پیامک در دسترس نیست؟{" "}
        <button
          type="button"
          className="font-bold text-accent hover:underline dark:text-insight-300"
          onClick={onSignUp}
        >
          ثبت‌نام ساده با رمز عبور
        </button>
      </p>
    </div>
  );
}

function PhoneField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="phone">شماره موبایل</Label>
      <Input
        id="phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        placeholder="09123456789"
        className="text-left text-lg tracking-wider"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
      />
    </div>
  );
}

function ErrorText({ children }: { children: string }) {
  return (
    <p role="alert" className="text-sm font-bold text-danger-600 dark:text-danger-400">
      {children}
    </p>
  );
}

function SignUpPanel({ next, onSignIn }: { next: string; onSignIn: () => void }) {
  const [state, action, pending] = useActionState<SignUpState, FormData>(signUpAction, {});
  const e = state.errors ?? {};

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold">ثبت‌نام ساده</h1>
        <p className="text-sm text-muted-foreground">
          بدون پیامک، با نام، شماره موبایل و رمز عبور حساب بسازید.
        </p>
      </div>

      {/* key: remount with the echoed values after a failed submit */}
      <form action={action} className="space-y-4" noValidate key={JSON.stringify(state.values)}>
        <input type="hidden" name="next" value={next} />
        <Field id="su-name" label="نام و نام خانوادگی" error={e.name}>
          <Input
            id="su-name"
            name="name"
            autoComplete="name"
            defaultValue={state.values?.name}
            aria-invalid={!!e.name}
            autoFocus
          />
        </Field>
        <Field id="su-phone" label="شماره موبایل" error={e.phone}>
          <Input
            id="su-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="09123456789"
            className="text-left text-lg tracking-wider"
            defaultValue={state.values?.phone}
            aria-invalid={!!e.phone}
          />
        </Field>
        <Field id="su-password" label="رمز عبور" error={e.password} hint="حداقل ۸ کاراکتر">
          <Input
            id="su-password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            aria-invalid={!!e.password}
          />
        </Field>
        {e.form && <ErrorText>{e.form}</ErrorText>}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <UserPlus />}
          ساخت حساب
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        حساب دارید یا با پیامک راحت‌ترید؟{" "}
        <button
          type="button"
          className="font-bold text-accent hover:underline dark:text-insight-300"
          onClick={onSignIn}
        >
          ورود
        </button>
      </p>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <ErrorText>{error}</ErrorText>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
