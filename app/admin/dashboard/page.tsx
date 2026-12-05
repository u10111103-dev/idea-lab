
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Work = {
  id: string;
  title: string;
  group_id: string;
  is_published: boolean;
  is_feedback_open: boolean;
};

type Group = {
  id: string;
  group_number: number;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [works, setWorks] = useState<Work[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [message, setMessage] = useState("");
  const [updatingWorkId, setUpdatingWorkId] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          router.replace("/admin");
          return;
        }

        const response = await fetch("/api/admin/dashboard", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        });

        const result = await response.json();

        if (response.status === 401 || response.status === 403) {
          setMessage(
            `驗證失敗（${response.status}）：${result.error || "未知原因"}`
          );
          setLoading(false);
          return;
        }

        if (!response.ok) {
          setMessage(result.error || "無法讀取管理資料。");
          setLoading(false);
          return;
        }

        setGroups(result.groups ?? []);
        setWorks(result.works ?? []);
      } catch {
        setMessage("連線發生問題，請重新整理頁面。");
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function handleToggle(
    work: Work,
    field: "is_published" | "is_feedback_open"
  ) {
    setMessage("");
    setUpdatingWorkId(work.id);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/admin");
        return;
      }

      const newValue = !work[field];

      const response = await fetch("/api/admin/works", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          work_id: work.id,
          [field]: newValue,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "設定更新失敗");
      }

      setWorks((currentWorks) =>
        currentWorks.map((item) =>
          item.id === work.id
            ? { ...item, [field]: newValue }
            : item
        )
      );

      setMessage(
        field === "is_published"
          ? newValue
            ? "作品已公開！"
            : "作品已取消公開。"
          : newValue
            ? "已開放匿名回饋！"
            : "已關閉匿名回饋。"
      );
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "設定更新失敗"
      );
    } finally {
      setUpdatingWorkId("");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  if (loading) {
    return <main style={{ padding: 40 }}>管理資料載入中...</main>;
  }

  const publishedCount = works.filter(
    (work) => work.is_published
  ).length;

  return (
    <main
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        padding: "40px 24px",
        background: "#FAF9F6",
        minHeight: "100vh",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 40,
        }}
      >
        <div>
          <p style={{ color: "#D58B42", fontWeight: 700, letterSpacing: 3 }}>
            IDEA LAB
          </p>
          <h1 style={{ color: "#263F60", marginBottom: 8 }}>
            教師管理後台
          </h1>
          <p style={{ color: "#778397" }}>
            創意解方實驗室｜管理首頁
          </p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            border: "1px solid #D8DDE5",
            borderRadius: 8,
            background: "#FFFFFF",
            cursor: "pointer",
          }}
        >
          登出
        </button>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 20,
          marginBottom: 40,
        }}
      >
        <div style={{ padding: 24, background: "#FCE8D5", borderRadius: 16 }}>
          <p>小組數量</p>
          <h2 style={{ fontSize: 36 }}>{groups.length}</h2>
        </div>

        <div style={{ padding: 24, background: "#DCE9F5", borderRadius: 16 }}>
          <p>作品總數</p>
          <h2 style={{ fontSize: 36 }}>{works.length}</h2>
        </div>

        <div style={{ padding: 24, background: "#E4EEDC", borderRadius: 16 }}>
          <p>已公開作品</p>
          <h2 style={{ fontSize: 36 }}>{publishedCount}</h2>
        </div>
      </section>

      <section>
        <h2 style={{ color: "#263F60", marginBottom: 20 }}>
          小組作品管理
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 20,
          }}
        >
          {groups.map((group) => {
            const work = works.find(
              (item) => item.group_id === group.id
            );

            return (
              <div
                key={group.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #EAE6DE",
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <h3 style={{ color: "#263F60" }}>
                  第 {group.group_number} 組
                </h3>

                {work ? (
                  <>
                    <p style={{ fontWeight: 600 }}>{work.title}</p>

                    <p style={{ color: "#778397", fontSize: 14 }}>
                      作品狀態：{work.is_published ? "已公開" : "尚未公開"}
                    </p>

                    <button
                      onClick={() => handleToggle(work, "is_published")}
                      disabled={updatingWorkId === work.id}
                      style={{
                        width: "100%",
                        padding: 12,
                        marginBottom: 12,
                        border: "none",
                        borderRadius: 8,
                        background: work.is_published ? "#E8E8E8" : "#263F60",
                        color: work.is_published ? "#444444" : "#FFFFFF",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      {updatingWorkId === work.id
                        ? "更新中..."
                        : work.is_published
                          ? "取消公開"
                          : "公開作品"}
                    </button>

                    <p style={{ color: "#778397", fontSize: 14 }}>
                      回饋狀態：
                      {work.is_feedback_open ? "開放中" : "已關閉"}
                    </p>

                    <button
                      onClick={() => handleToggle(work, "is_feedback_open")}
                      disabled={updatingWorkId === work.id}
                      style={{
                        width: "100%",
                        padding: 12,
                        border: "1px solid #D8DDE5",
                        borderRadius: 8,
                        background: work.is_feedback_open ? "#FCE8D5" : "#FFFFFF",
                        color: "#263F60",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      {updatingWorkId === work.id
                        ? "更新中..."
                        : work.is_feedback_open
                          ? "關閉匿名回饋"
                          : "開放匿名回饋"}
                    </button>
                  </>
                ) : (
                  <p style={{ color: "#778397" }}>尚未建立作品</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {message && (
        <p style={{ color: "#228B62", marginTop: 24, fontWeight: 600 }}>
          {message}
        </p>
      )}
    </main>
  );
}
