"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import FormAlert from "@/components/FormAlert";
import type { AlertState, PublicUser } from "@/types/user";

const initialForm = { identifier: "", password: "" };

export default function LoginForm({ onLogin }: { onLogin: (user: PublicUser) => void }) {
  const [form, setForm] = useState(initialForm);
  const [alert, setAlert] = useState<AlertState>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAlert(null);
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        setForm(initialForm);
        onLogin(data.user);
      } else {
        setAlert({ type: "danger", message: data.message ?? "เกิดข้อผิดพลาด" });
        setForm((f) => ({ ...f, password: "" }));
      }
    } catch {
      setAlert({ type: "danger", message: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FormAlert alert={alert} onClose={() => setAlert(null)} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="login-identifier" className="form-label">
            Username หรือ Email
          </label>
          <input
            id="login-identifier"
            name="identifier"
            type="text"
            className="form-control"
            value={form.identifier}
            onChange={handleChange}
            autoComplete="username"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="login-password" className="form-label">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            className="form-control"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
        </div>

        <button type="submit" className="btn btn-success w-100" disabled={loading}>
          {loading && (
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
          )}
          {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        </button>
      </form>
    </>
  );
}
