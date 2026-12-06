"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FaFileAlt, FaImage, FaPodcast } from "react-icons/fa";
import Alert from "./Alert";
import Spinner from "./Spinner";
import FileUpload from "@/app/components/ui/FileUpload";
import { validateTitle, validateContent } from "@/app/lib/validators";

export default function SectionForm({
  initialData = {},
  bookId,
  bookTitle = "بدون عنوان",
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: "",
      content: "",
      order: 1,
      image: { url: "", alt: "", caption: "" },
      podcast: { url: "", duration: 0, title: "", description: "" },
    },
    mode: "onChange",
  });
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);
  const [activeTab, setActiveTab] = useState("text"); // text, image, podcast

  // Watch form values for validation
  const watchedValues = watch();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/auth?redirect=/admin/books/${bookId}/sections`);
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router, bookId]);

  useEffect(() => {
    if (initialData?._id) {
      setValue("title", initialData.title || "", { shouldValidate: false });
      setValue("content", initialData.content || "", { shouldValidate: false });
      setValue("order", initialData.order || 1, { shouldValidate: false });
      setValue("image", {
        url: initialData.image?.url || "",
        alt: initialData.image?.alt || "",
        caption: initialData.image?.caption || "",
      }, { shouldValidate: false });
      setValue("podcast", {
        url: initialData.podcast?.url || "",
        duration: initialData.podcast?.duration || 0,
        title: initialData.podcast?.title || "",
        description: initialData.podcast?.description || "",
      }, { shouldValidate: false });
    }
  }, [initialData, setValue]);

  // اعتبارسنجی سفارشی: حداقل یکی از محتواها باید وجود داشته باشد
  const validateContentPresence = () => {
    const hasContent = watchedValues.content && watchedValues.content.trim().length > 0;
    const hasImage = watchedValues.image?.url && watchedValues.image.url.trim().length > 0;
    const hasPodcast = watchedValues.podcast?.url && watchedValues.podcast.url.trim().length > 0;
    
    return hasContent || hasImage || hasPodcast;
  };

  const onSubmit = async (data) => {
    if (isSubmittingLocal) return;
    setIsSubmittingLocal(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (!bookId) {
        throw new Error("شناسه کتاب نامعتبر است");
      }

      // اعتبارسنجی نهایی
      if (!validateContentPresence()) {
        throw new Error("حداقل یکی از موارد زیر باید پر شود: متن، تصویر یا پادکست");
      }

      const body = JSON.stringify({ ...data, bookId });
      const res = await fetch(
        initialData._id
          ? `/api/admin/sections/${initialData._id}`
          : "/api/admin/sections",
        {
          method: initialData._id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body,
        }
      );
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در ذخیره بخش");
      }
      setSuccessMessage("بخش با موفقیت ذخیره شد");
      setTimeout(() => {
        router.push(`/admin/books/${bookId}/sections`);
      }, 2000);
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "خطا در ذخیره بخش";
      setError(message);
      setTimeout(() => {
        router.push(`/admin/books/${bookId}/sections`);
      }, 2000);
    }
  };

  const onCancel = () => {
    if (!isSubmittingLocal) {
      router.push(`/admin/books/${bookId}/sections`);
    }
  };

  if (status === "loading") {
    return <Spinner />;
  }

  return (
    <>
      {successMessage && <Alert type="success" message={successMessage} />}
      {error && <Alert type="error" message={error} />}
      <div className="bg-white shadow rounded-lg p-6 w-full max-w-2xl">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          {initialData._id ? "ویرایش بخش" : "افزودن بخش جدید"}
        </h2>
        <p className="text-blue-600 mb-4">
          کتاب:
          <span className="text-blue-600 break-words">
            {bookTitle.length > 10 ? bookTitle.slice(0, 10) + "..." : bookTitle}
          </span>
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* فیلدهای مشترک */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              عنوان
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
              autoComplete="off"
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
              ترتیب
            </label>
            <input
              type="number"
              {...register("order", {
                required: "ترتیب الزامی است",
                min: { value: 1, message: "ترتیب باید عدد مثبت باشد" },
              })}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
              autoComplete="off"
              disabled={isSubmittingLocal}
            />
            {errors.order && (
              <p className="text-red-500 text-sm mt-1">
                {errors.order.message}
              </p>
            )}
          </div>

          {/* تب‌های محتوا */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              نوع محتوا
            </label>
            <div className="flex border-b border-gray-200">
              <button
                type="button"
                onClick={() => setActiveTab("text")}
                className={`px-4 py-2 text-sm font-medium flex items-center gap-2 ${
                  activeTab === "text"
                    ? "text-green-600 border-b-2 border-green-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <FaFileAlt className="w-4 h-4" />
                متن
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("image")}
                className={`px-4 py-2 text-sm font-medium flex items-center gap-2 ${
                  activeTab === "image"
                    ? "text-green-600 border-b-2 border-green-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <FaImage className="w-4 h-4" />
                تصویر
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("podcast")}
                className={`px-4 py-2 text-sm font-medium flex items-center gap-2 ${
                  activeTab === "podcast"
                    ? "text-green-600 border-b-2 border-green-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <FaPodcast className="w-4 h-4" />
                پادکست
              </button>
            </div>
          </div>

          {/* محتوای متنی */}
          {activeTab === "text" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                محتوای متنی
              </label>
              <textarea
                {...register("content", {
                  validate: (value) => {
                    if (!value || value.trim().length === 0) return true; // اختیاری
                    const validation = validateContent(value);
                    return validation.valid || validation.message;
                  },
                })}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400 min-h-[200px] max-h-[500px] resize-y"
                rows="12"
                autoComplete="off"
                disabled={isSubmittingLocal}
                placeholder="متن بخش را اینجا بنویسید..."
              />
              {errors.content && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.content.message}
                </p>
              )}
            </div>
          )}

          {/* تصویر */}
          {activeTab === "image" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اپلود تصویر
                </label>
                <FileUpload
                  type="image"
                  onUpload={(file) => {
                    setValue("image.url", file.url);
                    setValue("image.filename", file.filename);
                  }}
                  onRemove={() => {
                    setValue("image.url", "");
                    setValue("image.filename", "");
                  }}
                  currentFile={watchedValues.image?.url ? {
                    url: watchedValues.image.url,
                    filename: watchedValues.image.filename || "تصویر",
                    size: 0
                  } : null}
                  disabled={isSubmittingLocal}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  متن جایگزین (Alt Text)
                </label>
                <input
                  {...register("image.alt")}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
                  placeholder="توضیح کوتاه تصویر"
                  disabled={isSubmittingLocal}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  زیرنویس تصویر
                </label>
                <input
                  {...register("image.caption")}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
                  placeholder="زیرنویس تصویر (اختیاری)"
                  disabled={isSubmittingLocal}
                />
              </div>
            </div>
          )}

          {/* پادکست */}
          {activeTab === "podcast" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اپلود فایل صوتی
                </label>
                <FileUpload
                  type="audio"
                  onUpload={(file) => {
                    setValue("podcast.url", file.url);
                    setValue("podcast.filename", file.filename);
                    // اگر مدت زمان در فایل موجود است، آن را تنظیم کن
                    if (file.duration) {
                      setValue("podcast.duration", file.duration);
                    }
                  }}
                  onRemove={() => {
                    setValue("podcast.url", "");
                    setValue("podcast.filename", "");
                  }}
                  currentFile={watchedValues.podcast?.url ? {
                    url: watchedValues.podcast.url,
                    filename: watchedValues.podcast.filename || "فایل صوتی",
                    size: 0
                  } : null}
                  disabled={isSubmittingLocal}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان پادکست
                </label>
                <input
                  {...register("podcast.title")}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
                  placeholder="عنوان پادکست"
                  disabled={isSubmittingLocal}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  مدت زمان (ثانیه) - خودکار تشخیص داده می‌شود
                </label>
                <input
                  {...register("podcast.duration", {
                    valueAsNumber: true,
                    min: { value: 0, message: "مدت زمان باید عدد مثبت باشد" },
                  })}
                  type="number"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
                  placeholder="خودکار تشخیص داده می‌شود"
                  disabled={isSubmittingLocal}
                />
                {errors.podcast?.duration && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.podcast.duration.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  توضیحات پادکست
                </label>
                <textarea
                  {...register("podcast.description")}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
                  rows="4"
                  placeholder="توضیحات پادکست (اختیاری)"
                  disabled={isSubmittingLocal}
                />
              </div>
            </div>
          )}

          {/* پیام اعتبارسنجی */}
          {!validateContentPresence() && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-red-600 text-sm">
                ⚠️ حداقل یکی از موارد زیر باید پر شود: متن، تصویر یا پادکست
              </p>
            </div>
          )}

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
              className="px-4 py-2 rounded blue-add-btn text-white transition disabled:opacity-50"
              disabled={isSubmittingLocal || !validateContentPresence()}
            >
              {isSubmittingLocal
                ? "در حال پردازش..."
                : initialData._id
                ? "ذخیره تغییرات"
                : "افزودن بخش"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}