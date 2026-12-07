
"use client";

import { useState } from "react";

type FeedbackItem = {
  id: string;
  work_id: string;
  title: string;
  strength: string;
  improvement: string;
  alternative: string;
  created_at: string;
};

export default function GroupFeedbackPage() {
  const [groupNumber, setGroupNumber] = useState("1");
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess(false);
    setFeedback([]);

    try {
      const response = await fetch("/api/group-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          group_number: Number(groupNumber),
          code,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "查詢失敗，請稍後再試");
      }

      setFeedback(data.feedback || []);
      setSuccess(true);
      setCode("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "系統發生錯誤，請稍後再試"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold tracking-widest text-indigo-600">
            IDEA LAB
          </p>
          <h1 className="text-3xl font-bold text-slate-800">
            小組匿名回饋查詢
          </h1>
          <p className="mt-3 text-slate-500">
            輸入你們小組的查詢代碼，看看其他同學給你們的建議。
          </p>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                選擇小組
              </label>
              <select
                value={groupNumber}
                onChange={(e) => setGroupNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
              >
                {[1, 2, 3, 4].map((number) => (
                  <option key={number} value={number}>
                    第 {number} 組
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                小組查詢代碼
              </label>
              <input
                type="password"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="請輸入小組查詢代碼"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "查詢中……" : "查看小組回饋"}
            </button>
          </form>

          {error && (
            <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}
        </section>

        {success && (
          <section className="mt-8">
            <h2 className="mb-4 text-xl font-bold text-slate-800">
              第 {groupNumber} 組收到的匿名回饋
            </h2>

            {feedback.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm">
                目前還沒有收到回饋，歡迎稍後再來查看！
              </div>
            ) : (
              <div className="space-y-5">
                {feedback.map((item, index) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-white p-6 shadow-sm"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-800">
                        回饋 {feedback.length - index}
                      </h3>
                      <span className="text-sm text-slate-400">
                        {new Date(item.created_at).toLocaleString("zh-TW")}
                      </span>
                    </div>

                    <p className="mb-4 rounded-lg bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                      作品：{item.title}
                    </p>

                    <div className="space-y-4">
                      <div>
                        <h4 className="mb-1 font-semibold text-emerald-700">
                          最值得肯定的地方
                        </h4>
                        <p className="whitespace-pre-wrap text-slate-700">
                          {item.strength}
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-1 font-semibold text-amber-700">
                          可以再改進的地方
                        </h4>
                        <p className="whitespace-pre-wrap text-slate-700">
                          {item.improvement}
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-1 font-semibold text-indigo-700">
                          不同的解決方法
                        </h4>
                        <p className="whitespace-pre-wrap text-slate-700">
                          {item.alternative}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        <p className="mt-8 text-center text-sm text-slate-400">
          創意解方實驗室｜Idea Lab
        </p>
      </div>
    </main>
  );
}
