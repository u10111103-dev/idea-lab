
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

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
  const [file, setFile] = useState<File | null>(null);

  const [loadingGroups, setLoadingGroups] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!group || !title.trim() || !problem.trim() || !solution.trim()) {
      setError("請完整填寫所有作品資料。");
      return;
    }

    if (file) {
      const allowedTypes = ["video/mp4", "image/gif"];

      if (!allowedTypes.includes(file.type)) {
        setError("目前只接受 MP4 或 GIF 格式。");
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setError("檔案大小不可超過 50 MB。");
        return;
      }
    }

    setSubmitting(true);

    try {
      // 1. 儲存作品文字資料
      const response = await fetch("/api/student/works", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          group_id: group,
          title,
          problem_description: problem,
          solution_description: solution,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "作品儲存失敗");
      }

      // 2. 有選擇媒體檔案時，直接上傳至 Supabase
      if (file) {
        setUploading(true);

        // 2-1. 向伺服器取得安全上傳憑證
        const signedResponse = await fetch("/api/student/media", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            group_id: group,
            file_type: file.type,
            file_size: file.size,
          }),
        });

        const signedResult = await signedResponse.json();

        if (!signedResponse.ok || !signedResult.success) {
          throw new Error(
            signedResult.error || "無法取得安全上傳連結"
          );
        }

        // 2-2. 瀏覽器直接將檔案上傳至 Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from("idea-lab-videos")
          .uploadToSignedUrl(
            signedResult.path,
            signedResult.token,
            file,
            {
              contentType: file.type,
              upsert: false,
            }
          );

        if (uploadError) {
          throw new Error(`檔案上傳失敗：${uploadError.message}`);
        }

        // 2-3. 通知伺服器更新作品的媒體路徑
        const completeResponse = await fetch(
          "/api/student/media/complete",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              group_id: group,
              file_path: signedResult.path,
            }),
          }
        );

        const completeResult = await completeResponse.json();

        if (!completeResponse.ok || !completeResult.success) {
          throw new Error(
            completeResult.error || "媒體檔案已上傳，但作品資料更新失敗"
          );
        }

        setMessage("作品資料與媒體檔案都已成功儲存！");
        setFile(null);
      } else {
        setMessage("作品資料已成功儲存！");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "提交時發生錯誤，請稍後再試"
      );
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  }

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

        <form onSubmit={handleSubmit}>
          <label>選擇組別</label>
          <select
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            disabled={loadingGroups || !!error || submitting}
            required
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

          <label>作品名稱</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="請為你們的解方取一個名稱"
            maxLength={100}
            required
            disabled={submitting}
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
            required
            disabled={submitting}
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
            required
            disabled={submitting}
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

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontWeight: 600 }}>
              上傳作品影片或 GIF
            </label>

            <p style={{ color: "#778397", fontSize: 13 }}>
              支援 MP4、GIF，單一檔案不可超過 50 MB。
            </p>

            <input
              type="file"
              accept="video/mp4,image/gif,.mp4,.gif"
              disabled={submitting}
              onChange={(e) => {
                const selectedFile = e.target.files?.[0] || null;
                setFile(selectedFile);
              }}
              style={{
                display: "block",
                width: "100%",
                marginTop: 12,
              }}
            />

            {file && (
              <p style={{ color: "#263F60", fontSize: 13 }}>
                已選擇：{file.name}（
                {(file.size / 1024 / 1024).toFixed(2)} MB）
              </p>
            )}
          </div>

          {error && (
            <p style={{ color: "#C0392B" }}>
              {error}
            </p>
          )}

          {message && (
            <p style={{ color: "#228B62", fontWeight: 700 }}>
              {message}
            </p>
          )}

          {uploading && (
            <p style={{ color: "#D58B42" }}>
              正在上傳媒體檔案，請稍候……
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || loadingGroups || !!error}
            style={{
              width: "100%",
              padding: 14,
              background: submitting ? "#9AA5B1" : "#263F60",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 700,
              cursor: submitting ? "not-allowed" : "pointer",
            }}
          >
            {submitting
              ? uploading
                ? "正在上傳檔案..."
                : "正在儲存作品..."
              : "提交作品"}
          </button>
        </form>

        <p style={{ color: "#778397", fontSize: 13, marginTop: 20 }}>
          提交後，同組再次提交將更新原有作品。
        </p>
      </section>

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
