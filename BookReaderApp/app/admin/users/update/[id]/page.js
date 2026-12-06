"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Alert from "@/app/components/ui/adminpanel/Alert";
import Spinner from "@/app/components/ui/adminpanel/Spinner";
import UserForm from "@/app/components/ui/adminpanel/UserForm";
import mongoose from "mongoose";

export default function UpdateUser() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session, status } = useSession();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/auth?redirect=/admin/users/edit/${id}`);
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router, id]);

  useEffect(() => {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      setError("شناسه کاربر نامعتبر است");
      setLoading(false);
      return;
    }
    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/users/${id}`);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || "کاربر یافت نشد");
        }
        const { data } = await res.json();
        setInitialData(data);
        setLoading(false);
      } catch (err) {
        const message =
          process.env.NODE_ENV === "production"
            ? "خطای سرور"
            : err.message || "مشکلی در بارگذاری کاربر پیش آمد";
        setError(message);
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const onSubmit = async ({ name, phone, isAdmin, isActive }) => {
    if (isSubmittingLocal) {
      return;
    }
    setIsSubmittingLocal(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("شناسه کاربر نامعتبر است");
      }
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, isAdmin, isActive }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در به‌روزرسانی کاربر");
      }
      setSuccessMessage("کاربر با موفقیت به‌روزرسانی شد");
      setTimeout(() => {
        router.push("/admin/users");
        // setIsSubmittingLocal(false); // این خط حذف شده تا فرم غیرفعال بماند
      }, 2000);
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "مشکلی در به‌روزرسانی کاربر پیش آمد";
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

  if (status === "loading" || loading) {
    return <Spinner />;
  }

  if (error && !successMessage) {
    return (
      <div className="flex justify-center items-center flex-col">
        <Alert type="error" message={error} />
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center flex-col">
      {successMessage && <Alert type="success" message={successMessage} />}
      {error && <Alert type="error" message={error} />}
      <UserForm
        initialData={initialData}
        onSubmit={onSubmit}
        onCancel={onCancel}
        isSubmitting={isSubmittingLocal}
      />
    </div>
  );
}