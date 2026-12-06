import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { fetchSections } from "@/app/lib/adminPanel/fetchSection";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ClientSectionList from "@/app/components/ui/adminpanel/ClientSectionList";
import Spinner from "@/app/components/ui/adminpanel/Spinner";

export default async function SectionList({ params, searchParams }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect(`/auth?redirect=/admin/books/${(await params).id}/sections`);
  }

  const { id } = await params; // await کردن params
  const { page = "1" } = await searchParams; // await کردن searchParams
  const pageNumber = parseInt(page || "1", 10);

  try {
    const { sections, totalSections, totalPages, bookTitle } = await fetchSections(id, pageNumber);
    return (
      <Suspense fallback={<Spinner />}>
        <ClientSectionList
          initialSections={sections}
          bookId={id}
          totalSections={totalSections}
          totalPages={totalPages}
          initialPage={pageNumber}
          bookTitle={bookTitle}
        />
      </Suspense>
    );
  } catch (error) {
    if (error.message === "کتاب یافت نشد") {
      notFound();
    }
    const message =
      process.env.NODE_ENV === "production" ? "خطای سرور" : error.message;
    return <div className="p-6 text-red-600">خطا: {message}</div>;
  }
}