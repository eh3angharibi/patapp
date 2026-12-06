import connectToDatabase from "@/app/lib/db";
import Book from "@/models/Book";
import Section from "@/models/Section";
import UserProgress from "@/models/UserProgress";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../auth/[...nextauth]/route";

export async function GET(request, { params }) {
  try {
    // بررسی احراز هویت
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    await connectToDatabase();
    const { bookId, sectionId } = await params;

    // بررسی وجود کتاب
    const book = await Book.findById(bookId);
    if (!book) {
      return Response.json({ 
        success: false, 
        message: "کتاب یافت نشد" 
      }, { status: 404 });
    }

    // دریافت section
    const section = await Section.findOne({ _id: sectionId, bookId });
    if (!section) {
      return Response.json({ 
        success: false, 
        message: "بخش یافت نشد" 
      }, { status: 404 });
    }

    // بررسی وضعیت مطالعه کاربر
    let isRead = false;
    if (userId) {
      const userProgress = await UserProgress.findOne({
        userId: userId,
        bookId: bookId,
        sectionId: sectionId,
        isCompleted: true
      });
      isRead = !!userProgress;
    }

    return Response.json({
      ...section.toObject(),
      isRead
    });
  } catch (error) {
    console.error("Error fetching section:", error);
    return Response.json({ 
      success: false, 
      message: "خطا در دریافت بخش" 
    }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    // بررسی احراز هویت
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ 
        success: false, 
        message: "کاربر وارد نشده" 
      }, { status: 401 });
    }

    await connectToDatabase();
    const { bookId, sectionId } = await params;

    // بررسی وجود کتاب
    const book = await Book.findById(bookId);
    if (!book) {
      return Response.json({ 
        success: false, 
        message: "کتاب یافت نشد" 
      }, { status: 404 });
    }

    // بررسی وجود section
    const section = await Section.findOne({ _id: sectionId, bookId });
    if (!section) {
      return Response.json({ 
        success: false, 
        message: "بخش یافت نشد" 
      }, { status: 404 });
    }

    // ذخیره progress کاربر
    const existingProgress = await UserProgress.findOne({
      userId: session.user.id,
      bookId: bookId,
      sectionId: sectionId
    });

    if (!existingProgress) {
      await UserProgress.create({
        userId: session.user.id,
        bookId: bookId,
        sectionId: sectionId,
        isCompleted: true,
        completedAt: new Date()
      });
    } else {
      await UserProgress.updateOne(
        { _id: existingProgress._id },
        { 
          isCompleted: true,
          completedAt: new Date()
        }
      );
    }

    // محاسبه progress جدید کتاب
    const totalSections = await Section.countDocuments({ bookId });
    const completedSections = await UserProgress.countDocuments({
      userId: session.user.id,
      bookId: bookId,
      isCompleted: true
    });
    const progress = totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;

    return Response.json({ 
      success: true, 
      message: "بخش با موفقیت مطالعه شده ثبت شد",
      progress: progress
    });
  } catch (error) {
    console.error("Error marking section as read:", error);
    return Response.json({ 
      success: false, 
      message: "خطا در ثبت مطالعه بخش" 
    }, { status: 500 });
  }
}
