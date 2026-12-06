"use client";

import { ArrowRight, KeyRound, Loader2, MessageSquareText } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage, type AuthErrorLike } from "@/lib/auth-errors";
import { toPersianDigits } from "@/lib/persian";
import { otpSchema, passwordSchema, phoneSchema } from "@/lib/validation";

type Step = "phone" | "otp" | "password";

const RESEND_SECONDS = 60;

export function LoginForm({ next }: { next: string }) {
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
    <Card className="space-y-6 p-6 shadow-lg">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-bold">
          {step === "otp" ? "کد تأیید را وارد کنید" : "ورود یا ثبت‌نام"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {step === "otp"
            ? `کد ۶ رقمی به ${toPersianDigits(phone)} پیامک شد.`
            : step === "password"
              ? "با شماره موبایل و رمز عبور وارد شوید."
              : "شماره موبایل خود را وارد کنید تا کد تأیید برایتان ارسال شود."}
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
    </Card>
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
    <p role="alert" className="text-sm font-medium text-destructive">
      {children}
    </p>
  );
}
