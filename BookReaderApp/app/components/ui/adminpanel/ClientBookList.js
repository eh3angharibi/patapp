"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import Alert from "./Alert";
import Spinner from "./Spinner";

// کامپوننت ردیف جدول برای بهینه‌سازی رندر در لیست‌های بزرگ
const BookRow = React.memo(({ book, onEdit, onDelete }) => (
  <tr className="hover:bg-gray-50">
    <td className="px-6 py-4 whitespace-nowrap text-center">
      {book.coverImage ? (
        <img
          src={book.coverImage}
          alt={book.title}
          className="w-12 h-12 object-cover mx-auto"
        />
      ) : (
        <span className="text-gray-700">بدون تصویر</span>
      )}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {book.title?.length > 15
        ? book.title.slice(0, 15) + "..."
        : book.title || "بدون عنوان"}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {book.isActive ? "فعال" : "غیر فعال"}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {book.order}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center">
      <Link
        href={`/admin/books/${book._id}/sections`}
        className="text-blue-600 hover:underline"
      >
        مدیریت بخش‌ها
      </Link>
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2">
      <Link href={`/admin/books/edit/${book._id}`} className="edit-btn me-3">
        <FaEdit />
      </Link>
      <button onClick={() => onDelete(book._id)} className="delete-btn">
        <FaTrash />
      </button>
    </td>
  </tr>
));

export default function ClientBookList({
  initialBooks = [],
  totalBooks = 0,
  totalPages = 1,
  initialPage = 1,
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [books, setBooks] = useState(initialBooks);
  const [page, setPage] = useState(initialPage);
  const [totalBooksState, setTotalBooks] = useState(totalBooks);
  const [totalPagesState, setTotalPages] = useState(totalPages);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteBookId, setDeleteBookId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // چک دسترسی ادمین
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth?redirect=/admin/books");
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router]);

  // به‌روزرسانی کتاب‌ها
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.isAdmin) return;

    const fetchBooks = async () => {
      try {
        setError(null);
        const res = await fetch(`/api/admin/books?page=${page}&limit=10`, {
          cache: "no-store", // غیرفعال کردن کش کلاینت
        });
        if (!res.ok) {
          throw new Error("خطا در بارگذاری کتاب‌ها");
        }
        const data = await res.json();
        setBooks(data.data.books);
        setTotalBooks(data.data.totalBooks || 0);
        setTotalPages(data.data.totalPages || 1);
      } catch (err) {
        const message =
          process.env.NODE_ENV === "production"
            ? "خطای سرور"
            : err.message || "خطا در بارگذاری کتاب‌ها";
        setError(message);
      }
    };

    fetchBooks();
  }, [page, status, session]);

  // مدیریت حذف کتاب
  const openDeleteModal = (id) => {
    setDeleteBookId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteBookId(null);
    setError(null);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/books/${deleteBookId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در حذف کتاب");
      }
      setBooks(books.filter((book) => book._id !== deleteBookId));
      setTotalBooks((prev) => Math.max(0, prev - 1));
      const newTotalPages = Math.ceil((totalBooksState - 1) / 10);
      if (page > newTotalPages && newTotalPages > 0) {
        setPage(newTotalPages);
      }
      closeDeleteModal();
      router.refresh(); // رفرش داده‌های سرور
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "خطا در حذف کتاب";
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

  if (books.length === 0) {
    return (
      <>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            مدیریت کتاب‌ها
          </h2>
          <Link
            href="/admin/books/add"
            className="flex items-center gap-2 px-4 py-2 text-white rounded blue-add-btn transition"
          >
            <FaPlus size={12} /> افزودن کتاب
          </Link>
        </div>
        <p className="text-gray-600 text-center">کتابی یافت نشد</p>
      </>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">مدیریت کتاب‌ها</h2>
        <Link
          href="/admin/books/add"
          className="flex items-center gap-2 px-4 py-2 text-white rounded blue-add-btn transition"
        >
          <FaPlus size={12} /> افزودن کتاب
        </Link>
      </div>

      {error && !showDeleteModal && <Alert type="error" message={error} />}

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full table-auto divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                تصویر
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                عنوان
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                وضعیت
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                ترتیب
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                بخش‌ها
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {books.map((book) => (
              <BookRow
                key={book._id}
                book={book}
                onEdit={() => router.push(`/admin/books/edit/${book._id}`)}
                onDelete={openDeleteModal}
              />
            ))}
          </tbody>
        </table>
      </div>

      {totalBooksState > 10 && (
        <div className="flex justify-center items-center gap-2 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            قبلی
          </button>
          <span>
            صفحه {page} از {totalPagesState}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPagesState, p + 1))}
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
              تأیید حذف کتاب
            </h3>
            <p className="text-gray-600 mb-6">
              آیا مطمئن هستید که می‌خواهید این کتاب را حذف کنید؟ این عملیات قابل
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
                className="px-4 py-2 rounded delete-btn-modal text-white transition"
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
