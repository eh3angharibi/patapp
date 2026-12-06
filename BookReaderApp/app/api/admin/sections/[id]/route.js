import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import connectToDatabase from "@/app/lib/db";
import Section from "@/models/Section";
import Book from "@/models/Book"; // اضافه کردن مدل Book برای اعتبارسنجی
import { validateTitle, validateContent } from "@/app/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// دریافت بخش با آیدی
export async function GET(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  await connectToDatabase();
  const { id } = await params;

  try {
    const section = await Section.findById(id).lean();
    if (!section) {
      return NextResponse.json({ message: "بخش یافت نشد" }, { status: 404 });
    }
    return NextResponse.json(
      {
        message: "بخش با موفقیت دریافت شد",
        data: JSON.parse(JSON.stringify(section)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در GET /api/admin/sections/[id]:", {
      message: error.message,
      stack: error.stack,
      sectionId: id,
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// بروزرسانی بخش
export async function PATCH(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  await connectToDatabase();
  const { id } = await params;
  let data;

  try {
    try {
      data = await request.json();
    } catch (jsonError) {
      console.error(
        "خطا در parse کردن JSON در PATCH /api/admin/sections/[id]:",
        {
          message: jsonError.message,
          stack: jsonError.stack,
          sectionId: id,
        }
      );
      return NextResponse.json(
        { message: "فرمت داده ارسالی نامعتبر است" },
        { status: 400 }
      );
    }

    const { 
      order, 
      title, 
      content, 
      bookId, 
      image = { url: "", filename: "", alt: "", caption: "" }, 
      podcast = { url: "", filename: "", duration: 0, title: "", description: "" } 
    } = data;

    const section = await Section.findById(id);
    if (!section) {
      return NextResponse.json({ message: "بخش یافت نشد" }, { status: 404 });
    }

    if (title) {
      const titleValidation = validateTitle(title);
      if (!titleValidation.valid) {
        return NextResponse.json(
          { message: titleValidation.message },
          { status: 400 }
        );
      }
      section.title = titleValidation.title;
    }

    // اعتبارسنجی محتوا: حداقل یکی از محتواها باید وجود داشته باشد
    const hasContent = content && content.trim().length > 0;
    const hasImage = image && image.url && image.url.trim && image.url.trim().length > 0;
    const hasPodcast = podcast && podcast.url && podcast.url.trim && podcast.url.trim().length > 0;
    
    // اگر هیچ محتوایی ارسال نشده، بررسی کنیم که آیا حداقل یکی از محتواهای موجود است
    if (!hasContent && !hasImage && !hasPodcast) {
      const currentHasContent = section.content && section.content.trim().length > 0;
      const currentHasImage = section.image && section.image.url && section.image.url.trim().length > 0;
      const currentHasPodcast = section.podcast && section.podcast.url && section.podcast.url.trim().length > 0;
      
      if (!currentHasContent && !currentHasImage && !currentHasPodcast) {
        return NextResponse.json(
          { message: "حداقل یکی از موارد زیر باید پر شود: متن، تصویر یا پادکست" },
          { status: 400 }
        );
      }
    }

    if (content !== undefined) {
      if (hasContent) {
        const contentValidation = validateContent(content);
        if (!contentValidation.valid) {
          return NextResponse.json(
            { message: contentValidation.message },
            { status: 400 }
          );
        }
        section.content = contentValidation.content;
      } else {
        section.content = "";
      }
    }

    if (image !== undefined) {
      section.image = {
        url: hasImage && image.url ? image.url.trim() : "",
        filename: hasImage && image.filename ? image.filename.trim() : "",
        alt: image.alt ? image.alt.trim() : "",
        caption: image.caption ? image.caption.trim() : "",
      };
    }

    if (podcast !== undefined) {
      section.podcast = {
        url: hasPodcast && podcast.url ? podcast.url.trim() : "",
        filename: hasPodcast && podcast.filename ? podcast.filename.trim() : "",
        duration: hasPodcast && podcast.duration ? podcast.duration : 0,
        title: podcast.title ? podcast.title.trim() : "",
        description: podcast.description ? podcast.description.trim() : "",
      };
    }

    if (order && order < 1) {
      return NextResponse.json(
        { message: "ترتیب باید عدد مثبت باشد" },
        { status: 400 }
      );
    }
    if (order) section.order = order;

    if (bookId) {
      const book = await Book.findById(bookId).lean();
      if (!book) {
        return NextResponse.json(
          { message: "کتاب با این شناسه یافت نشد" },
          { status: 404 }
        );
      }
      section.bookId = bookId;
    }

    await section.save();

    // Invalidate کش‌های مربوط به لیست بخش‌ها
    revalidateTag(`sections_${section.bookId}`);
    revalidateTag(`section_${id}`);

    return NextResponse.json(
      { message: "بخش با موفقیت بروزرسانی شد", data: section },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در PATCH /api/admin/sections/[id]:", {
      message: error.message,
      stack: error.stack,
      sectionId: id,
      data: data || "داده ارسالی در دسترس نیست", // مدیریت data در صورت undefined بودن
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// حذف بخش
export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  await connectToDatabase();
  const { id } = await params;

  try {
    const deletedSection = await Section.findByIdAndDelete(id);
    if (!deletedSection) {
      return NextResponse.json({ message: "بخش یافت نشد" }, { status: 404 });
    }

    // Invalidate کش‌های مربوط به لیست بخش‌ها
    revalidateTag(`sections_${deletedSection.bookId}`);
    revalidateTag(`section_${id}`);

    return NextResponse.json(
      { message: "بخش با موفقیت حذف شد" },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در DELETE /api/admin/sections/[id]:", {
      message: error.message,
      stack: error.stack,
      sectionId: id,
    });
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : `خطای سرور: ${error.message}`;
    return NextResponse.json({ message }, { status: 500 });
  }
}
