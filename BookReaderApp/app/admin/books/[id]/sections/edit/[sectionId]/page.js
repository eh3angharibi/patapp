import { redirect, notFound } from "next/navigation";
import { fetchBookById } from "@/app/lib/adminPanel/fetchBook";
import { fetchSectionById } from "@/app/lib/adminPanel/fetchSection";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SectionForm from "@/app/components/ui/adminpanel/SectionForm";
import Alert from "@/app/components/ui/adminpanel/Alert";


export default async function EditSection({ params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect(`/auth?redirect=/admin/books/${params.id}/sections`);
  }

  try {
    const { id: bookId, sectionId } = await params;
    const [book, section] = await Promise.all([
      fetchBookById(bookId, { useCache: false }),
      fetchSectionById(sectionId, { useCache: false }),
    ]);

    return (
      <div className="flex justify-center items-center flex-col">
        <SectionForm
          initialData={section}
          bookId={bookId}
          bookTitle={book.title || "بدون عنوان"}
        />
      </div>
    );
  } catch (error) {
    if (error.message === "بخش یافت نشد" || error.message === "کتاب یافت نشد") {
      notFound();
    }
    const message =
      process.env.NODE_ENV === "production" ? "خطای سرور" : error.message;
    return <Alert type="error" message={message} />;
  }
}

