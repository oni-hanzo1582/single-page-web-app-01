import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import User from "@/models/User";

/** Returns the currently logged-in user (from the session cookie), or 401. */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return Response.json({ message: "ยังไม่ได้เข้าสู่ระบบ" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("-password").lean();
    if (!user) {
      return Response.json({ message: "ไม่พบผู้ใช้" }, { status: 401 });
    }

    return Response.json({
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Me error:", error);
    return Response.json(
      { message: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
