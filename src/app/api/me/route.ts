import { connectDB } from "@/lib/mongodb";
import { createSession, deleteSession, getSession } from "@/lib/session";
import User from "@/models/User";

/**
 * Returns the currently logged-in user, or `{ user: null }` when nobody is
 * logged in. Always 200 (except on server errors), so a normal "logged out"
 * check doesn't show up as a failed request in the browser console.
 *
 * Also renews the session (sliding expiration): every visit resets the
 * 7-day clock, so active users stay logged in indefinitely.
 */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return Response.json({ user: null });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("-password").lean();
    if (!user) {
      // Valid cookie for a user that no longer exists: clear it.
      await deleteSession();
      return Response.json({ user: null });
    }

    // Re-issue the cookie with a fresh 7-day expiry.
    await createSession(user._id.toString(), user.username);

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
