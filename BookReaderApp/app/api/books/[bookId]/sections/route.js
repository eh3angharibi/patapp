import connectToDatabase from "@/app/lib/db";
import Book from "@/models/Book";
import Section from "@/models/Section";
import UserProgress from "@/models/UserProgress";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";

export async function GET(request, { params }) {
  try {
    // بررسی احراز هویت
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    await connectToDatabase();
    const { bookId } = await params;
    
    // بررسی وجود کتاب
    const book = await Book.findById(bookId);
    if (!book) {
      return Response.json({ 
        success: false, 
        message: "کتاب یافت نشد" 
      }, { status: 404 });
    }
    
    // دریافت sections مربوط به این کتاب
    const sections = await Section.find({ bookId }).sort({ order: 1 });
    
    // اگر کاربر وارد شده، status خوانده شدن sections رو چک کن
    if (userId) {
      const sectionsWithStatus = await Promise.all(
        sections.map(async (section) => {
          const userProgress = await UserProgress.findOne({
            userId: userId,
            bookId: bookId,
            sectionId: section._id,
            isCompleted: true
          });
          
          return {
            ...section.toObject(),
            isRead: !!userProgress
          };
        })
      );
      
      return Response.json(sectionsWithStatus);
    }
    
    return Response.json(sections);
  } catch (error) {
    console.error("Error fetching sections:", error);
    return Response.json({ 
      success: false, 
      message: "خطا در دریافت بخش‌ها" 
    }, { status: 500 });
  }
}