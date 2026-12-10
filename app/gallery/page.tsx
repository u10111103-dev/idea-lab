
"use client";

import { useEffect, useState } from "react";

type Work = {
  id: string;
  group_id: string;
  group_number: number | null;
  title: string;
  problem_description: string;
  solution_description: string;
  media_url: string | null;
  updated_at: string;
  is_feedback_open: boolean;
};

export default function GalleryPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [selectedGroup, setSelectedGroup] = useState("1");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [strength, setStrength] = useState("");
  const [improvement, setImprovement] = useState("");
  const [alternative, setAlternative] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    async function loadWorks() {
      try {
        const response = await fetch("/api/student/gallery");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "無法讀取作品資料");
        }

        setWorks(result.works);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "讀取作品時發生錯誤"
        );
      } finally {
        setLoading(false);
      }
    }

    loadWorks();
  }, []);

  const selectedWork = works.find(
    (work) => work.group_number === Number(selectedGroup)
  );

  function handleGroupChange(value: string) {
    setSelectedGroup(value);

    // 切換組別時，清空尚未送出的回饋
    setStrength("");
    setImprovement("");
    setAlternative("");
    setSubmitMessage("");
    setSubmitError("");
  }

  async function handleSubmitFeedback(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedWork) {
      setSubmitError("目前沒有可回饋的作品");
      return;
    }

    setSubmitting(true);
    setSubmitMessage("");
    setSubmitError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          work_id: selectedWork.id,
          strength,
          improvement,
          alternative,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "回饋提交失敗，請稍後再試");
      }

      setSubmitMessage("感謝你的回饋！已匿名提交成功。");
      setStrength("");
      setImprovement("");
      setAlternative("");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "提交時發生錯誤"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #DADFE6",
    borderRadius: 8,
    fontSize: 15,
    lineHeight: 1.6,
    boxSizing: "border-box" as const,
    fontFamily: "inherit",
    resize: "vertical" as const,
    background: "#FFFFFF",
  };

  const labelStyle = {
    display: "block",
    color: "#263F60",
    fontWeight: 700,
    marginBottom: 8,
  };

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "40px 24px",
        minHeight: "100vh",
        background: "#FAF9F6",
      }}
    >
      <p
        style={{
          color: "#D58B42",
          fontWeight: 700,
          letterSpacing: 3,
        }}
      >
        IDEA LAB
      </p>

      <h1 style={{ color: "#263F60", fontSize: 32 }}>
        創意解方實驗室
      </h1>

      <p style={{ color: "#778397", marginBottom: 28 }}>
        一起看看各組提出了哪些創意解方，也歡迎留下你的匿名回饋。
      </p>

      {/* 組別選擇 */}
      <section
        style={{
          background: "#FFFFFF",
          border: "1px solid #EAE6DE",
          borderRadius: 16,
          padding: 24,
          marginBottom: 24,
        }}
      >
        <label
          htmlFor="group-select"
          style={{
            display: "block",
            color: "#263F60",
            fontWeight: 700,
            marginBottom: 10,
          }}
        >
          選擇想瀏覽的組別
        </label>

        <select
          id="group-select"
          value={selectedGroup}
          onChange={(event) => handleGroupChange(event.target.value)}
          style={{
            width: "100%",
            maxWidth: 300,
            padding: "12px",
            border: "1px solid #DADFE6",
            borderRadius: 8,
            fontSize: 16,
            color: "#263F60",
            background: "#FFFFFF",
          }}
        >
          {[1, 2, 3, 4].map((groupNumber) => (
            <option key={groupNumber} value={String(groupNumber)}>
              第 {groupNumber} 組
            </option>
          ))}
        </select>
      </section>

      {loading && (
        <p style={{ color: "#778397" }}>
          正在讀取作品資料……
        </p>
      )}

      {error && (
        <p style={{ color: "#C0392B" }}>
          {error}
        </p>
      )}

      {!loading && !error && !selectedWork && (
        <section
          style={{
            background: "#FFFFFF",
            padding: 32,
            borderRadius: 16,
            border: "1px solid #EAE6DE",
            textAlign: "center",
            marginBottom: 24,
          }}
        >
          <h2 style={{ color: "#263F60" }}>
            第 {selectedGroup} 組目前尚無公開作品
          </h2>
          <p style={{ color: "#778397" }}>
            請選擇其他組別，或稍後再來看看。
          </p>
        </section>
      )}

      {!loading && !error && selectedWork && (
        <>
          {/* 作品內容 */}
          <article
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE6DE",
              borderRadius: 16,
              overflow: "hidden",
              marginBottom: 24,
            }}
          >
            {selectedWork.media_url ? (
              <div style={{ background: "#263F60" }}>
                <video
                  key={selectedWork.id}
                  src={selectedWork.media_url}
                  controls
                  playsInline
                  style={{
                    display: "block",
                    width: "100%",
                    maxHeight: 480,
                    objectFit: "contain",
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  background: "#F0F2F5",
                  padding: 40,
                  textAlign: "center",
                  color: "#778397",
                }}
              >
                目前沒有上傳影片
              </div>
            )}

            <div style={{ padding: 24 }}>
              <p
                style={{
                  color: "#D58B42",
                  fontWeight: 700,
                  marginTop: 0,
                }}
              >
                第 {selectedWork.group_number ?? "?"} 組
              </p>

              <h2 style={{ color: "#263F60", fontSize: 24 }}>
                {selectedWork.title}
              </h2>

              <h3 style={{ color: "#263F60", fontSize: 17 }}>
                我們想解決的問題
              </h3>

              <p
                style={{
                  color: "#58677A",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.8,
                }}
              >
                {selectedWork.problem_description}
              </p>

              <h3 style={{ color: "#263F60", fontSize: 17 }}>
                我們提出的解決方案
              </h3>

              <p
                style={{
                  color: "#58677A",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.8,
                }}
              >
                {selectedWork.solution_description}
              </p>
            </div>
          </article>

          {/* 匿名回饋表單 */}
          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE6DE",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h2
              style={{
                color: "#263F60",
                fontSize: 22,
                marginTop: 0,
              }}
            >
              留下你的匿名回饋
            </h2>

            <p
              style={{
                color: "#778397",
                fontSize: 14,
                lineHeight: 1.7,
                marginBottom: 24,
              }}
            >
              請分享你對這組作品的想法。回饋將以匿名方式提交。
            </p>

            {selectedWork.is_feedback_open ? (
              <form onSubmit={handleSubmitFeedback}>
                <div style={{ marginBottom: 20 }}>
                  <label
                    htmlFor="strength"
                    style={labelStyle}
                  >
                    1. 我認為這個作品做得好的地方
                  </label>

                  <textarea
                    id="strength"
                    value={strength}
                    onChange={(event) => setStrength(event.target.value)}
                    required
                    maxLength={1000}
                    rows={4}
                    placeholder="請分享這個作品讓你印象深刻的地方……"
                    style={inputStyle}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label
                    htmlFor="improvement"
                    style={labelStyle}
                  >
                    2. 我認為可以改進的地方
                  </label>

                  <textarea
                    id="improvement"
                    value={improvement}
                    onChange={(event) => setImprovement(event.target.value)}
                    required
                    maxLength={1000}
                    rows={4}
                    placeholder="你覺得這個作品還有哪些可以調整的地方？"
                    style={inputStyle}
                  />
                </div>

                <div style={{ marginBottom: 24 }}>
                  <label
                    htmlFor="alternative"
                    style={labelStyle}
                  >
                    3. 我想到的其他建議
                  </label>

                  <textarea
                    id="alternative"
                    value={alternative}
                    onChange={(event) => setAlternative(event.target.value)}
                    required
                    maxLength={1000}
                    rows={4}
                    placeholder="如果是你，還會想到什麼其他做法？"
                    style={inputStyle}
                  />
                </div>

                {submitMessage && (
                  <p
                    role="status"
                    style={{
                      color: "#287A4B",
                      background: "#EAF5EE",
                      padding: 12,
                      borderRadius: 8,
                      lineHeight: 1.6,
                    }}
                  >
                    {submitMessage}
                  </p>
                )}

                {submitError && (
                  <p
                    role="alert"
                    style={{
                      color: "#C0392B",
                      background: "#FCEEEE",
                      padding: 12,
                      borderRadius: 8,
                      lineHeight: 1.6,
                    }}
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: "100%",
                    padding: "14px",
                    border: "none",
                    borderRadius: 8,
                    background: submitting ? "#AAB4C0" : "#263F60",
                    color: "#FFFFFF",
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: submitting ? "not-allowed" : "pointer",
                  }}
                >
                  {submitting ? "正在提交……" : "提交匿名回饋"}
                </button>
              </form>
            ) : (
              <p
                style={{
                  color: "#778397",
                  background: "#F4F5F7",
                  padding: 16,
                  borderRadius: 8,
                  lineHeight: 1.7,
                }}
              >
                這件作品目前尚未開放回饋，感謝你的參與。
              </p>
            )}
          </section>
        </>
      )}

      {/* 返回首頁 */}
      <div style={{ textAlign: "center", marginTop: 32 }}>
        <a
          href="/"
          style={{
            color: "#54799F",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          ← 返回創意解方實驗室首頁
        </a>
      </div>
    </main>
  );
}
