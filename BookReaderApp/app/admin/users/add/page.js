"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Alert from "@/app/components/ui/adminpanel/Alert";
import Spinner from "@/app/components/ui/adminpanel/Spinner";
import UserForm from "@/app/components/ui/adminpanel/UserForm";

export default function AddUser() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth?redirect=/admin/users/add");
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router]);

  const onSubmit = async ({ name, phone, isAdmin, isActive }) => {
    if (isSubmittingLocal) {
      return;
    }
    setIsSubmittingLocal(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch(`/api/admin/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, isAdmin, isActive }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در ایجاد کاربر");
      }

      setSuccessMessage("کاربر با موفقیت اضافه شد");
      setTimeout(() => {
        router.push("/admin/users");
        // setIsSubmittingLocal(false); // این خط حذف شده تا فرم غیرفعال بماند
      }, 2000);
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "مشکلی در ایجاد کاربر پیش آمد";
      setError(message);
      setTimeout(() => {
        router.push("/admin/users");
        // setIsSubmittingLocal(false); // این خط حذف شده تا فرم غیرفعال بماند
      }, 2000);
    }
    // setIsSubmittingLocal در finally حذف شده
  };

  const onCancel = () => {
    if (!isSubmittingLocal) {
      router.push("/admin/users");
    }
  };

  if (status === "loading") {
    return <Spinner />;
  }

  return (
    <div className="flex justify-center items-center flex-col">
      {successMessage && <Alert type="success" message={successMessage} />}
      {error && <Alert type="error" message={error} />}
      <UserForm
        onSubmit={onSubmit}
        onCancel={onCancel}
        isSubmitting={isSubmittingLocal}
      />
    </div>
  );
}