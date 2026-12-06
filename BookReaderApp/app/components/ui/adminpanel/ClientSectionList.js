"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { FaEdit, FaTrash, FaPlus, FaFileAlt, FaImage, FaPodcast, FaEye } from "react-icons/fa";
import Alert from "./Alert";
import Spinner from "./Spinner";

// کامپوننت ردیف جدول برای بهینه‌سازی رندر در لیست‌های بزرگ
const SectionRow = React.memo(({ section, bookId, onEdit, onDelete }) => {
  // تشخیص نوع محتوا
  const getContentType = () => {
    const hasContent = section.content && section.content.trim().length > 0;
    const hasImage = section.image && section.image.url && section.image.url.trim().length > 0;
    const hasPodcast = section.podcast && section.podcast.url && section.podcast.url.trim().length > 0;
    
    if (hasContent) return { type: 'text', icon: FaFileAlt, label: 'متن' };
    if (hasImage) return { type: 'image', icon: FaImage, label: 'تصویر' };
    if (hasPodcast) return { type: 'podcast', icon: FaPodcast, label: 'پادکست' };
    return { type: 'none', icon: FaFileAlt, label: 'بدون محتوا' };
  };

  const contentType = getContentType();
  const IconComponent = contentType.icon;

  // نمایش محتوا
  const renderContentPreview = () => {
    if (contentType.type === 'text') {
      return (
        <div className="text-sm text-gray-600">
          {section.content?.slice(0, 50)}...
        </div>
      );
    } else if (contentType.type === 'image') {
      return (
        <div className="flex items-center justify-center gap-2">
          <img
            src={section.image.url}
            alt="پیش‌نمایش"
            className="w-12 h-8 object-cover rounded"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span className="text-sm text-gray-600">تصویر</span>
        </div>
      );
    } else if (contentType.type === 'podcast') {
      return (
        <div className="flex items-center justify-center gap-2">
          <IconComponent className="w-4 h-4 text-green-600" />
          <span className="text-sm text-gray-600">پادکست</span>
        </div>
      );
    }
    return <span className="text-sm text-gray-400">بدون محتوا</span>;
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap text-right text-gray-700">
        <div className="flex items-center gap-2">
          <IconComponent className="w-4 h-4 text-gray-500" />
          <span>
            {section.title?.length > 15
              ? section.title.slice(0, 15) + "..."
              : section.title || "بدون عنوان"}
          </span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
        {renderContentPreview()}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
        {section.order}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2">
        <Link
          href={`/admin/books/${bookId}/sections/show/${section._id}`}
          className="edit-btn me-3"
          title="مشاهده"
        >
          <FaEye />
        </Link>
        <Link
          href={`/admin/books/${bookId}/sections/edit/${section._id}`}
          className="edit-btn me-3"
        >
          <FaEdit />
        </Link>
        <button onClick={() => onDelete(section._id)} className="delete-btn">
          <FaTrash />
        </button>
      </td>
    </tr>
  );
});

