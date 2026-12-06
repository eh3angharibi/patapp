import { NextResponse } from "next/server";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { validateFile, generateUniqueFilename, formatFileSize } from "../../lib/uploadService";

// تنظیمات اپلود
const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads');

// ایجاد دایرکتوری اپلود در صورت عدم وجود
import { mkdir } from "fs/promises";
import { existsSync } from "fs";

if (!existsSync(UPLOAD_DIR)) {
  await mkdir(UPLOAD_DIR, { recursive: true });
}

// اپلود فایل
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const type = formData.get('type');

    if (!file || !type) {
      return NextResponse.json(
        { message: "فایل و نوع آن الزامی است" },
        { status: 400 }
      );
    }

    // اعتبارسنجی فایل
    const validation = validateFile(file, type);
    if (!validation.valid) {
      return NextResponse.json(
        { message: validation.message },
        { status: 400 }
      );
    }

    // تولید نام فایل منحصر به فرد
    const filename = generateUniqueFilename(file.name);
    const filepath = join(UPLOAD_DIR, filename);

    // ذخیره فایل
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // بازگشت اطلاعات فایل
    return NextResponse.json({
      message: "فایل با موفقیت اپلود شد",
      url: `/uploads/${filename}`,
      filename: filename,
      size: file.size,
      type: file.type,
      formattedSize: formatFileSize(file.size),
    });

  } catch (error) {
    console.error("خطا در اپلود فایل:", error);
    return NextResponse.json(
      { message: "خطا در اپلود فایل" },
      { status: 500 }
    );
  }
}

// حذف فایل
export async function DELETE(request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const { filename } = await request.json();

    if (!filename) {
      return NextResponse.json(
        { message: "نام فایل الزامی است" },
        { status: 400 }
      );
    }

    const filepath = join(UPLOAD_DIR, filename);

    // بررسی وجود فایل
    if (!existsSync(filepath)) {
      return NextResponse.json(
        { message: "فایل یافت نشد" },
        { status: 404 }
      );
    }

    // حذف فایل
    await unlink(filepath);

    return NextResponse.json({
      message: "فایل با موفقیت حذف شد",
    });

  } catch (error) {
    console.error("خطا در حذف فایل:", error);
    return NextResponse.json(
      { message: "خطا در حذف فایل" },
      { status: 500 }
    );
  }
}
