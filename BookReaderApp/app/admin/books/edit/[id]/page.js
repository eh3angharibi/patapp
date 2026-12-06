import { redirect } from "next/navigation";
import { fetchBookById } from "@/app/lib/adminPanel/fetchBook";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import BookForm from "@/app/components/ui/adminpanel/BookForm";
import Alert from "@/app/components/ui/adminpanel/Alert";
import { notFound } from "next/navigation";

export default async function EditBook({ params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect("/auth?redirect=/admin/books");
  }
  const { id } = await params;

  try {
    // غیرفعال کردن کش برای دریافت داده تازه
    const book = await fetchBookById(id, { useCache: false });
    return (
      <div className="flex justify-center items-center flex-col">
        <BookForm initialData={book} />
      </div>
    );
  } catch (error) {
    if (error.message === "کتاب یافت نشد") {
      notFound();
    }
    const message =
      process.env.NODE_ENV === "production" ? "خطای سرور" : error.message;
    return <Alert type="error" message={message} />;
  }
}