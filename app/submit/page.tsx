
"use client";

import { useEffect, useState } from "react";

type Group = {
  id: string;
  group_number: number;
};

export default function SubmitPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [group, setGroup] = useState("");
  const [title, setTitle] = useState("");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadGroups() {
      try {
        const response = await fetch("/api/student/groups");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "無法讀取組別資料");
        }

        setGroups(result.groups);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "讀取組別時發生錯誤"
        );
      } finally {
        setLoadingGroups(false);
      }
    }

    loadGroups();
  }, []);

  return (
    <main
      style={{
        maxWidth: 760,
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

      <h1 style={{ color: "#263F60" }}>
        創意解方實驗室
      </h1>

      <p style={{ color: "#778397", marginBottom: 32 }}>
        請各組同學填寫作品資料，完成後提交。
      </p>

      <section
        style={{
          background: "#FFFFFF",
          padding: 28,
          borderRadius: 16,
          border: "1px solid #EAE6DE",
        }}
      >
        <h2 style={{ color: "#263F60" }}>作品資料</h2>

        <label>選擇組別</label>
        <select
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          disabled={loadingGroups || !!error}
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 24px",
            border: "1px solid #D8DDE5",
            borderRadius: 8,
          }}
        >
          <option value="">
            {loadingGroups ? "正在讀取組別..." : "請選擇組別"}
          </option>

          {groups.map((item) => (
            <option key={item.id} value={item.id}>
              第 {item.group_number} 組
            </option>
          ))}
        </select>

        {error && (
          <p style={{ color: "#C0392B" }}>
            {error}
          </p>
        )}

        <label>作品名稱</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="請為你們的解方取一個名稱"
          maxLength={100}
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 24px",
            border: "1px solid #D8DDE5",
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        />

        <label>我們想解決的問題</label>
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="請描述你們觀察到的問題..."
          rows={4}
          maxLength={2000}
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 24px",
            border: "1px solid #D8DDE5",
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        />

        <label>我們提出的解決方案</label>
        <textarea
          value={solution}
          onChange={(e) => setSolution(e.target.value)}
          placeholder="請說明你們的創意解方..."
          rows={5}
          maxLength={2000}
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 24px",
            border: "1px solid #D8DDE5",
            borderRadius: 8,
            boxSizing: "border-box",
          }}
        />

        <p style={{ color: "#778397", fontSize: 13 }}>
          完成資料填寫後，即可提交作品。
        </p>
      </section>
    </main>
  );
}
