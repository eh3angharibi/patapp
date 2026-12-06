import { redirect, notFound } from "next/navigation";
import { fetchBookById } from "@/app/lib/adminPanel/fetchBook";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SectionForm from "@/app/components/ui/adminpanel/SectionForm";
import Alert from "@/app/components/ui/adminpanel/Alert";

export default async function CreateSection({ params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect(`/auth?redirect=/admin/books/${params.id}/sections`);
  }

  try {
    const { id: bookId } = await params;
    const book = await fetchBookById(bookId, { useCache: false });
    return (
      <div className="flex justify-center items-center flex-col">
        <SectionForm bookId={bookId} bookTitle={book.title || "بدون عنوان"} />
      </div>
    );
  } catch (error) {
    console.error("Error in CreateSection:", error);
    if (error.message === "کتاب یافت نشد") {
      notFound();
    }
    const message = error.message || "خطای سرور";
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Alert type="error" message={message} />
      </div>
    );
  }
}