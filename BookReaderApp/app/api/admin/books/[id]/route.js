import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import connectToDatabase from "@/app/lib/db";
import Book from "@/models/Book";
import { join } from "path";
import { writeFile, mkdir, unlink } from "fs/promises";
import { validateTitle } from "@/app/lib/validators";
import Section from "@/models/Section";
import UserProgress from "@/models/UserProgress";
import User from "@/models/User";
import { fetchBookById } from "@/app/lib/adminPanel/fetchBook";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const ALLOWED_FILE_TYPES = ["jpg", "jpeg", "png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// دریافت کتاب با آیدی
export async function GET(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const { id } = await params; 

  try {
    const book = await fetchBookById(id, { useCache: true });
    return NextResponse.json(
      { message: "کتاب با موفقیت دریافت شد", data: book },
      { status: 200 }
    );
  } catch (error) {
    if (error.message === "کتاب یافت نشد") {
      return NextResponse.json({ message: error.message }, { status: 404 });
    }
    console.error("خطا در GET /api/admin/books/[id]:", {
      message: error.message,
      stack: error.stack,
      bookId: id,
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// بروزرسانی کتاب
export async function PATCH(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  await connectToDatabase();
  const { id } = await params;

  try {
    const data = await request.formData();
    const title = data.get("title");
    const order = parseInt(data.get("order"));
    const isActive = data.get("isActive") === "true";
    const file = data.get("coverImage");

    const book = await Book.findById(id);
    if (!book) {
      return NextResponse.json({ message: "کتاب یافت نشد" }, { status: 404 });
    }

    if (title) {
      const titleValidation = validateTitle(title);
      if (!titleValidation.valid) {
        return NextResponse.json(
          { message: titleValidation.message },
          { status: 400 }
        );
      }
      book.title = titleValidation.title;
    }

    if (order && order < 1) {
      return NextResponse.json(
        { message: "ترتیب باید عدد مثبت باشد" },
        { status: 400 }
      );
    }

    let coverImage = book.coverImage;
    if (file) {
      const fileType = file.name.split(".").pop().toLowerCase();
      if (!ALLOWED_FILE_TYPES.includes(fileType)) {
        return NextResponse.json(
          { message: "فقط فایل‌های JPG، JPEG و PNG مجاز هستند" },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      if (buffer.length > MAX_FILE_SIZE) {
        return NextResponse.json(
          { message: "حجم فایل باید کمتر از ۵ مگابایت باشد" },
          { status: 400 }
        );
      }

      const uploadDir = join(process.cwd(), "public/uploads");
      await mkdir(uploadDir, { recursive: true });
      const fileName = `${Date.now()}-${file.name.toLowerCase()}`;
      const filePath = join(uploadDir, fileName);
      coverImage = `/uploads/${fileName}`;
      await writeFile(filePath, buffer);

      if (book.coverImage) {
        const oldPath = join(process.cwd(), "public", book.coverImage);
        try {
          await unlink(oldPath);
        } catch (err) {
          console.warn("خطا در حذف فایل قدیمی:", err.message);
        }
      }
    }

    if (order) book.order = order;
    if (isActive !== undefined) book.isActive = isActive;
    if (coverImage) book.coverImage = coverImage;
    await book.save();

    revalidateTag("books");
    revalidateTag(`book_${id}`);

    return NextResponse.json(
      { message: "کتاب با موفقیت بروزرسانی شد", data: book },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در PATCH /api/admin/books/[id]:", {
      message: error.message,
      stack: error.stack,
      bookId: id,
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// حذف کتاب
export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  await connectToDatabase();
  const { id } = await params; 

  try {
    const deletedBook = await Book.findByIdAndDelete(id);
    if (!deletedBook) {
      return NextResponse.json({ message: "کتاب یافت نشد" }, { status: 404 });
    }

    // حذف بخش‌ها
    await Section.deleteMany({ bookId: id });

    // حذف UserProgress های مربوط به این کتاب
    await UserProgress.deleteMany({ bookId: id });

    // حذف لایک‌های مربوط به این کتاب از کاربران
    await User.updateMany(
      { "likedSections.bookId": id },
      { $pull: { likedSections: { bookId: id } } }
    );

    // حذف فایل کاور
    if (deletedBook.coverImage) {
      const filePath = join(process.cwd(), "public", deletedBook.coverImage);
      try {
        await unlink(filePath);
      } catch (err) {
        console.warn("خطا در حذف فایل:", err.message);
      }
    }

    // Invalidate کش‌های مربوط به کتاب و بخش‌ها
    revalidateTag("books");
    revalidateTag(`book_${id}`);
    revalidateTag(`sections_${id}`);

    return NextResponse.json(
      { message: "کتاب، بخش‌ها، پیشرفت‌ها و لایک‌های کاربران با موفقیت حذف شدند" },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در DELETE /api/admin/books/[id]:", {
      message: error.message,
      stack: error.stack,
      bookId: id,
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}
