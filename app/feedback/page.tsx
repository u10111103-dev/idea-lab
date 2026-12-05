
"use client";

import { useEffect, useState } from "react";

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

export default function FeedbackPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [selectedWork, setSelectedWork] = useState("");
  const [strength, setStrength] = useState("");
  const [improvement, setImprovement] = useState("");
  const [alternative, setAlternative] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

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
  }, []);

  const availableWorks = works.filter(
    (work) => work.is_feedback_open
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedWork) {
      setMessage("請先選擇要回饋的作品。");
      return;
    }

    if (!strength.trim() || !improvement.trim() || !alternative.trim()) {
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
    } catch {
      setMessage("送出時發生錯誤，請稍後再試。");
    } finally {
      setSending(false);
    }
  }

  return (
    <main style={{
      maxWidth: "760px",
      margin: "0 auto",
      padding: "32px 20px",
      color: "#263238"
    }}>
      <h1 style={{ fontSize: "30px", fontWeight: "bold" }}>
        匿名作品回饋
      </h1>

      <p style={{ color: "#64748b", lineHeight: 1.8 }}>
        看見不同小組的創意，留下你的想法，讓每個作品都能變得更好！
      </p>

      {loading ? (
        <p>作品讀取中，請稍候……</p>
      ) : availableWorks.length === 0 ? (
        <p style={{
          background: "#f1f5f9",
          padding: "20px",
          borderRadius: "12px"
        }}>
          目前尚未有開放回饋的作品，請稍後再來看看。
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", marginTop: "24px", fontWeight: "bold" }}>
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
              border: "1px solid #cbd5e1"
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
              cursor: sending ? "not-allowed" : "pointer"
            }}
          >
            {sending ? "送出中……" : "送出匿名回饋"}
          </button>
        </form>
      )}

      {message && (
        <p style={{
          marginTop: "20px",
          padding: "14px",
          borderRadius: "8px",
          background: "#eff6ff",
          color: "#1e40af"
        }}>
          {message}
        </p>
      )}

      <p style={{
        marginTop: "28px",
        fontSize: "13px",
        color: "#64748b",
        lineHeight: 1.7
      }}>
        提醒：請針對其他小組的作品提供回饋，並保持尊重與友善。
        每位同學應完成另外三組的回饋。
      </p>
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
  boxSizing: "border-box"
};
