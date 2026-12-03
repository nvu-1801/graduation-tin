"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient, hasBrowserSupabaseConfig } from "@/lib/supabase/browser";

export default function LoginForm({ notAdmin }: { notAdmin: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(
    notAdmin
      ? "Tài khoản này đã đăng nhập nhưng chưa có trong danh sách admin."
      : null,
  );
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!hasBrowserSupabaseConfig()) {
      setError("Chưa cấu hình NEXT_PUBLIC_SUPABASE_URL / PUBLISHABLE_KEY.");
      return;
    }

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    if (!email || !password) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(
          signInError.message.toLowerCase().includes("invalid")
            ? "Email hoặc mật khẩu không đúng."
            : signInError.message,
        );
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Không kết nối được Supabase. Kiểm tra biến môi trường.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <p className="eyebrow">The Golden Chapter</p>
        <h1>Quản trị thiệp</h1>
        <p>Đăng nhập bằng tài khoản admin đã được cấp UUID trong Supabase.</p>

        <form className="form" onSubmit={onSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              className="input"
              type="email"
              autoComplete="email"
              required
              placeholder="admin@example.com"
            />
          </div>
          <div className="field">
            <label htmlFor="password">Mật khẩu</label>
            <input
              id="password"
              name="password"
              className="input"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
            />
          </div>

          {error ? (
            <p className="form-status form-status--error" role="alert">
              <span className="form-status__icon" aria-hidden="true">
                !
              </span>
              {error}
            </p>
          ) : null}

          <button className="btn btn--block" type="submit" disabled={loading}>
            {loading ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>

        <a className="login-back" href="/">
          ← Về thiệp mời
        </a>
      </div>
    </div>
  );
}
