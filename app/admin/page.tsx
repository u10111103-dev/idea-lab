
"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setMessage("登入失敗，請確認帳號及密碼。");
      setLoading(false);
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      setMessage("此帳號沒有教師管理權限。");
      setLoading(false);
      return;
    }

    setMessage("教師身分驗證成功！登入功能已完成。");
    setLoading(false);
  }

  return (
    <main
      style={{
        maxWidth: 420,
        margin: "80px auto",
        padding: 32,
        background: "#FFFFFF",
        borderRadius: 20,
        border: "1px solid #EAE6DE",
      }}
    >
      <p
        style={{
          textAlign: "center",
          color: "#D58B42",
          fontWeight: 700,
          letterSpacing: 3,
        }}
      >
        IDEA LAB
      </p>

      <h1
        style={{
          textAlign: "center",
          color: "#263F60",
          marginBottom: 12,
        }}
      >
        教師管理登入
      </h1>

      <p
        style={{
          textAlign: "center",
          color: "#778397",
          marginBottom: 32,
        }}
      >
        請使用教師管理帳號登入
      </p>

      <form onSubmit={handleLogin}>
        <label>電子郵件</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: "100%",
            padding: 12,
            marginTop: 8,
            marginBottom: 20,
            border: "1px solid #D8DDE5",
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        />

        <label>密碼</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: "100%",
            padding: 12,
            marginTop: 8,
            marginBottom: 24,
            border: "1px solid #D8DDE5",
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            background: "#263F60",
            color: "#FFFFFF",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          {loading ? "登入中..." : "登入管理後台"}
        </button>
      </form>

      {message && (
        <p
          style={{
            marginTop: 20,
            textAlign: "center",
            color: message.includes("成功") ? "#39845A" : "#C0392B",
          }}
        >
          {message}
        </p>
      )}
    </main>
  );
}
