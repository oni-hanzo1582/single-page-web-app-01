import { createHash, timingSafeEqual } from "crypto";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { decodeSession } from "@/lib/session";
import User from "@/models/User";

/**
 * Server-to-server endpoint for the Chatup widget.
 *
 * POST /api/widget
 * Headers: Content-Type: application/json
 *          X-Chatup-Secret: <shared_secret>   (must match one of CHATUP_SHARED_SECRET, comma-separated)
 * Body:    { "token": "<user_token>" }        (the user's session token)
 *
 * 200 { valid: true,  user: { id, username, email, createdAt } }
 * 400 { valid: false, message }  — bad JSON / missing token
 * 401 { valid: false, message }  — wrong secret, or invalid/expired token
 * 415 { valid: false, message }  — Content-Type is not application/json
 */

/** Constant-time comparison (hash first so both buffers have equal length). */
function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function fail(status: number, message: string) {
  return Response.json({ valid: false, message }, { status });
}

/**
 * CHATUP_SHARED_SECRET may hold several secrets separated by commas
 * (e.g. one per widget, or old + new during a rotation). Any one matches.
 */
function getSharedSecrets(): string[] {
  return (process.env.CHATUP_SHARED_SECRET ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function POST(request: Request) {
  const sharedSecrets = getSharedSecrets();
  if (sharedSecrets.length === 0) {
    console.error("/api/widget: CHATUP_SHARED_SECRET is not set");
    return fail(500, "เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า CHATUP_SHARED_SECRET");
  }

  // 1) Authenticate the caller before reading anything else.
  //    Compare against every secret (no early exit) to keep timing constant.
  const providedSecret = request.headers.get("x-chatup-secret")?.trim();
  const matched =
    !!providedSecret &&
    sharedSecrets.reduce((ok, s) => safeEqual(providedSecret, s) || ok, false);
  if (!matched) {
    return fail(401, "X-Chatup-Secret ไม่ถูกต้อง");
  }

  // 2) Validate the body.
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return fail(415, "Content-Type ต้องเป็น application/json");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "รูปแบบ JSON ไม่ถูกต้อง");
  }
  console.log("/api/widget body:===================", body);

  const { token } = (body ?? {}) as Record<string, unknown>;
  if (typeof token !== "string" || !token.trim()) {
    return fail(400, "กรุณาส่ง token");
  }

  // 3) Verify the user token (signature + expiry).
  const session = decodeSession(token.trim());
  if (!session || !isValidObjectId(session.userId)) {
    return fail(401, "token ไม่ถูกต้องหรือหมดอายุแล้ว");
  }

  // 4) Confirm the user still exists and return their public profile.

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("-password").lean();
    if (!user) {
      return fail(401, "ไม่พบผู้ใช้");
    }

    return Response.json({
      valid: true,
      // user: {
      //   id: user._id.toString(),
      //   username: user.username,
      //   email: user.email,
      //   createdAt: user.createdAt,
      // },
      // data: {
      //   id: user._id.toString(),
      //   username: user.username,
      //   email: user.email,
      //   createdAt: user.createdAt,
      // },
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error("/api/widget error:", error);
    return fail(500, "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง");
  }
}
