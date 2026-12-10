
"use client";

import { useCallback, useEffect, useState } from "react";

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
  const [publicWorks, setPublicWorks] = useState<PublicWork[]>([]);
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadPublicFeedback = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/public-feedback", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "目前無法讀取匿名回饋。");
      }

      setPublicWorks(data.works || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "讀取匿名回饋時發生錯誤，請稍後再試。"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPublicFeedback();
  }, [loadPublicFeedback]);

  const filteredWorks =
    selectedGroup === "all"
      ? publicWorks
      : publicWorks.filter(
          (work) => work.group_number === Number(selectedGroup)
        );

  const totalFeedback = filteredWorks.reduce(
    (sum, work) => sum + work.feedback_count,
    0
  );

  function renderQuestionFeedback(
    work: PublicWork,
    key: "strength" | "improvement" | "alternative"
  ) {
    const question = questions.find((item) => item.key === key);

    const answers = work.feedback
      .map((item) => item[key])
      .filter((answer) => answer && answer.trim());

    return (
      <section style={{ marginTop: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <strong style={{ color: "#263F60", fontSize: 16 }}>
            {question?.title}
          </strong>

          <span
            style={{
              background: "#E0F2FE",
              color: "#075985",
              borderRadius: 20,
              padding: "4px 12px",
              fontSize: 13,
              whiteSpace: "nowrap",
            }}
          >
            {answers.length} 則回饋
          </span>
        </div>

        {answers.length === 0 ? (
          <p style={{ color: "#94a3b8", fontSize: 14 }}>
            目前尚無此項回饋。
          </p>
        ) : (
          <ol
            style={{
              paddingLeft: 24,
              marginTop: 12,
              display: "grid",
              gap: 10,
            }}
          >
            {answers.map((answer, index) => (
              <li
                key={`${work.work_id}-${key}-${index}`}
                style={{
                  padding: 14,
                  background: "#F8FAFC",
                  border: "1px solid #EAE6DE",
                  borderRadius: 10,
                  color: "#58677A",
                  lineHeight: 1.8,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {answer}
              </li>
            ))}
          </ol>
        )}
      </section>
    );
  }

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "40px 24px",
        minHeight: "100vh",
        background: "#FAF9F6",
        color: "#263F60",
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

      <h1 style={{ fontSize: 30, fontWeight: 700 }}>
        匿名回饋分享區
      </h1>

      <p style={{ color: "#778397", lineHeight: 1.8 }}>
        看見大家對各組作品的想法，從不同觀點中獲得新的靈感。
        所有回饋皆以匿名方式呈現。
      </p>

      {/* 組別篩選 */}
      <section
        style={{
          marginTop: 28,
          marginBottom: 24,
          padding: 20,
          background: "#FFFFFF",
          border: "1px solid #EAE6DE",
          borderRadius: 14,
        }}
      >
        <label
          htmlFor="group-filter"
          style={{
            display: "block",
            fontWeight: 700,
            marginBottom: 10,
          }}
        >
          選擇想瀏覽的組別
        </label>

        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <select
            id="group-filter"
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            style={{
              flex: 1,
              minWidth: 180,
              padding: 12,
              borderRadius: 8,
              border: "1px solid #CBD5E1",
              background: "#FFFFFF",
              color: "#263F60",
              fontSize: 15,
            }}
          >
            <option value="all">全部組別</option>
            <option value="1">第 1 組</option>
            <option value="2">第 2 組</option>
            <option value="3">第 3 組</option>
            <option value="4">第 4 組</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              loadPublicFeedback();
            }}
            disabled={refreshing || loading}
            style={{
              padding: "12px 18px",
              border: "none",
              borderRadius: 8,
              background: "#263F60",
              color: "#FFFFFF",
              cursor: refreshing || loading ? "not-allowed" : "pointer",
              opacity: refreshing || loading ? 0.6 : 1,
            }}
          >
            {refreshing ? "更新中……" : "重新整理回饋"}
          </button>
        </div>
      </section>

      {/* 回饋統計 */}
      {!loading && !error && (
        <div
          style={{
            padding: 18,
            marginBottom: 24,
            background: "#FFFFFF",
            border: "1px solid #EAE6DE",
            borderRadius: 12,
            color: "#58677A",
          }}
        >
          目前顯示{" "}
          <strong>{filteredWorks.length}</strong> 件作品，
          共收到 <strong>{totalFeedback}</strong> 則回饋。
        </div>
      )}

      {loading && (
        <p style={{ color: "#778397" }}>
          正在讀取匿名回饋……
        </p>
      )}

      {error && (
        <p
          style={{
            padding: 16,
            background: "#FEF2F2",
            color: "#C0392B",
            borderRadius: 10,
          }}
        >
          {error}
        </p>
      )}

      {/* 沒有回饋時 */}
      {!loading && !error && filteredWorks.length === 0 && (
        <section
          style={{
            padding: 32,
            background: "#FFFFFF",
            border: "1px solid #EAE6DE",
            borderRadius: 16,
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: 21 }}>
            目前還沒有回饋內容
          </h2>
          <p style={{ color: "#778397", lineHeight: 1.8 }}>
            這個組別目前尚未收到回饋，請稍後再來看看。
          </p>
        </section>
      )}

      {/* 作品與匿名回饋 */}
      <div style={{ display: "grid", gap: 24 }}>
        {!loading &&
          !error &&
          filteredWorks.map((work) => (
            <article
              key={work.work_id}
              style={{
                padding: 24,
                background: "#FFFFFF",
                border: "1px solid #EAE6DE",
                borderRadius: 16,
              }}
            >
              <p
                style={{
                  color: "#D58B42",
                  fontWeight: 700,
                  marginTop: 0,
                }}
              >
                第 {work.group_number} 組
              </p>

              <h2
                style={{
                  fontSize: 21,
                  marginBottom: 8,
                  color: "#263F60",
                }}
              >
                {work.title}
              </h2>

              <p style={{ color: "#778397", fontSize: 14 }}>
                共收到 {work.feedback_count} 則回饋
              </p>

              {questions.map((question) => (
                <div key={question.key}>
                  {renderQuestionFeedback(work, question.key)}
                </div>
              ))}
            </article>
          ))}
      </div>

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