import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { createSession } from "@/lib/session";
import User from "@/models/User";

const INVALID_CREDENTIALS = "ชื่อผู้ใช้/อีเมล หรือรหัสผ่านไม่ถูกต้อง";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "รูปแบบข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  // "identifier" accepts either a username or an email.
  const { identifier, password } = (body ?? {}) as Record<string, unknown>;

  if (
    typeof identifier !== "string" ||
    typeof password !== "string" ||
    !identifier.trim() ||
    !password
  ) {
    return Response.json(
      { message: "กรุณากรอกชื่อผู้ใช้/อีเมล และรหัสผ่าน" },
      { status: 400 }
    );
  }

  const value = identifier.trim();

  try {
    await connectDB();

    const user = await User.findOne(
      value.includes("@") ? { email: value.toLowerCase() } : { username: value }
    );

    // Same message for "user not found" and "wrong password" so attackers
    // cannot probe which usernames/emails exist.
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return Response.json({ message: INVALID_CREDENTIALS }, { status: 401 });
    }

    await createSession(user._id.toString(), user.username);

    return Response.json(
      {
        message: "เข้าสู่ระบบสำเร็จ",
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return Response.json(
      { message: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
