import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import connectToDatabase from "@/app/lib/db";
import Section from "@/models/Section";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return Response.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
    }

    await connectToDatabase();

    const favoriteSections = await Section.find({
      likes: session.user.id
    }).populate('bookId', 'title coverImage');

    return Response.json({ 
      success: true, 
      favorites: favoriteSections 
    });

  } catch (error) {
    return Response.json(
      { message: "خطا در دریافت علاقه‌مندی‌ها" },
      { status: 500 }
    );
  }
}
