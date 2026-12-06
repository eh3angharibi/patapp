import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import BookForm from "@/app/components/ui/adminpanel/BookForm";

export default async function CreateBook() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    redirect("/auth?redirect=/admin/books");
  }

  return (
    <div className="flex justify-center items-center flex-col">
      <BookForm />
    </div>
  );
}
