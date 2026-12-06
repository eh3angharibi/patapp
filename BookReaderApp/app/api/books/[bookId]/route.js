import connectToDatabase from "@/app/lib/db";
import Book from "@/models/Book";
import Section from "@/models/Section";
import UserProgress from "@/models/UserProgress";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(request, { params }) {
  try {
    // بررسی احراز هویت
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    await connectToDatabase();
    const { bookId } = await params;
    
    const book = await Book.findById(bookId);
    if (!book) {
      return Response.json({ 
        success: false, 
        message: "کتاب یافت نشد" 
      }, { status: 404 });
    }

    // محاسبه progress کتاب
    const totalSections = await Section.countDocuments({ bookId });
    let readSections = 0;
    if (userId) {
      readSections = await UserProgress.countDocuments({
        userId: userId,
        bookId: bookId,
        isCompleted: true
      });
    }
    const progress = totalSections > 0 ? Math.round((readSections / totalSections) * 100) : 0;
    
    return Response.json({
      ...book.toObject(),
      progress
    });
  } catch (error) {
    console.error("Error fetching book:", error);
    return Response.json({ 
      success: false, 
      message: "خطا در دریافت کتاب" 
    }, { status: 500 });
  }
}