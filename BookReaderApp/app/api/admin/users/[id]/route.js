import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "mongoose";
import { validatePhone, validateName } from "@/app/lib/validators";
import User from "@/models/User";
import UserProgress from "@/models/UserProgress";

// دریافت کاربر با آیدی
export async function GET(request, { params }) {
  const { id } = params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { message: "شناسه کاربر نامعتبر است" },
      { status: 400 }
    );
  }

  try {
    const user = await User.findById(id).lean();
    if (!user) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "کاربر با موفقیت دریافت شد", data: user },
      { status: 200 }
    );
  } catch (error) {
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : error.message || "خطای سرور در دریافت کاربر";
    return NextResponse.json({ message }, { status: 500 });
  }
}

// بروزرسانی کاربر
export async function PATCH(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const { id } = params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { message: "شناسه کاربر نامعتبر است" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const { name, phone, isAdmin, isActive } = body;

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }

    if (name) {
      const nameValidation = validateName(name);
      if (!nameValidation.valid) {
        return NextResponse.json(
          { message: nameValidation.message },
          { status: 400 }
        );
      }
      user.name = nameValidation.name;
    }

    if (phone) {
      const phoneValidation = validatePhone(phone);
      if (!phoneValidation.valid) {
        return NextResponse.json(
          { message: phoneValidation.message },
          { status: 400 }
        );
      }
      user.phone = phoneValidation.phone;
    }

    if (typeof isAdmin === "boolean") user.isAdmin = isAdmin;
    if (typeof isActive === "boolean") user.isActive = isActive;

    await user.save();

    return NextResponse.json(
      { message: "کاربر با موفقیت به‌روزرسانی شد", data: user },
      { status: 200 }
    );
  } catch (error) {
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : error.message || "خطای سرور در به‌روزرسانی کاربر";
    return NextResponse.json({ message }, { status: 500 });
  }
}

// حذف کاربر
export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.isAdmin) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const { id } = await params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { message: "شناسه کاربر نامعتبر است" },
      { status: 400 }
    );
  }

  try {
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return NextResponse.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }

    if (deletedUser.isAdmin) {
      const adminCount = await User.countDocuments({ isAdmin: true });
      if (adminCount === 0) {
        return NextResponse.json(
          { message: "نمی‌توان آخرین ادمین را حذف کرد" },
          { status: 403 }
        );
      }
    }

    // حذف UserProgress های مربوط به این کاربر
    await UserProgress.deleteMany({ userId: id });

    return NextResponse.json(
      { message: "کاربر و پیشرفت‌های مربوطه با موفقیت حذف شدند" },
      { status: 200 }
    );
  } catch (error) {
    const message =
      process.env.NODE_ENV === "production"
        ? "خطای سرور"
        : error.message || "خطای سرور در حذف کاربر";
    return NextResponse.json({ message }, { status: 500 });
  }
}
