import connectToDatabase from "@/app/lib/db";
import Otp from "@/models/Otp";
import User from "@/models/User";
import { validatePhone, validateOTP } from "@/app/lib/validators";

export async function POST(request) {
  await connectToDatabase();

  try {
    const body = await request.json();
    const { phone, mobile, code } = body;
    const mobileNumber = phone || mobile;

    // نرمال‌سازی شماره موبایل (مثل send-otp)
    let normalizedMobile = mobileNumber.trim()
      .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/^0+/, '')

    if (!normalizedMobile.startsWith('9')) {
      normalizedMobile = '9' + normalizedMobile
    }

    // برای جستجو در دیتابیس، هم با صفر و هم بدون صفر جستجو کنیم
    const searchPhones = [normalizedMobile, '0' + normalizedMobile];
    
    const mobileRegex = /^9[0-9]{9}$/
    
    if (!mobileRegex.test(normalizedMobile)) {
      return new Response(
        JSON.stringify({ message: 'شماره موبایل معتبر نیست' }),
        { status: 400 }
      );
    }

    if (!code || !code.trim()) {
      return new Response(
        JSON.stringify({ message: 'کد تایید الزامی است' }),
        { status: 400 }
      );
    }

    const cleanCode = code.trim();

    const otp = await Otp.findOne({ phone: normalizedMobile });
    if (!otp || otp.code !== cleanCode) {
      await Otp.findOneAndUpdate(
        { phone: normalizedMobile },
        { $inc: { attempts: 1 } }
      );
      return new Response(
        JSON.stringify({ message: "کد وارد شده صحیح نیست" }),
        { status: 400 }
      );
    }

    if (otp.attempts >= 3) {
      await Otp.deleteOne({ _id: otp._id });
      return new Response(
        JSON.stringify({
          message: "کد تایید به دلیل تلاش‌های ناموفق زیاد باطل شد",
        }),
        { status: 400 }
      );
    }

    if (otp.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otp._id });
      return new Response(
        JSON.stringify({ message: "کد منقضی شده است" }),
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ 
      phone: { $in: searchPhones }
    });
    
    // OTP رو اینجا حذف نمی‌کنیم، اجازه می‌دیم تا احراز هویت کامل بمونه

    return new Response(
      JSON.stringify({
        message: "تایید شد",
        isRegistered: Boolean(existingUser),
        user: existingUser
          ? {
              name: existingUser.name,
              phone: existingUser.phone,
              isAdmin: existingUser.isAdmin,
            }
          : null,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in verify-otp:", error.message, error.stack);
    return new Response(
      JSON.stringify({ message: "خطایی در سرور رخ داده است" }),
      { status: 500 }
    );
  }
}