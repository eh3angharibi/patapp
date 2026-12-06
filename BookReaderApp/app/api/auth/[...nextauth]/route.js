import connectToDatabase from "@/app/lib/db";
import Otp from "@/models/Otp";
import User from "@/models/User";
import CredentialsProvider from "next-auth/providers/credentials";
import NextAuth from "next-auth";
import bcrypt from "bcryptjs";
import { validatePhone } from "@/app/lib/validators";

if (!process.env.NEXTAUTH_SECRET) {
  throw new Error("NEXTAUTH_SECRET is not defined");
}

export const authOptions = {
  pages: {
    signIn: "/auth",
    signOut: "/auth",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        phone: { label: "Phone", type: "text" },
        code: { label: "OTP or Token", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          await connectToDatabase();
          const { phone, code, password } = credentials;

          const phoneValidation = validatePhone(phone);
          if (!phoneValidation.valid) {
            throw new Error(phoneValidation.message);
          }
          const cleanPhone = phoneValidation.phone;

          let normalizedMobile = cleanPhone
            .trim()
            .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
            .replace(/^0+/, "");

          if (!normalizedMobile.startsWith("9")) {
            normalizedMobile = "9" + normalizedMobile;
          }

          const searchPhones = [normalizedMobile, "0" + normalizedMobile];

          /* ورود با رمز عبور */
          if (password != null && String(password).trim() !== "") {
            const user = await User.findOne({
              phone: { $in: searchPhones },
            }).select("+passwordHash");
            if (!user || !user.passwordHash) {
              throw new Error(
                "برای این حساب رمز عبور ثبت نشده. از کد یکبار مصرف استفاده کنید."
              );
            }
            const match = await bcrypt.compare(
              String(password),
              user.passwordHash
            );
            if (!match) {
              throw new Error("رمز عبور اشتباه است");
            }
            return {
              id: user._id.toString(),
              phone: user.phone,
              name: user.name,
              isAdmin: user.isAdmin,
            };
          }

          /* بررسی loginToken */
          const user = await User.findOne({ phone: { $in: searchPhones } });
          if (user && user.loginToken && code) {
            const tokenMatch = await bcrypt.compare(code, user.loginToken);
            if (tokenMatch) {
              if (
                user.loginTokenExpiresAt &&
                user.loginTokenExpiresAt < new Date()
              ) {
                throw new Error("توکن منقضی شده است");
              }
              await User.findOneAndUpdate(
                { phone: { $in: searchPhones } },
                { $unset: { loginToken: 1, loginTokenExpiresAt: 1 } }
              );
              await Otp.deleteMany({ phone: { $in: searchPhones } });
              return {
                id: user._id.toString(),
                phone: user.phone,
                name: user.name,
                isAdmin: user.isAdmin,
              };
            }
          }

          /* بررسی OTP */
          if (!code) {
            throw new Error("کد تایید یافت نشد");
          }

          const otp = await Otp.findOne({ phone: { $in: searchPhones }, code });
          if (!otp) {
            throw new Error("کد تایید یافت نشد");
          }

          if (otp.expiresAt < new Date()) {
            await Otp.deleteOne({ _id: otp._id });
            throw new Error("کد تایید منقضی شده است");
          }

          await Otp.deleteOne({ _id: otp._id });

          const existingUser = await User.findOne({
            phone: { $in: searchPhones },
          });
          if (!existingUser) {
            throw new Error("کاربر یافت نشد");
          }

          return {
            id: existingUser._id.toString(),
            phone: existingUser.phone,
            name: existingUser.name,
            isAdmin: existingUser.isAdmin,
          };
        } catch (error) {
          console.error("Auth error:", error.message);
          throw new Error(error.message || "خطا در احراز هویت");
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.phone = user.phone;
        token.isAdmin = user.isAdmin;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        name: token.name,
        phone: token.phone,
        isAdmin: token.isAdmin,
      };
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
