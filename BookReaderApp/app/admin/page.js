"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Spinner from "../components/ui/adminpanel/Spinner";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [totalUsers, setTotalUsers] = useState(0);
  const [bookCount, setBookCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ریدایرکت اگر کاربر لاگین نکرده یا ادمین نیست
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth?redirect=/admin");
    } else if (status === "authenticated" && !session?.user?.isAdmin) {
      router.push("/");
    }
  }, [status, session, router]);

  // دریافت داده‌های کاربران و کتاب‌ها
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.isAdmin) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // دریافت همزمان کاربران و کتاب‌ها با cache: 'no-store' برای داده‌های تازه
        const [usersRes, booksRes] = await Promise.all([
          fetch("/api/admin/users?page=1&limit=1000", { cache: 'no-store' }), // غیرفعال کردن کش
          fetch("/api/admin/books?page=1&limit=1000", { cache: 'no-store' }), // غیرفعال کردن کش
        ]);

        if (!usersRes.ok) throw new Error("خطا در دریافت کاربران");
        if (!booksRes.ok) throw new Error("خطا در دریافت کتاب‌ها");

        const usersData = await usersRes.json();
        const booksData = await booksRes.json();

        // فیلتر کاربران غیرادمین
        const normalUsersCount = usersData.data.users.filter(
          (u) => !u.isAdmin
        ).length;
        setTotalUsers(normalUsersCount);
        setBookCount(booksData.data.books.length);
      } catch (err) {
        console.error("خطا در دریافت داده‌ها:", err);
        const message =
          process.env.NODE_ENV === "production"
            ? "خطای سرور"
            : err.message || "خطا در سرور";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // refetch هر 10 ثانیه برای به‌روزرسانی داشبورد (اختیاری)
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [status, session]);

  // اگر در حال ریدایرکت یا لودینگ هستیم
  if (status === "loading" || loading) {
    return <Spinner />;
  }

  // نمایش خطا
  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500">
        {error}
      </div>
    );
  }

  // رندر داشبورد با دیزاین اصلی
  return (
    <>
      <h2 className="text-2xl font-semibold mb-6">داشبورد ادمین</h2>
      <div className="flex flex-col md:flex-row gap-6">
        {/* کارت کاربران */}
        <div className="card p-4 bg-white shadow rounded w-full md:w-1/3">
          <h3 className="text-lg font-medium mb-2">👤 تعداد کاربران</h3>
          <p className="text-2xl font-bold">{totalUsers}</p>
        </div>

        {/* کارت کتاب‌ها */}
        <div className="card p-4 bg-white shadow rounded w-full md:w-1/3">
          <h3 className="text-lg font-medium mb-2">📚 تعداد کتاب‌ها</h3>
          <p className="text-2xl font-bold">{bookCount}</p>
        </div>
      </div>
    </>
  );
}