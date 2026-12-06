"use client";
import React,{ useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import Spinner from "@/app/components/ui/adminpanel/Spinner";
import Alert from "@/app/components/ui/adminpanel/Alert";

// کامپوننت ردیف جدول برای بهینه‌سازی رندر در لیست‌های بزرگ
const UserRow = React.memo(({ user, onEdit, onDelete }) => (
  <tr className="hover:bg-gray-50">
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {user.name}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {user.phone}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {user.isAdmin ? "ادمین" : "کاربر"}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
      {user.isActive ? "فعال" : "غیر فعال"}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2">
      <button onClick={() => onEdit(user._id)} className="edit-btn me-3">
        <FaEdit />
      </button>
      <button onClick={() => onDelete(user._id)} className="delete-btn">
        <FaTrash />
      </button>
    </td>
  </tr>
));

export default function UsersManagement() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // چک دسترسی ادمین
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth?redirect=/admin/users");
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router]);

  // دریافت کاربران
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.isAdmin) return;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/admin/users?page=${page}&limit=10`);
        if (!res.ok) {
          throw new Error("خطا در بارگذاری کاربران");
        }
        const data = await res.json();
        setUsers(data.data.users);
        setTotalPages(data.data.totalPages || 1);
        setTotalUsers(data.data.totalUsers || 0);
      } catch (err) {
        const message =
          process.env.NODE_ENV === "production"
            ? "خطای سرور"
            : err.message || "خطا در بارگذاری کاربران";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [page, status, session]);

  // مدیریت حذف کاربر
  const openDeleteModal = (id) => {
    setDeleteUserId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteUserId(null);
    setError(null);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${deleteUserId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "خطا در حذف کاربر");
      }
      setUsers(users.filter((user) => user._id !== deleteUserId));
      setTotalUsers((prev) => Math.max(0, prev - 1));
      // تنظیم صفحه در صورت نیاز
      const newTotalPages = Math.ceil((totalUsers - 1) / 10);
      if (page > newTotalPages && newTotalPages > 0) {
        setPage(newTotalPages);
      }
      closeDeleteModal();
    } catch (err) {
      const message =
        process.env.NODE_ENV === "production"
          ? "خطای سرور"
          : err.message || "خطا در حذف کاربر";
      setError(message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEdit = (id) => {
    router.push(`/admin/users/update/${id}`);
  };

  const handleAdd = () => {
    router.push("/admin/users/add");
  };

  if (status === "loading" || loading) {
    return <Spinner />;
  }

  if (error && !showDeleteModal) {
    return <Alert type="error" message={error} />;
  }

  if (users.length === 0) {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            مدیریت کاربران
          </h2>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 text-white rounded blue-add-btn transition"
          >
            <FaPlus size={12} /> افزودن کاربر
          </button>
        </div>
        <p className="text-gray-600 text-center">کاربری یافت نشد</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">مدیریت کاربران</h2>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 text-white rounded blue-add-btn transition"
        >
          <FaPlus size={12} /> افزودن کاربر
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full table-auto divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                شماره موبایل
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                نقش
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                وضعیت
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <UserRow
                key={user._id}
                user={user}
                onEdit={handleEdit}
                onDelete={openDeleteModal}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalUsers > 10 && (
        <div className="flex justify-center items-center gap-2 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            قبلی
          </button>
          <span>
            صفحه {page} از {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            بعدی
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 delete-modal flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              تأیید حذف کاربر
            </h3>
            <p className="text-gray-600 mb-6">
              آیا مطمئن هستید که می‌خواهید این کاربر را حذف کنید؟ این عملیات
              قابل بازگشت نیست.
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