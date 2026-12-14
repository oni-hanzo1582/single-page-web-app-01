import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "รูปแบบข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const { username, email, password } = (body ?? {}) as Record<string, unknown>;

  // --- Validation ---
  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !email.trim() ||
    !password
  ) {
    return Response.json({ message: "กรุณากรอกข้อมูลให้ครบทุกช่อง" }, { status: 400 });
  }

  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!EMAIL_REGEX.test(cleanEmail)) {
    return Response.json({ message: "รูปแบบอีเมลไม่ถูกต้อง" }, { status: 400 });
  }

  if (password.length < 6) {
    return Response.json(
      { message: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร" },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    // --- Duplicate check ---
    const existing = await User.findOne({
      $or: [{ username: cleanUsername }, { email: cleanEmail }],
    }).lean();

    if (existing) {
      const message =
        existing.username === cleanUsername
          ? "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว"
          : "อีเมลนี้ถูกใช้งานแล้ว";
      return Response.json({ message }, { status: 400 });
    }

    // --- Hash & save ---
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
    });

    return Response.json(
      {
        message: "สมัครสมาชิกสำเร็จ",
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    // Race condition: unique index rejected a duplicate inserted concurrently.
    if (typeof error === "object" && error !== null && (error as { code?: number }).code === 11000) {
      const key = Object.keys((error as { keyPattern?: object }).keyPattern ?? {})[0];
      const message = key === "email" ? "อีเมลนี้ถูกใช้งานแล้ว" : "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว";
      return Response.json({ message }, { status: 400 });
    }

    console.error("Register error:", error);
    return Response.json(
      { message: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
