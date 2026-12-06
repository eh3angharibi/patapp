"use client";
import { useRef, useState, useEffect, Suspense } from "react";
import { useSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import NoAuthWrapper from "../components/auth/NoAuthWrapper";
import Image from "next/image";
import { useStep } from "../context/StepContext";
import {
  validatePhone,
  validateName,
  validateOTP,
  validatePassword,
} from "../lib/validators";

/* تبدیل ارقام فارسی به انگلیسی */
function digitsFaToEn(str = "") {
  return str.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}
const normalizePhone = (val = "") => digitsFaToEn(val).trim();

function AuthPageContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { step, setStep } = useStep();
  const [phone, setPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [code, setCode] = useState(Array(6).fill(""));
  const [name, setName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const codeRef = useRef([]);

  useEffect(() => {
    if (status === "authenticated") {
      const redirectTo = searchParams.get("redirect") || "/";
      router.push(redirectTo);
    }
  }, [status, router, searchParams]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => {
      setTimeLeft((p) => (p <= 1 ? 0 : p - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  const sendOtp = async (phoneNumber) => {
    setError("");
    setSuccess("");
    setResendLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "خطا در ارسال کد تایید.");
        return { ok: false, data };
      }
      setIsRegistered(Boolean(data.isRegistered));
      if (data.expiresAt) {
        const expiresMs =
          typeof data.expiresAt === "number"
            ? data.expiresAt
            : new Date(data.expiresAt).getTime();
        const diff = Math.floor((expiresMs - Date.now()) / 1000);
        setTimeLeft(diff > 0 ? diff : 0);
      } else if (data.expiresSec) {
        setTimeLeft(Number(data.expiresSec) || 0);
      } else {
        setTimeLeft(120);
      }
      localStorage.setItem(`lastOtp_${phoneNumber}`, Date.now().toString());
      return { ok: true, data };
    } catch (e) {
      console.error("Send-otp error:", e);
      setError("خطایی هنگام ارسال رخ داد.");
      return { ok: false, data: null };
    } finally {
      setResendLoading(false);
    }
  };

  const handlePasswordLogin = async () => {
    setError("");
    setSuccess("");
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
      setError(phoneValidation.message);
      return;
    }
    const pv = validatePassword(loginPassword);
    if (!pv.valid) {
      setError(pv.message);
      return;
    }
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        phone: phoneValidation.phone,
        password: loginPassword,
        redirect: false,
      });
      if (result?.ok) {
        setSuccess("ورود موفق");
        const redirectTo = searchParams.get("redirect") || "/";
        router.push(redirectTo);
      } else {
        setError(result?.error || "ورود ناموفق");
      }
    } catch (e) {
      console.error(e);
      setError("خطا در ورود");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtpClick = async () => {
    setError("");
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
      setError(phoneValidation.message);
      return;
    }
    setLoading(true);
    const result = await sendOtp(phoneValidation.phone);
    setLoading(false);
    if (result.ok) {
      setStep(3);
      setCode(Array(6).fill(""));
      setTimeout(() => codeRef.current[0]?.focus(), 120);
    }
  };

  const verifyOtp = async (codeStr) => {
    if (verifyingOtp) return;
    setError("");
    setSuccess("");
    setVerifyingOtp(true);
    try {
      const cleanPhone = normalizePhone(phone);
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone, code: codeStr }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "کد تایید اشتباه است.");
        if (data.message && /منقضی/i.test(data.message)) {
          setTimeLeft(0);
        }
        return { ok: false, data };
      }

      if (data.isRegistered) {
        const result = await signIn("credentials", {
          phone: cleanPhone,
          code: codeStr,
          redirect: false,
        });

        if (result?.ok) {
          setSuccess("ورود موفق");
          const redirectTo = searchParams.get("redirect") || "/";
          router.push(redirectTo);
        } else {
          setError("خطا در ورود. لطفاً دوباره تلاش کنید.");
        }
      } else {
        if (data.user && data.user.name) {
          const result = await signIn("credentials", {
            phone: cleanPhone,
            code: codeStr,
            redirect: false,
          });

          if (result?.ok) {
            setSuccess("ورود موفق");
            const redirectTo = searchParams.get("redirect") || "/";
            router.push(redirectTo);
          } else {
            setError("خطا در ورود. لطفاً دوباره تلاش کنید.");
          }
        } else {
          setStep(4);
        }
      }
      return { ok: true, data };
    } catch (e) {
      console.error("Verify-otp error:", e);
      setError("خطایی در تایید کد رخ داد.");
      return { ok: false, data: null };
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleNext = async () => {
    setError("");
    setSuccess("");

    if (step === 0) {
      setStep(1);
      return;
    }

    if (step === 1) {
      const phoneValidation = validatePhone(phone);
      if (!phoneValidation.valid) {
        setError(phoneValidation.message);
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      setStep(1);
      return;
    }

    if (step === 3) {
      const joined = code.join("");
      const otpValidation = validateOTP(joined);
      if (!otpValidation.valid) {
        setError(otpValidation.message);
        return;
      }
      await verifyOtp(joined);
      return;
    }

    if (step === 4) {
      const nameValidation = validateName(name);
      if (!nameValidation.valid) {
        setError(nameValidation.message);
        return;
      }
      const passValidation = validatePassword(regPassword);
      if (!passValidation.valid) {
        setError(passValidation.message);
        return;
      }
      setLoading(true);
      try {
        const cleanPhone = normalizePhone(phone);
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nameValidation.name,
            phone: cleanPhone,
            password: passValidation.password,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || "خطا در ثبت‌نام.");
        } else {
          setSuccess("ثبت‌نام موفق");
          const result = await signIn("credentials", {
            phone: cleanPhone,
            password: regPassword,
            redirect: false,
          });

          if (result?.ok) {
            const redirectTo = searchParams.get("redirect") || "/";
            router.push(redirectTo);
          } else {
            setError("خطا در ورود بعد از ثبت‌نام. لطفاً دوباره تلاش کنید.");
          }
        }
      } catch (e) {
        console.error("Register error:", e);
        setError("خطایی رخ داده است.");
      } finally {
        setLoading(false);
      }
      return;
    }
  };

  const handleCodeChange = (rawVal, i) => {
    const val = digitsFaToEn(String(rawVal || ""));
    if (!/^\d?$/.test(val)) return;
    const next = [...code];
    next[i] = val;
    setCode(next);

    if (val && i < 5) codeRef.current[i + 1]?.focus();

    if (next.every((d) => d !== "")) {
      const codeStr = next.join("");
      setTimeout(() => {
        verifyOtp(codeStr);
      }, 120);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0 || resendLoading) return;

    const now = Date.now();
    const lastOtpTime = localStorage.getItem(`lastOtp_${phone}`);
    if (lastOtpTime) {
      const timeSinceLastOtp = now - parseInt(lastOtpTime);
      const twoMinutes = 2 * 60 * 1000;

      if (timeSinceLastOtp < twoMinutes) {
        const remainingTime = Math.ceil((twoMinutes - timeSinceLastOtp) / 1000);
        setError(`لطفاً ${remainingTime} ثانیه دیگر تلاش کنید.`);
        return;
      }
    }

    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
      setError(phoneValidation.message);
      setStep(1);
      return;
    }
    const result = await sendOtp(phoneValidation.phone);
    if (result.ok) {
      setCode(Array(6).fill(""));
      setTimeout(() => codeRef.current[0]?.focus(), 120);
      localStorage.setItem(`lastOtp_${phone}`, now.toString());
    }
  };

  const renderContent = () => {
    if (step === 0) {
      return <Image src={"/logo.png"} width={130} height={130} alt="logo" />;
    }
    if (step === 1) {
      return (
        <input
          type="tel"
          placeholder="شماره موبایل"
          className="auth-input text-left"
          value={phone}
          onChange={(e) => setPhone(normalizePhone(e.target.value))}
          disabled={loading}
        />
      );
    }

    if (step === 2) {
      return (
        <div className="flex flex-col items-center gap-4 w-full max-w-sm">
          <input
            type="password"
            placeholder="رمز عبور"
            className="auth-input text-left"
            dir="ltr"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            disabled={loading}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={handlePasswordLogin}
            disabled={loading}
            className="w-full rounded-lg bg-white/20 px-4 py-3 text-white hover:bg-white/30 disabled:opacity-50"
          >
            {loading ? "..." : "ورود با رمز عبور"}
          </button>
          <p className="text-sm text-white/80">یا</p>
          <button
            type="button"
            onClick={handleSendOtpClick}
            disabled={loading || resendLoading}
            className="w-full rounded-lg border border-white/40 px-4 py-3 text-white hover:bg-white/10 disabled:opacity-50"
          >
            {loading ? "..." : "دریافت کد یکبار مصرف"}
          </button>
        </div>
      );
    }

    if (step === 3) {
      return (
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="flex gap-2 justify-center" dir="ltr">
            {code.map((c, i) => (
              <input
                key={i}
                ref={(el) => (codeRef.current[i] = el)}
                type="text"
                maxLength={1}
                inputMode="numeric"
                className="auth-code-input"
                style={{ direction: "ltr", textAlign: "center" }}
                value={c}
                onChange={(e) => handleCodeChange(e.target.value, i)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !c && i > 0)
                    codeRef.current[i - 1]?.focus();
                }}
              />
            ))}
          </div>

          {timeLeft > 0 ? (
            <p className="text-sm text-white">
              ارسال مجدد بعد از: {Math.floor(timeLeft / 60)}:
              {String(timeLeft % 60).padStart(2, "0")}
            </p>
          ) : (
            <button
              onClick={handleResend}
              disabled={resendLoading}
              className="auth-resend"
            >
              {resendLoading ? "در حال ارسال..." : "ارسال مجدد کد"}
            </button>
          )}
        </div>
      );
    }

    if (step === 4 && !isRegistered) {
      return (
        <div className="flex flex-col gap-4 w-full">
          <input
            type="text"
            dir="rtl"
            placeholder="نام و نام خانوادگی"
            className="auth-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
          <input
            type="password"
            dir="ltr"
            placeholder="رمز عبور (حداقل ۸ کاراکتر)"
            className="auth-input text-left"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            disabled={loading}
            autoComplete="new-password"
          />
        </div>
      );
    }

    return null;
  };

  const buttonLabel = () => {
    if (step === 0) return "ورود به برنامه";
    if (step === 1) return "بعدی";
    if (step === 2) return "بازگشت";
    if (step === 3) return verifyingOtp ? "...در حال تایید" : "بعدی";
    if (step === 4) return loading ? "...در حال انتظار" : "ثبت‌نام";
    return "ادامه";
  };

  return (
    <NoAuthWrapper>
      <div className="auth-container">
        <div className="auth-middle">
          {error && <div className="auth-message error">{error}</div>}
          {success && <div className="auth-message success">{success}</div>}
          <div className="flex items-center justify-center w-full mt-6">
            {renderContent()}
          </div>
        </div>

        <div className="auth-bottom w-full">
          <button
            onClick={handleNext}
            className="auth-button"
            disabled={loading || verifyingOtp}
          >
            {buttonLabel()}
          </button>
        </div>
      </div>
    </NoAuthWrapper>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthPageContent />
    </Suspense>
  );
}
