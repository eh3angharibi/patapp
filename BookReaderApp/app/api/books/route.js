import connectToDatabase from "@/app/lib/db";
import Book from "@/models/Book";
import Section from "@/models/Section";
import UserProgress from "@/models/UserProgress";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  try {
    // بررسی احراز هویت
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    await connectToDatabase();
    const books = await Book.find({ isActive: true }).sort({ order: 1 });

    const booksWithProgress = await Promise.all(
      books.map(async (book, index) => {
        const totalSections = await Section.countDocuments({
          bookId: book._id,
        });

        let readSections = 0;
        if (userId) {
          readSections = await UserProgress.countDocuments({
            userId: userId,
            bookId: book._id,
            isCompleted: true,
          });
        }

        const progress =
          totalSections > 0
            ? Math.round((readSections / totalSections) * 100)
            : 0;

        // بررسی اینکه آیا کتاب قبلی 100% تکمیل شده یا نه
        let isAccessible = false;
        if (index === 0) {
          // اولین کتاب همیشه قابل دسترسی است
          isAccessible = true;
        } else if (userId) {
          // بررسی کتاب قبلی
          const previousBook = books[index - 1];
          const previousBookSections = await Section.countDocuments({
            bookId: previousBook._id,
          });
          const previousBookReadSections = await UserProgress.countDocuments({
            userId: userId,
            bookId: previousBook._id,
            isCompleted: true,
          });
          const previousBookProgress =
            previousBookSections > 0
              ? Math.round(
                  (previousBookReadSections / previousBookSections) * 100
                )
              : 0;

          isAccessible = previousBookProgress === 100;
        }

        return {
          ...book.toObject(),
          progress,
          isAccessible,
        };
      })
    );
    const bookCount = await Book.countDocuments();

    return new Response(
      JSON.stringify({
        books: booksWithProgress,
        count: bookCount,
      }),
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching books:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: "خطا در دریافت کتاب‌ها",
        error: error.message,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
