import { redirect, notFound } from "next/navigation";
import { fetchBookById } from "@/app/lib/adminPanel/fetchBook";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/app/lib/db";
import Section from "@/models/Section";
import SectionShow from "@/app/components/ui/adminpanel/SectionShow";

export default async function ShowSection({ params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect(`/auth?redirect=/admin/books/${params.id}/sections`);
  }

  try {
    const { id: bookId, sectionId } = await params;
    
    // دریافت اطلاعات کتاب
    const book = await fetchBookById(bookId, { useCache: false });
    
    // دریافت اطلاعات بخش
    await connectToDatabase();
    const section = await Section.findById(sectionId).lean();
    
    if (!section) {
      notFound();
    }

    return (
      <div className="flex justify-center items-center flex-col">
        <SectionShow 
          section={section} 
          bookId={bookId} 
          bookTitle={book.title || "بدون عنوان"} 
        />
      </div>
    );
  } catch (error) {
    console.error("Error in ShowSection:", error);
    if (error.message === "کتاب یافت نشد" || error.message === "بخش یافت نشد") {
      notFound();
    }
    const message = error.message || "خطای سرور";
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded p-4">
          <p className="text-red-600">{message}</p>
        </div>
      </div>
    );
  }
}
