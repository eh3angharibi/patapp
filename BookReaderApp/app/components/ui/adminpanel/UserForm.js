"use client";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import Alert from "./Alert";
import { validatePhone, validateName } from "@/app/lib/validators";

/* تبدیل ارقام فارسی به انگلیسی */
function digitsFaToEn(str = "") {
  return str.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}
const normalizePhone = (val = "") => digitsFaToEn(val).trim();

export default function UserForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting,
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      phone: "",
      isAdmin: "false",
      isActive: "true",
    },
    mode: "onChange",
  });

  // ست کردن مقادیر اولیه برای ویرایش
  useEffect(() => {
    if (initialData) {
      setValue("name", initialData.name || "");
      setValue(
        "phone",
        initialData.phone ? normalizePhone(initialData.phone) : ""
      );
      setValue("isAdmin", initialData.isAdmin ? "true" : "false");
      setValue("isActive", initialData.isActive ? "true" : "false");
    }
  }, [initialData, setValue]);

  // تبدیل مقادیر رشته‌ای به boolean قبل از ارسال
  const onSubmitWrapper = async (data) => {
    const parsedData = {
      ...data,
      phone: normalizePhone(data.phone),
      isAdmin: data.isAdmin === "true",
      isActive: data.isActive === "true",
    };
    await onSubmit(parsedData); // اطمینان از await برای همگام‌سازی
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 w-full max-w-md">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        {initialData?._id ? "ویرایش کاربر" : "افزودن کاربر"}
      </h2>
      <form onSubmit={handleSubmit(onSubmitWrapper)} className="space-y-4">
        {/* نام */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام
          </label>
          <input
            {...register("name", {
              required: "نام الزامی است",
              validate: (value) => {
                const validation = validateName(value);
                return validation.valid || validation.message;
              },
            })}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
            autoComplete="off"
            disabled={isSubmitting}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* شماره موبایل */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            شماره موبایل
          </label>
          <input
            {...register("phone", {
              required: "شماره موبایل الزامی است",
              validate: (value) => {
                const normalizedValue = normalizePhone(value);
                const validation = validatePhone(normalizedValue);
                return validation.valid || validation.message;
              },
            })}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
            autoComplete="off"
            disabled={isSubmitting}
            onChange={(e) =>
              setValue("phone", normalizePhone(e.target.value), {
                shouldValidate: true,
              })
            }
          />
          {errors.phone && (
            <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
          )}
        </div>

        {/* نقش */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نقش
          </label>
          <select
            {...register("isAdmin", {
              required: "نقش الزامی است",
              validate: (value) =>
                ["true", "false"].includes(value) || "نقش نامعتبر است",
            })}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring focus:ring-green-200 focus:border-green-400"
            disabled={isSubmitting}
          >
            <option value="false">کاربر</option>
            <option value="true">ادمین</option>
          </select>
          {errors.isAdmin && (
            <p className="text-red-500 text-sm mt-1">
              {errors.isAdmin.message}
            </p>
          )}
        </div>

        {/* وضعیت */}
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
            disabled={isSubmitting}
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

        {/* دکمه‌ها */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition"
            disabled={isSubmitting}
          >
            انصراف
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded blue-add-btn text-white transition"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "در حال پردازش..."
              : initialData?._id
              ? "ذخیره تغییرات"
              : "افزودن کاربر"}
          </button>
        </div>
      </form>
    </div>
  );
}
