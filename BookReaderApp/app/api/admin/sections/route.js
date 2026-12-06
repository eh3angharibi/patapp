import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import connectToDatabase from "@/app/lib/db";
import Section from "@/models/Section";
import Book from "@/models/Book"; // اضافه کردن مدل Book برای اعتبارسنجی bookId
import { validateTitle, validateContent } from "@/app/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// دریافت لیست بخش‌ها
export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const skip = (page - 1) * limit;
    const bookId = searchParams.get("bookId");

    if (!bookId) {
      return NextResponse.json(
        { message: "شناسه کتاب الزامی است" },
        { status: 400 }
      );
    }

    // اعتبارسنجی bookId
    const book = await Book.findById(bookId).lean();
    if (!book) {
      return NextResponse.json(
        { message: "کتاب با این شناسه یافت نشد" },
        { status: 404 }
      );
    }


    const sections = await Section.find({ bookId })
      .sort({ order: 1 })
      .skip(skip)
      .limit(limit)
      .lean();
    const totalSections = await Section.countDocuments({ bookId });

    return NextResponse.json(
      {
        message: "بخش‌ها با موفقیت دریافت شدند",
        data: {
          sections: JSON.parse(JSON.stringify(sections)),
          totalPages: Math.ceil(totalSections / limit),
          totalSections,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در GET /api/admin/sections:", {
      message: error.message,
      stack: error.stack,
      bookId: searchParams.get("bookId"),
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// ایجاد بخش جدید
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    await connectToDatabase();
    const body = await request.json();
    const { 
      bookId, 
      order, 
      title, 
      content = "", 
      image = { url: "", filename: "", alt: "", caption: "" }, 
      podcast = { url: "", filename: "", duration: 0, title: "", description: "" } 
    } = body;

    if (!bookId) {
      return NextResponse.json(
        { message: "شناسه کتاب الزامی است" },
        { status: 400 }
      );
    }

    // اعتبارسنجی bookId
    const book = await Book.findById(bookId).lean();
    if (!book) {
      return NextResponse.json(
        { message: "کتاب با این شناسه یافت نشد" },
        { status: 404 }
      );
    }

    const titleValidation = validateTitle(title);
    if (!titleValidation.valid) {
      return NextResponse.json(
        { message: titleValidation.message },
        { status: 400 }
      );
    }

    // اعتبارسنجی محتوا: حداقل یکی از محتواها باید وجود داشته باشد
    const hasContent = content && content.trim().length > 0;
    const hasImage = image && image.url && image.url.trim && image.url.trim().length > 0;
    const hasPodcast = podcast && podcast.url && podcast.url.trim && podcast.url.trim().length > 0;
    
    if (!hasContent && !hasImage && !hasPodcast) {
      return NextResponse.json(
        { message: "حداقل یکی از موارد زیر باید پر شود: متن، تصویر یا پادکست" },
        { status: 400 }
      );
    }

    // اعتبارسنجی محتوای متنی (اگر وجود دارد)
    if (hasContent) {
      const contentValidation = validateContent(content);
      if (!contentValidation.valid) {
        return NextResponse.json(
          { message: contentValidation.message },
          { status: 400 }
        );
      }
    }

    if (order < 1) {
      return NextResponse.json(
        { message: "ترتیب باید عدد مثبت باشد" },
        { status: 400 }
      );
    }

    const section = await Section.create({
      bookId,
      order,
      title: titleValidation.title,
      content: hasContent ? content.trim() : "",
      image: {
        url: hasImage ? image.url.trim() : "",
        filename: hasImage ? image.filename.trim() : "",
        alt: image.alt ? image.alt.trim() : "",
        caption: image.caption ? image.caption.trim() : "",
      },
      podcast: {
        url: hasPodcast && podcast.url ? podcast.url.trim() : "",
        filename: hasPodcast && podcast.filename ? podcast.filename.trim() : "",
        duration: hasPodcast && podcast.duration ? podcast.duration : 0,
        title: podcast.title ? podcast.title.trim() : "",
        description: podcast.description ? podcast.description.trim() : "",
      },
    });

    // Invalidate کش‌های مربوط به لیست بخش‌ها و بخش جدید
    revalidateTag(`sections_${bookId}`);
    revalidateTag(`section_${section._id}`);

    return NextResponse.json(
      { message: "بخش با موفقیت ایجاد شد", data: section },
      { status: 201 }
    );
  } catch (error) {
    console.error("خطا در POST /api/admin/sections:", {
      message: error.message,
      stack: error.stack,
      body,
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}