export default function ClientSectionList({
  initialSections = [],
  bookId,
  totalSections = 0,
  totalPages = 1,
  initialPage = 1,
  bookTitle = "بدون عنوان",
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [sections, setSections] = useState(initialSections);
  const [page, setPage] = useState(initialPage);
  const [totalSectionsState, setTotalSections] = useState(totalSections); // تعریف state برای totalSections
  const [totalPagesState, setTotalPages] = useState(totalPages); // تعریف state برای totalPages
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteSectionId, setDeleteSectionId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // چک دسترسی ادمین
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/auth?redirect=/admin/books/${bookId}/sections`);
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router, bookId]);

  // به‌روزرسانی بخش‌ها هنگام تغییر صفحه
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.isAdmin) return;

    const fetchSections = async () => {
      try {
        setError(null);
        const res = await fetch(
          `/api/admin/sections?bookId=${bookId}&page=${page}&limit=10`,
          {
            cache: "no-store", // غیرفعال کردن کش
          }
        );
        if (!res.ok) {
          throw new Error("خطا در بارگذاری بخش‌ها");
        }
        const data = await res.json();
        setSections(data.data.sections || []);
        setTotalSections(data.data.totalSections || 0);
        setTotalPages(data.data.totalPages || 1);
      } catch (err) {
        const message =
          process.env.NODE_ENV === "production"
            ? "خطای سرور"
            : err.message || "خطا در بارگذاری بخش‌ها";
        setError(message);
      }
    };

    fetchSections(); // همیشه هنگام تغییر page درخواست را اجرا کن
  }, [page, status, session, bookId]);
  // مدیریت حذف بخش
  const openDeleteModal = (id) => {
    setDeleteSectionId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteSectionId(null);
    setError(null);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/sections/${deleteSectionId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در حذف بخش");
      }
      setSections(
        sections.filter((section) => section._id !== deleteSectionId)
      );
      setTotalSections((prev) => Math.max(0, prev - 1)); // به‌روزرسانی totalSections
      const newTotalPages = Math.ceil((totalSectionsState - 1) / 10);
      setTotalPages(newTotalPages); // به‌روزرسانی totalPages
      if (page > newTotalPages && newTotalPages > 0) {
        setPage(newTotalPages);
      }
      closeDeleteModal();
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "خطا در حذف بخش";
      setError(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  if (status === "loading") {
    return <Spinner />;
  }

  if (error && !showDeleteModal) {
    return <Alert type="error" message={error} />;
  }

  const displayTitle = bookTitle || "بدون عنوان";

  if (sections.length === 0) {
    return (
      <>
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            مدیریت بخش‌ کتاب
            <br />
            <span className="text-blue-600 break-words">
              {displayTitle.length > 10
                ? displayTitle.slice(0, 10) + "..."
                : displayTitle}
            </span>
          </h2>
          <Link
            href={`/admin/books/${bookId}/sections/add`}
            className="flex items-center gap-2 px-4 py-2 text-white rounded blue-add-btn transition"
          >
            <FaPlus size={12} /> افزودن بخش
          </Link>
        </div>
        <p className="text-gray-600 text-center">بخشی یافت نشد</p>
      </>
    );
  }

  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          مدیریت بخش‌ کتاب
          <br />
          <span className="text-blue-600 break-words">
            {displayTitle.length > 10
              ? displayTitle.slice(0, 10) + "..."
              : displayTitle}
          </span>
        </h2>
        <Link
          href={`/admin/books/${bookId}/sections/add`}
          className="flex items-center gap-2 px-4 py-2 text-white rounded blue-add-btn transition"
        >
          <FaPlus size={12} /> افزودن بخش
        </Link>
      </div>

      {error && !showDeleteModal && <Alert type="error" message={error} />}

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full table-auto divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                عنوان
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                محتوا
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                ترتیب
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sections.map((section) => (
              <SectionRow
                key={section._id}
                section={section}
                bookId={bookId}
                onEdit={() =>
                  router.push(
                    `/admin/books/${bookId}/sections/edit/${section._id}`
                  )
                }
                onDelete={openDeleteModal}
              />
            ))}
          </tbody>
        </table>
      </div>

      {totalSectionsState > 10 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => {
              setPage((p) => {
                const newPage = Math.max(1, p - 1);
                return newPage;
              });
            }}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            قبلی
          </button>
          <span className="px-4 py-2">
            صفحه {page} از {totalPagesState}
          </span>
          <button
            onClick={() => {
              setPage((p) => {
                const newPage = Math.min(totalPagesState, p + 1);
                return newPage;
              });
            }}
            disabled={page === totalPagesState}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            بعدی
          </button>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 delete-modal flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              تأیید حذف بخش
            </h3>
            <p className="text-gray-600 mb-6">
              آیا مطمئن هستید که می‌خواهید این بخش را حذف کنید؟ این عملیات قابل
              بازگشت نیست.
            </p>
            {error && <Alert type="error" message={error} />}
            <div className="flex justify-end gap-3">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition"
                disabled={deleteLoading}
              >
                لغو
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded text-white  delete-btn-modal transition"
                disabled={deleteLoading}
              >
                {deleteLoading ? "در حال حذف..." : "حذف"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
