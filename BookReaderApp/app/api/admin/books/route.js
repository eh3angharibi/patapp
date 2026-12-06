import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache"; // اضافه کردن برای invalidate کش
import connectToDatabase from "@/app/lib/db";
import Book from "@/models/Book";
import { join } from "path";
import { writeFile, mkdir } from "fs/promises";
import { validateTitle } from "@/app/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const ALLOWED_FILE_TYPES = ["jpg", "jpeg", "png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// دریافت لیست کتاب‌ها
export async function GET(request) {
    const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const books = await Book.find({}).sort({ order: 1 }).skip(skip).limit(limit).lean();
    const totalBooks = await Book.countDocuments();
    return NextResponse.json(
      {
        message: "کتاب‌ها با موفقیت دریافت شدند",
        data: { books: JSON.parse(JSON.stringify(books)), totalPages: Math.ceil(totalBooks / limit), totalBooks },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در GET /api/admin/books:", error);
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : "خطای سرور: " + error.message;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// ایجاد کتاب جدید
export async function POST(request) {
    const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    await connectToDatabase();
    const data = await request.formData();
    const title = data.get("title");
    const order = parseInt(data.get("order") || "1");
    const isActive = data.get("isActive") === "true";
    const file = data.get("coverImage");

    const titleValidation = validateTitle(title);
    if (!titleValidation.valid) {
      return NextResponse.json(
        { message: titleValidation.message },
        { status: 400 }
      );
    }

    if (order < 1) {
      return NextResponse.json(
        { message: "ترتیب باید عدد مثبت باشد" },
        { status: 400 }
      );
    }

    let coverImage = "";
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
    }

    const book = await Book.create({
      title: titleValidation.title,
      coverImage,
      order,
      isActive,
    });

    // Invalidate کش‌های مربوط به لیست کتاب‌ها و کتاب جدید
    revalidateTag("books");
    revalidateTag(`book_${book._id}`);

    return NextResponse.json(
      { message: "کتاب با موفقیت ایجاد شد", data: { _id: book._id } },
      { status: 201 }
    );
  } catch (error) {
    console.error("خطا در POST /api/admin/books:", error);
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : "خطای سرور: " + error.message;
    return NextResponse.json({ message }, { status: 500 });
  }
}