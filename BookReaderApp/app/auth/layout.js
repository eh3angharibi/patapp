"use client";
import { useStep, StepProvider } from "../context/StepContext";

function Logo() {
  const { step } = useStep();
  if (step === 0) return null;

  return <img src="/logo.png" alt="Logo" className="auth-logo" />;
}

export default function AuthLayout({ children }) {
  return (
    <StepProvider>
      <div className="layout">
        <div className="layout-overlay" />
        <Logo />
        <div className="layout-content">{children}</div>
      </div>
    </StepProvider>
  );
}
