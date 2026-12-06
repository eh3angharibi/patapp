import { Suspense } from "react";
import { redirect } from "next/navigation";
import { fetchBooks } from "@/app/lib/adminPanel/fetchBook";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ClientBookList from "@/app/components/ui/adminpanel/ClientBookList";
import Spinner from "@/app/components/ui/adminpanel/Spinner";

export default async function BookList({ searchParams }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect("/auth?redirect=/admin/books");
  }

  const { page = "1" } = await searchParams; // await کردن searchParams
  const pageNumber = parseInt(page || "1", 10);

  try {
    const { books, totalBooks, totalPages } = await fetchBooks(pageNumber);
    return (
      <Suspense fallback={<Spinner />}>
        <ClientBookList
          initialBooks={books}
          totalBooks={totalBooks}
          totalPages={totalPages}
          initialPage={pageNumber}
        />
      </Suspense>
    );
  } catch (error) {
    const message =
      process.env.NODE_ENV === "production" ? "خطای سرور" : error.message;
    return <div className="p-6 text-red-600">خطا: {message}</div>;
  }
}