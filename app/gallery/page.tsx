
"use client";

import { useEffect, useState } from "react";

type Work = {
  id: string;
  group_number: number | null;
  title: string;
  problem_description: string;
  solution_description: string;
  media_url: string | null;
  updated_at: string;
};

export default function GalleryPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <main
      style={{
        maxWidth: 1000,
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

      <p style={{ color: "#778397", marginBottom: 36 }}>
        一起看看各組提出了哪些創意解方。
      </p>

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

      {!loading && !error && works.length === 0 && (
        <section
          style={{
            background: "#FFFFFF",
            padding: 32,
            borderRadius: 16,
            border: "1px solid #EAE6DE",
            textAlign: "center",
          }}
        >
          <h2 style={{ color: "#263F60" }}>
            目前還沒有公開作品
          </h2>
          <p style={{ color: "#778397" }}>
            請稍後再來看看，期待各組的創意成果！
          </p>
        </section>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 24,
        }}
      >
        {works.map((work) => (
          <article
            key={work.id}
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE6DE",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {work.media_url && (
              <div style={{ background: "#263F60" }}>
                <video
                  src={work.media_url}
                  controls
                  playsInline
                  style={{
                    display: "block",
                    width: "100%",
                    maxHeight: 300,
                    objectFit: "contain",
                  }}
                />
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
                第 {work.group_number ?? "?"} 組
              </p>

              <h2 style={{ color: "#263F60", fontSize: 22 }}>
                {work.title}
              </h2>

              <h3 style={{ color: "#263F60", fontSize: 16 }}>
                我們想解決的問題
              </h3>

              <p
                style={{
                  color: "#58677A",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.7,
                }}
              >
                {work.problem_description}
              </p>

              <h3 style={{ color: "#263F60", fontSize: 16 }}>
                我們提出的解決方案
              </h3>

              <p
                style={{
                  color: "#58677A",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.7,
                }}
              >
                {work.solution_description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
