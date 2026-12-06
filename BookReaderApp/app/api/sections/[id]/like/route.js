import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import Section from "@/models/Section";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// لایک یا آنلایک کردن یک Section
export async function POST(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const { id } = await params; // section id
    const userId = session.user._id || session.user.id;

    const section = await Section.findById(id);
    if (!section) {
      return NextResponse.json({ message: "بخش یافت نشد" }, { status: 404 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }

    // بررسی اینکه bookId وجود دارد یا نه
    if (!section.bookId) {
      return NextResponse.json({ message: "شناسه کتاب یافت نشد" }, { status: 400 });
    }

    // بررسی اینکه آیا likedSections وجود دارد یا نه
    if (!user.likedSections) {
      user.likedSections = [];
    }

    // پیدا کردن کتاب در likedSections
    let bookEntry = user.likedSections.find(
      (entry) => entry.bookId?.toString() === section.bookId?.toString()
    );

    let isLiked = false;

    if (!bookEntry) {
      // اگر کتاب وجود نداشت، اضافه می‌کنیم
      user.likedSections.push({
        bookId: section.bookId,
        sections: [section._id],
      });
      isLiked = true;
    } else {
      // پیدا کردن section در آرایه sections کتاب
      const sectionIndex = bookEntry.sections.findIndex(
        (secId) => secId?.toString() === section._id?.toString()
      );

      if (sectionIndex > -1) {
        // اگر بخش قبلاً لایک شده بود، آنلایک می‌کنیم
        bookEntry.sections.splice(sectionIndex, 1);
        isLiked = false;
        
        // اگر هیچ section لایک شده‌ای باقی نماند، کل کتاب را حذف می‌کنیم
        if (bookEntry.sections.length === 0) {
          const bookIndex = user.likedSections.findIndex(
            (entry) => entry.bookId?.toString() === section.bookId?.toString()
          );
          if (bookIndex > -1) {
            user.likedSections.splice(bookIndex, 1);
          }
        }
      } else {
        // اضافه کردن section به آرایه sections کتاب
        bookEntry.sections.push(section._id);
        isLiked = true;
      }
    }

    // بروزرسانی آرایه لایک‌ها در Section
    if (isLiked) {
      await Section.findByIdAndUpdate(id, {
        $addToSet: { likes: userId }
      });
    } else {
      await Section.findByIdAndUpdate(id, {
        $pull: { likes: userId }
      });
    }
    
    // استفاده از $set برای جلوگیری از validation
    await User.findByIdAndUpdate(userId, {
      $set: { likedSections: user.likedSections }
    });

    // دریافت تعداد لایک‌های جدید
    const updatedSection = await Section.findById(id);
    const newLikesCount = updatedSection.likes.length;

    return NextResponse.json({
      isLiked,
      likes: newLikesCount,
      likedSections: user.likedSections,
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      { message: "خطای سرور: " + error.message },
      { status: 500 }
    );
  }
}

// دریافت وضعیت لایک یک Section
export async function GET(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const { id } = await params; // section id
    const userId = session.user._id || session.user.id;

    const section = await Section.findById(id);
    if (!section) {
      return NextResponse.json({ message: "بخش یافت نشد" }, { status: 404 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }

    // بررسی اینکه آیا likedSections وجود دارد یا نه
    if (!user.likedSections) {
      return NextResponse.json({
        isLiked: false,
        likes: section.likes,
      }, { status: 200 });
    }

    const bookEntry = user.likedSections.find(
      (entry) => entry.bookId?.toString() === section.bookId?.toString()
    );

    const isLiked = bookEntry
      ? bookEntry.sections.some(
          (secId) => secId?.toString() === section._id?.toString()
        )
      : false;

    return NextResponse.json({
      isLiked,
      likes: section.likes.length,
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      { message: "خطای سرور: " + error.message },
      { status: 500 }
    );
  }
}
