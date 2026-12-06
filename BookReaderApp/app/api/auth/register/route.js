import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { validatePhone, validateName, validatePassword } from "@/app/lib/validators";
import bcrypt from "bcryptjs";

export async function POST(request) {
  await connectToDatabase();
  try {
    const { name, phone, password } = await request.json();

    const nameValidation = validateName(name);
    if (!nameValidation.valid) {
      return new Response(JSON.stringify({ message: nameValidation.message }), {
        status: 400,
      });
    }

    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
      return new Response(JSON.stringify({ message: phoneValidation.message }), {
        status: 400,
      });
    }

    const passValidation = validatePassword(password);
    if (!passValidation.valid) {
      return new Response(JSON.stringify({ message: passValidation.message }), {
        status: 400,
      });
    }

    const cleanPhone = phoneValidation.phone;

    const existing = await User.findOne({ phone: cleanPhone });
    if (existing) {
      return new Response(
        JSON.stringify({ message: "این شماره قبلا ثبت شده است." }),
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(passValidation.password, 12);

    await User.create({
      name: nameValidation.name,
      phone: cleanPhone,
      isActive: true,
      isAdmin: false,
      passwordHash,
    });

    return new Response(
      JSON.stringify({ message: "ثبت نام انجام شد" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in register:", error.message, error.stack);
    return new Response(
      JSON.stringify({ message: "خطایی در سرور رخ داده است" }),
      { status: 500 }
    );
  }
}
