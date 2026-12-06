"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import Alert from "./Alert";
import Spinner from "./Spinner";
import { validateTitle } from "@/app/lib/validators";

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export default function BookForm({ initialData = null }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    initialData?.coverImage || ""
  );
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false); // متغیر محلی برای مدیریت حالت

  const defaultValues = useMemo(
    () => ({
      title: initialData?.title || "",
      order: initialData?.order || 1,
      isActive: initialData?.isActive ? "true" : "false",
    }),
    [initialData]
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues,
    mode: "onChange",
  });

  useEffect(() => {
    if (initialData) {
      setValue("title", initialData.title || "");
      setValue("order", initialData.order || 1);
      setValue("isActive", initialData.isActive ? "true" : "false");
      setImagePreview(initialData.coverImage || "");
    }
  }, [initialData, setValue]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth?redirect=/admin/books/add");
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router]);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setError("فقط فایل‌های JPG، JPEG و PNG مجاز هستند");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError("حجم فایل باید کمتر از ۵ مگابایت باشد");
        return;
      }
      setError(null);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const onSubmitWrapper = async (data) => {
    if (isSubmittingLocal) return;
    setIsSubmittingLocal(true);
    setError(null);
    setSuccessMessage("");

    try {
      const parsedData = {
        ...data,
        isActive: data.isActive === "true",
      };

      const formData = new FormData();
      formData.append("title", parsedData.title);
      formData.append("order", parsedData.order);
      formData.append("isActive", parsedData.isActive);
      if (imageFile) {
        formData.append("coverImage", imageFile);
      }

      const res = await fetch(
        initialData
          ? `/api/admin/books/${initialData._id}`
          : "/api/admin/books",
        {
          method: initialData ? "PATCH" : "POST",
          body: formData,
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در ذخیره کتاب");
      }

      const responseData = await res.json();
      setSuccessMessage(responseData.message);
      setTimeout(() => {
        if (!initialData) {
          router.push(`/admin/books/${responseData.data._id}/sections/add`);
        } else {
          router.push("/admin/books");
          router.refresh();
        }
      }, 2000);
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "خطا در ذخیره کتاب";
      setError(message);
      setTimeout(() => {
        router.push("/admin/books");
      }, 2000);
    }
  };

  const onCancel = () => {
    if (!isSubmittingLocal) {
      router.push("/admin/books");
    }
  };

  if (status === "loading") {
    return <Spinner />;
  }

  return (
    <>
      {successMessage && <Alert type="success" message={successMessage} />}
      {error && <Alert type="error" message={error} />}
      <div className="bg-white shadow rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {initialData ? "ویرایش کتاب" : "افزودن کتاب"}
        </h2>
        <form onSubmit={handleSubmit(onSubmitWrapper)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              عنوان کتاب
            </label>
            <input
              {...register("title", {
                required: "عنوان الزامی است",
                validate: (value) => {
                  const validation = validateTitle(value);
                  return validation.valid || validation.message;
                },
              })}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
              disabled={isSubmittingLocal}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              تصویر کتاب (اختیاری)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleImageChange}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
              disabled={isSubmittingLocal}
            />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="پیش‌نمایش"
                className="mt-2 w-32 h-32 object-cover rounded"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ترتیب
            </label>
            <input
              type="number"
              {...register("order", {
                required: "ترتیب الزامی است",
                min: { value: 1, message: "ترتیب باید عدد مثبت باشد" },
                valueAsNumber: true,
              })}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
              disabled={isSubmittingLocal}
            />
            {errors.order && (
              <p className="text-red-500 text-sm mt-1">
                {errors.order.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              وضعیت
            </label>
            <select
              {...register("isActive", {
                required: "وضعیت الزامی است",
                validate: (value) =>
                  ["true", "false"].includes(value) || "وضعیت نامعتبر است",
              })}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
              defaultValue={initialData?.isActive ? "true" : "false"}
              disabled={isSubmittingLocal}
            >
              <option value="true">فعال</option>
              <option value="false">غیر فعال</option>
            </select>
            {errors.isActive && (
              <p className="text-red-500 text-sm mt-1">
                {errors.isActive.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition"
              disabled={isSubmittingLocal}
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded blue-add-btn text-white"
              disabled={isSubmittingLocal}
            >
              {isSubmittingLocal
                ? "در حال پردازش..."
                : initialData
                ? "ذخیره تغییرات"
                : "افزودن کتاب"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}