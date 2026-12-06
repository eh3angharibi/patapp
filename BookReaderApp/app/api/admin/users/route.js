import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { validatePhone, validateName } from "@/app/lib/validators";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// دریافت لیست کاربران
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

    const users = await User.find({}).skip(skip).limit(limit);
    const totalUsers = await User.countDocuments();
    return NextResponse.json(
      {
        message: "کاربران با موفقیت دریافت شدند",
        data: { users, totalPages: Math.ceil(totalUsers / limit), totalUsers },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("خطا در GET /api/admin/users:", error);
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : "خطای سرور: " + error.message;
    return NextResponse.json({ message }, { status: 500 });
  }
}

// ایجاد کاربر جدید
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    await connectToDatabase();
    const body = await request.json();
    const { name, phone, isAdmin = "false", isActive = "true" } = body;

    const nameValidation = validateName(name);
    if (!nameValidation.valid) {
      return NextResponse.json(
        { message: nameValidation.message },
        { status: 400 }
      );
    }

    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
      return NextResponse.json(
        { message: phoneValidation.message },
        { status: 400 }
      );
    }

    // تبدیل رشته به boolean
    const parsedIsAdmin = isAdmin === "true" ? true : isAdmin === "false" ? false : isAdmin;
    const parsedIsActive = isActive === "true" ? true : isActive === "false" ? false : isActive;

    if (typeof parsedIsAdmin !== "boolean") {
      return NextResponse.json(
        { message: "نقش کاربر نامعتبر است" },
        { status: 400 }
      );
    }

    if (typeof parsedIsActive !== "boolean") {
      return NextResponse.json(
        { message: "وضعیت نامعتبر است" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ phone: phoneValidation.phone });
    if (existingUser) {
      return NextResponse.json(
        { message: "کاربر با این شماره موبایل قبلا ثبت شده است" },
        { status: 409 }
      );
    }

    const newUser = await User.create({
      name: nameValidation.name,
      phone: phoneValidation.phone,
      isAdmin: parsedIsAdmin,
      isActive: parsedIsActive,
    });

    return NextResponse.json(
      { message: "کاربر با موفقیت ایجاد شد", data: newUser },
      { status: 201 }
    );
  } catch (error) {
    console.error("خطا در POST /api/admin/users:", error);
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : "خطای سرور: " + error.message;
    return NextResponse.json({ message }, { status: 500 });
  }
}