"use client";

import { useEffect, useState } from "react";
import LoginForm from "@/components/LoginForm";
import RegisterForm from "@/components/RegisterForm";
import type { PublicUser } from "@/types/user";

type Tab = "login" | "register";

// True only in the GitHub Pages static build, which has no API server.
const STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === "true";

export default function AuthApp() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [checking, setChecking] = useState(!STATIC_DEMO);
  const [tab, setTab] = useState<Tab>("login");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");

  // Restore the session (if any) when the page loads.
  useEffect(() => {
    if (STATIC_DEMO) return;
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUser(data?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = (loggedIn: PublicUser) => {
    setLogoutMessage("");
    setUser(loggedIn);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      setUser(null);
      setTab("login");
      setLogoutMessage("ออกจากระบบเรียบร้อยแล้ว");
      setLoggingOut(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="brand-mark">Let{"'"}s Join us</div>

        {STATIC_DEMO && (
          <div className="alert alert-info" role="note">
            เวอร์ชันนี้เป็นเว็บ static บน GitHub Pages จึงยังสมัครสมาชิกและเข้าสู่ระบบไม่ได้
          </div>
        )}

        {checking ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm text-brand" role="status">
              <span className="visually-hidden">กำลังโหลด...</span>
            </div>
          </div>
        ) : user ? (
          <>
            <h1 className="auth-title">สวัสดี, {user.username}</h1>
            <dl className="profile-list">
              <div className="profile-row">
                <dt>Username</dt>
                <dd>{user.username}</dd>
              </div>
              <div className="profile-row">
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div className="profile-row">
                <dt>สมัครเมื่อ</dt>
                <dd>{new Date(user.createdAt).toLocaleDateString("th-TH", { dateStyle: "long" })}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn-line"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
            </button>
          </>
        ) : (
          <>
            <div className="tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "login"}
                className={`tab ${tab === "login" ? "active" : ""}`}
                onClick={() => setTab("login")}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "register"}
                className={`tab ${tab === "register" ? "active" : ""}`}
                onClick={() => {
                  setTab("register");
                  setLogoutMessage("");
                }}
              >
                สมัครสมาชิก
              </button>
            </div>

            <h1 className="auth-title">
              {tab === "login" ? "ยินดีต้อนรับกลับ" : "สร้างบัญชีใหม่"}
            </h1>

            {tab === "login" && logoutMessage && (
              <div className="alert alert-info" role="alert">
                {logoutMessage}
              </div>
            )}
            {tab === "login" ? <LoginForm onLogin={handleLogin} /> : <RegisterForm />}
          </>
        )}
      </div>
    </main>
  );
}
