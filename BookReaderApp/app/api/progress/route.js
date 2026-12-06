import connectToDatabase from "@/app/lib/db";
import UserProgress from "@/models/UserProgress";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req) {
  try {
    await connectToDatabase();
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(JSON.stringify({ success: false, message: "Unauthorized" }), { status: 401 });
    }

    const { bookId, sectionId } = await req.json();

    await UserProgress.updateOne(
      { userId: session.user.id, bookId },
      { $addToSet: { sectionsCompleted: sectionId } }, // بخش رو اضافه کن
      { upsert: true }
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ success: false, message: error.message }), { status: 500 });
  }
}
