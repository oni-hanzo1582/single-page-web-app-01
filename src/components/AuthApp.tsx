"use client";

import { useEffect, useState } from "react";
import LoginForm from "@/components/LoginForm";
import RegisterForm from "@/components/RegisterForm";
import type { PublicUser } from "@/types/user";

type Tab = "login" | "register";

export default function AuthApp() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>("login");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");

  // Restore the session (if any) when the page loads.
  useEffect(() => {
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
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-7 col-lg-5">
          <div className="card shadow-sm">
            {checking ? (
              <div className="card-body p-5 text-center">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">กำลังโหลด...</span>
                </div>
              </div>
            ) : user ? (
              <div className="card-body p-4">
                <div className="alert alert-success" role="alert">
                  เข้าสู่ระบบสำเร็จ
                </div>
                <h1 className="h4 mb-3">สวัสดี, {user.username} 👋</h1>
                <ul className="list-group mb-4">
                  <li className="list-group-item d-flex justify-content-between">
                    <span className="text-body-secondary">Username</span>
                    <span>{user.username}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span className="text-body-secondary">Email</span>
                    <span>{user.email}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span className="text-body-secondary">สมัครเมื่อ</span>
                    <span>{new Date(user.createdAt).toLocaleString("th-TH")}</span>
                  </li>
                </ul>
                <button
                  type="button"
                  className="btn btn-outline-danger w-100"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
                </button>
              </div>
            ) : (
              <>
                <div className="card-header bg-body">
                  <ul className="nav nav-tabs card-header-tabs">
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${tab === "login" ? "active" : ""}`}
                        onClick={() => setTab("login")}
                      >
                        เข้าสู่ระบบ
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${tab === "register" ? "active" : ""}`}
                        onClick={() => {
                          setTab("register");
                          setLogoutMessage("");
                        }}
                      >
                        สมัครสมาชิก
                      </button>
                    </li>
                  </ul>
                </div>
                <div className="card-body p-4">
                  <h1 className="h3 mb-4 text-center">
                    {tab === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
                  </h1>
                  {tab === "login" && logoutMessage && (
                    <div className="alert alert-info" role="alert">
                      {logoutMessage}
                    </div>
                  )}
                  {tab === "login" ? <LoginForm onLogin={handleLogin} /> : <RegisterForm />}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
