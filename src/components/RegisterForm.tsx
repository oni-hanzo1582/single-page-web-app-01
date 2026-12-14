"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import FormAlert from "@/components/FormAlert";
import type { AlertState } from "@/types/user";

const initialForm = { username: "", email: "", password: "" };

export default function RegisterForm() {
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
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        setAlert({ type: "success", message: data.message ?? "สมัครสมาชิกสำเร็จ" });
        setForm(initialForm);
      } else {
        setAlert({ type: "danger", message: data.message ?? "เกิดข้อผิดพลาด" });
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
          <label htmlFor="reg-username" className="form-label">
            Username
          </label>
          <input
            id="reg-username"
            name="username"
            type="text"
            className="form-control"
            value={form.username}
            onChange={handleChange}
            autoComplete="username"
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="reg-email" className="form-label">
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            className="form-control"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="reg-password" className="form-label">
            Password
          </label>
          <input
            id="reg-password"
            name="password"
            type="password"
            className="form-control"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={6}
            required
          />
          <div className="form-text">อย่างน้อย 6 ตัวอักษร</div>
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading && (
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
          )}
          {loading ? "กำลังสมัคร..." : "สมัครสมาชิก"}
        </button>
      </form>
    </>
  );
}
