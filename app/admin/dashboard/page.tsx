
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
  video_path: string | null;
  video_url: string | null;
};

type Group = {
  id: string;
  group_number: number;
};

type Feedback = {
  id: string;
  work_id: string;
  title: string;
  group_number: number | null;
  strength: string;
  improvement: string;
  alternative: string;
  created_at: string;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [works, setWorks] = useState<Work[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [feedbackError, setFeedbackError] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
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

        const headers = {
          Authorization: `Bearer ${session.access_token}`,
        };

        const response = await fetch("/api/admin/dashboard", {
          method: "GET",
          headers,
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

        const feedbackResponse = await fetch("/api/admin/feedback", {
          method: "GET",
          headers,
        });

        const feedbackResult = await feedbackResponse.json();

        if (!feedbackResponse.ok || !feedbackResult.success) {
          setFeedbackError(
            feedbackResult.error || "無法讀取匿名回饋。"
          );
        } else {
          setFeedbackList(feedbackResult.feedback ?? []);
        }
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

  const filteredFeedback =
    selectedGroup === "all"
      ? feedbackList
      : feedbackList.filter(
          (item) => String(item.group_number) === selectedGroup
        );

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

        <div style={{ padding: 24, background: "#F3E5F5", borderRadius: 16 }}>
          <p>收到匿名回饋</p>
          <h2 style={{ fontSize: 36 }}>{feedbackList.length}</h2>
        </div>
      </section>

      <section style={{ marginBottom: 48 }}>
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

                    {/* 作品預覽 */}
                    <div
                      style={{
                        margin: "16px 0",
                        background: "#F4F5F7",
                        borderRadius: 12,
                        overflow: "hidden",
                        minHeight: 120,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {work.video_url ? (
                        work.video_path?.toLowerCase().endsWith(".gif") ? (
                          <img
                            src={work.video_url}
                            alt={`第 ${group.group_number} 組作品`}
                            style={{
                              display: "block",
                              width: "100%",
                              height: "auto",
                              maxHeight: 400,
                              objectFit: "contain",
                            }}
                          />
                        ) : (
                          <video
                            key={work.video_url}
                            controls
                            playsInline
                            preload="metadata"
                            style={{
                              display: "block",
                              width: "100%",
                              maxHeight: 400,
                              background: "#000000",
                            }}
                          >
                            <source
                              src={work.video_url}
                              type="video/mp4"
                            />
                            您的瀏覽器不支援影片播放。
                          </video>
                        )
                      ) : (
                        <p
                          style={{
                            color: "#778397",
                            padding: 24,
                            textAlign: "center",
                          }}
                        >
                          {work.video_path
                            ? "目前無法產生作品預覽，請重新整理頁面。"
                            : "此作品尚未上傳影片或 GIF。"}
                        </p>
                      )}
                    </div>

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

      <section>
        <h2 style={{ color: "#263F60", marginBottom: 8 }}>
          匿名回饋管理
        </h2>

        <p style={{ color: "#778397", marginBottom: 20 }}>
          查看同學對各組作品的回饋內容，所有回饋皆不顯示提交者身分。
        </p>

        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE6DE",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <label
            htmlFor="groupFilter"
            style={{
              display: "block",
              marginBottom: 8,
              fontWeight: 700,
              color: "#263F60",
            }}
          >
            篩選小組
          </label>

          <select
            id="groupFilter"
            value={selectedGroup}
            onChange={(event) => setSelectedGroup(event.target.value)}
            style={{
              width: "100%",
              maxWidth: 300,
              padding: 12,
              border: "1px solid #D8DDE5",
              borderRadius: 8,
              background: "#FFFFFF",
              fontSize: 16,
            }}
          >
            <option value="all">全部小組</option>
            <option value="1">第一組</option>
            <option value="2">第二組</option>
            <option value="3">第三組</option>
            <option value="4">第四組</option>
          </select>

          <p style={{ color: "#778397", marginTop: 12, marginBottom: 0 }}>
            目前顯示 {filteredFeedback.length} 筆回饋
          </p>
        </div>

        {feedbackError ? (
          <p
            style={{
              color: "#B42318",
              background: "#FDECEC",
              padding: 16,
              borderRadius: 8,
            }}
          >
            {feedbackError}
          </p>
        ) : filteredFeedback.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              padding: 32,
              textAlign: "center",
              color: "#778397",
            }}
          >
            目前沒有符合條件的匿名回饋。
          </div>
        ) : (
          <div style={{ display: "grid", gap: 20 }}>
            {filteredFeedback.map((item) => (
              <article
                key={item.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #EAE6DE",
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <h3 style={{ color: "#263F60", margin: 0 }}>
                    第 {item.group_number ?? "未知"} 組｜{item.title}
                  </h3>

                  <span style={{ color: "#778397", fontSize: 13 }}>
                    {new Date(item.created_at).toLocaleString("zh-TW", {
                      timeZone: "Asia/Taipei",
                    })}
                  </span>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <p style={{ color: "#D58B42", fontWeight: 700 }}>
                    1. 最值得肯定的地方
                  </p>
                  <p style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                    {item.strength}
                  </p>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <p style={{ color: "#D58B42", fontWeight: 700 }}>
                    2. 可以再改進的地方
                  </p>
                  <p style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                    {item.improvement}
                  </p>
                </div>

                <div>
                  <p style={{ color: "#D58B42", fontWeight: 700 }}>
                    3. 不同的解決方法
                  </p>
                  <p style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                    {item.alternative}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {message && (
        <p style={{ color: "#228B62", marginTop: 24, fontWeight: 600 }}>
          {message}
        </p>
      )}
    </main>
  );
}
