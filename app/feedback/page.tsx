
"use client";

import { useCallback, useEffect, useState } from "react";

type Work = {
  id: string;
  group_id: string;
  group_number: number;
  title: string;
  problem_description: string;
  solution_description: string;
  media_url: string | null;
  is_feedback_open: boolean;
};

type FeedbackItem = {
  id: string;
  strength: string;
  improvement: string;
  alternative: string;
  created_at: string;
};

type PublicWork = {
  work_id: string;
  title: string;
  group_number: number | null;
  feedback_count: number;
  feedback: FeedbackItem[];
};

const questions = [
  {
    key: "strength" as const,
    title: "1. 最值得肯定的地方是什麼？",
  },
  {
    key: "improvement" as const,
    title: "2. 有哪些可以再改進的地方？",
  },
  {
    key: "alternative" as const,
    title: "3. 你還想到什麼不同的解決方法？",
  },
];

export default function FeedbackPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [publicWorks, setPublicWorks] = useState<PublicWork[]>([]);
  const [selectedWork, setSelectedWork] = useState("");
  const [strength, setStrength] = useState("");
  const [improvement, setImprovement] = useState("");
  const [alternative, setAlternative] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedbackLoading, setFeedbackLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const loadPublicFeedback = useCallback(async () => {
    try {
      setFeedbackLoading(true);

      const response = await fetch("/api/public-feedback", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setFeedbackMessage(
          data.error || "目前無法讀取匿名回饋。"
        );
        return;
      }

      setPublicWorks(data.works || []);
      setFeedbackMessage("");
    } catch {
      setFeedbackMessage("讀取匿名回饋時發生錯誤，請稍後再試。");
    } finally {
      setFeedbackLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadWorks() {
      try {
        const response = await fetch("/api/student/gallery");
        const data = await response.json();

        if (data.success) {
          setWorks(data.works || []);
        } else {
          setMessage("目前無法讀取作品，請稍後再試。");
        }
      } catch {
        setMessage("讀取作品時發生錯誤，請稍後再試。");
      } finally {
        setLoading(false);
      }
    }

    loadWorks();
    loadPublicFeedback();
  }, [loadPublicFeedback]);

  const availableWorks = works.filter(
    (work) => work.is_feedback_open
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedWork) {
      setMessage("請先選擇要回饋的作品。");
      return;
    }

    if (
      !strength.trim() ||
      !improvement.trim() ||
      !alternative.trim()
    ) {
      setMessage("請完整填寫三個回饋問題。");
      return;
    }

    setSending(true);
    setMessage("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          work_id: selectedWork,
          strength: strength.trim(),
          improvement: improvement.trim(),
          alternative: alternative.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.error || "回饋送出失敗，請稍後再試。");
        return;
      }

      setMessage("回饋已成功送出，謝謝你的分享！");
      setSelectedWork("");
      setStrength("");
      setImprovement("");
      setAlternative("");

      // 提交成功後立即更新下方公開回饋
      await loadPublicFeedback();
    } catch {
      setMessage("送出時發生錯誤，請稍後再試。");
    } finally {
      setSending(false);
    }
  }

  function renderQuestionFeedback(
    work: PublicWork,
    key: "strength" | "improvement" | "alternative"
  ) {
    const answers = work.feedback
      .map((item) => item[key])
      .filter((answer) => answer && answer.trim());

    return (
      <div style={{ marginTop: "14px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <strong style={{ fontSize: "15px" }}>
            {questions.find((question) => question.key === key)?.title}
          </strong>

          <span
            style={{
              background: "#e0f2fe",
              color: "#075985",
              borderRadius: "20px",
              padding: "4px 10px",
              fontSize: "13px",
              whiteSpace: "nowrap",
            }}
          >
            {answers.length} 則
          </span>
        </div>

        {answers.length === 0 ? (
          <p style={{ color: "#94a3b8", fontSize: "14px" }}>
            尚無回饋
          </p>
        ) : (
          <ol style={{ paddingLeft: "24px", marginTop: "10px" }}>
            {answers.map((answer, index) => (
              <li
                key={`${work.work_id}-${key}-${index}`}
                style={{
                  padding: "10px 12px",
                  marginBottom: "8px",
                  background: "#f8fafc",
                  borderRadius: "8px",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {answer}
              </li>
            ))}
          </ol>
        )}
      </div>
    );
  }

  return (
    <main
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "32px 20px",
        color: "#263238",
      }}
    >
      <h1 style={{ fontSize: "30px", fontWeight: "bold" }}>
        匿名作品回饋
      </h1>

      <p style={{ color: "#64748b", lineHeight: 1.8 }}>
        看見不同小組的創意，留下你的想法，讓每個作品都能變得更好！
      </p>

      {/* 填寫匿名回饋 */}
      <section
        style={{
          marginTop: "28px",
          padding: "24px",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
        }}
      >
        <h2 style={{ fontSize: "22px", fontWeight: "bold" }}>
          ✏️ 填寫匿名回饋
        </h2>

        {loading ? (
          <p>作品讀取中，請稍候……</p>
        ) : availableWorks.length === 0 ? (
          <p
            style={{
              background: "#f1f5f9",
              padding: "20px",
              borderRadius: "12px",
            }}
          >
            目前尚未有開放回饋的作品，請稍後再來看看。
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label
              style={{
                display: "block",
                marginTop: "24px",
                fontWeight: "bold",
              }}
            >
              選擇要回饋的小組
            </label>

            <select
              value={selectedWork}
              onChange={(e) => setSelectedWork(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "8px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
            >
              <option value="">請選擇作品</option>
              {availableWorks.map((work) => (
                <option key={work.id} value={work.id}>
                  第 {work.group_number} 組｜{work.title}
                </option>
              ))}
            </select>

            <div style={{ marginTop: "24px" }}>
              <label style={{ display: "block", fontWeight: "bold" }}>
                1. 最值得肯定的地方是什麼？
              </label>
              <textarea
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="分享你欣賞這個作品的地方……"
                style={textareaStyle}
              />
            </div>

            <div style={{ marginTop: "20px" }}>
              <label style={{ display: "block", fontWeight: "bold" }}>
                2. 有哪些可以再改進的地方？
              </label>
              <textarea
                value={improvement}
                onChange={(e) => setImprovement(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="提供一些具體的建議……"
                style={textareaStyle}
              />
            </div>

            <div style={{ marginTop: "20px" }}>
              <label style={{ display: "block", fontWeight: "bold" }}>
                3. 你還想到什麼不同的解決方法？
              </label>
              <textarea
                value={alternative}
                onChange={(e) => setAlternative(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="如果是你，還會想到什麼不同的做法？"
                style={textareaStyle}
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "28px",
                border: "none",
                borderRadius: "8px",
                background: sending ? "#94a3b8" : "#2563eb",
                color: "white",
                fontSize: "16px",
                cursor: sending ? "not-allowed" : "pointer",
              }}
            >
              {sending ? "送出中……" : "送出匿名回饋"}
            </button>
          </form>
        )}

        {message && (
          <p
            style={{
              marginTop: "20px",
              padding: "14px",
              borderRadius: "8px",
              background: "#eff6ff",
              color: "#1e40af",
            }}
          >
            {message}
          </p>
        )}

        <p
          style={{
            marginTop: "28px",
            fontSize: "13px",
            color: "#64748b",
            lineHeight: 1.7,
          }}
        >
          提醒：請針對其他小組的作品提供回饋，並保持尊重與友善。
          每位同學應完成另外三組的回饋。
        </p>
      </section>

      {/* 瀏覽所有匿名回饋 */}
      <section style={{ marginTop: "44px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ fontSize: "24px", fontWeight: "bold" }}>
              💬 所有小組收到的回饋
            </h2>
            <p style={{ color: "#64748b", lineHeight: 1.7 }}>
              每個人都可以瀏覽四組作品的匿名回饋。
            </p>
          </div>

          <button
            type="button"
            onClick={loadPublicFeedback}
            disabled={feedbackLoading}
            style={{
              padding: "9px 14px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              background: "white",
              cursor: feedbackLoading ? "not-allowed" : "pointer",
            }}
          >
            {feedbackLoading ? "更新中……" : "重新整理回饋"}
          </button>
        </div>

        {feedbackMessage && (
          <p
            style={{
              padding: "14px",
              background: "#fff7ed",
              color: "#9a3412",
              borderRadius: "8px",
            }}
          >
            {feedbackMessage}
          </p>
        )}

        {feedbackLoading ? (
          <p>匿名回饋讀取中，請稍候……</p>
        ) : publicWorks.length === 0 ? (
          <p
            style={{
              padding: "20px",
              background: "#f1f5f9",
              borderRadius: "12px",
              color: "#64748b",
            }}
          >
            目前尚無可公開瀏覽的回饋。
          </p>
        ) : (
          [1, 2, 3, 4].map((groupNumber) => {
            const groupWorks = publicWorks.filter(
              (work) => work.group_number === groupNumber
            );

            if (groupWorks.length === 0) {
              return null;
            }

            return (
              <article
                key={groupNumber}
                style={{
                  marginTop: "22px",
                  padding: "22px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  background: "white",
                }}
              >
                <h3
                  style={{
                    fontSize: "21px",
                    fontWeight: "bold",
                    color: "#1d4ed8",
                  }}
                >
                  第 {groupNumber} 組
                </h3>

                {groupWorks.map((work) => (
                  <div
                    key={work.work_id}
                    style={{
                      marginTop: "14px",
                      padding: "16px",
                      background: "#f8fafc",
                      borderRadius: "10px",
                    }}
                  >
                    <h4 style={{ fontSize: "17px", fontWeight: "bold" }}>
                      {work.title}
                    </h4>

                    <p
                      style={{
                        color: "#64748b",
                        fontSize: "13px",
                        marginTop: "4px",
                      }}
                    >
                      共收到 {work.feedback_count} 份回饋
                    </p>

                    {questions.map((question) => (
                      <div key={question.key}>
                        {renderQuestionFeedback(work, question.key)}
                      </div>
                    ))}
                  </div>
                ))}
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}

const textareaStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  marginTop: "8px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "15px",
  lineHeight: 1.6,
  resize: "vertical",
  boxSizing: "border-box",
};
