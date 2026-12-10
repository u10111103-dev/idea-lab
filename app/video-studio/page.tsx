
"use client";

import { useEffect, useState } from "react";

const initialBlocks = {
  videoFormat: `請生成一段完整、連貫的 8 秒影片。

影片規格：
- 影片長度：8 秒。
- 畫面比例：16:9 橫式。
- 影片解析度：720p。
- 直接生成完整影片，不要只輸出分鏡圖或故事板。
- 畫面清晰、自然，具有良好的視覺連貫性。`,

  storyStructure: `請依照以下三個階段安排影片內容：

第一階段｜0～2 秒：呈現問題
- 快速呈現作品希望解決的生活情境或困境。
- 讓觀眾容易理解問題發生的原因與影響。

第二階段｜2～6 秒：展示解決方案（最重要）
- 具體展示作品如何運作。
- 呈現使用者實際操作的過程。
- 讓觀眾清楚看見核心功能及使用方式。

第三階段｜6～8 秒：呈現改善成果
- 展示使用解決方案後的正向改變。
- 讓觀眾理解這個方案如何改善原本的問題。`,

  solutionDemo: `請忠實呈現小組提出的解決方案，不可以自行更改核心功能或增加原本沒有提出的功能。

展示要求：
- 影片最重要的部分是具體展示解決方案如何運作。
- 聚焦在一項最重要、最有代表性的核心功能。
- 如果是 App 或數位工具，請展示手機或電腦畫面，以及實際操作流程。
- 如果是實體產品，請清楚呈現產品外觀及使用方式。
- 如果是服務或活動，請呈現服務流程及使用情境。
- 必須讓觀眾看懂「這個方案是什麼、怎麼使用、如何解決問題」。
- 避免只有人物表情、空泛情境或抽象特效，卻沒有實際展示功能。
- 不要加入未經小組提出的功能、服務或產品特色。`,

  visualStyle: `請依照作品主題，自行選擇適合的視覺風格、人物、場景、服裝及色彩。

畫面要求：
- 整體風格自然、清晰、有吸引力。
- 人物、產品及場景在影片中保持一致。
- 動作自然，畫面銜接流暢。
- 適度運用鏡頭移動及畫面變化，提升影片表現力。
- 以清楚呈現解決方案為優先，不需要過度華麗的視覺特效。`,

  audioSettings: `聲音與文字設定：
- 不需要旁白。
- 不需要人物對話或口白。
- 完全不要加入字幕、標題文字或畫面文字。
- 可依照影片主題搭配適合的背景音樂。
- 可保留自然環境音或操作音效。
- 聲音應自然，不可干擾影片重點。`,

  restrictions: `影片呈現限制：
- 必須是一段完整、連續的影片。
- 不要使用漫畫分格、分割畫面或多格拼貼。
- 不要使用照片輪播、投影片或靜態圖片切換。
- 不要輸出故事板、分鏡圖或拍攝腳本。
- 不要讓畫面只有人物站立或對著鏡頭微笑。
- 不要使用大量抽象特效取代實際功能展示。
- 不要出現不合理的產品操作或前後不一致的畫面。
- 不要擅自改變小組提出的解決方案。`,

  corePrinciple: `最重要的核心原則：

請將影片的重點放在「解決方案的實際展示」。

觀眾看完影片後，應該能清楚理解：
1. 小組想解決什麼問題？
2. 小組提出什麼解決方案？
3. 這個方案實際如何運作？
4. 這個方案能帶來什麼幫助？

請優先確保功能展示清楚、操作合理、內容容易理解，再考慮視覺效果與轉場。

請直接生成完整的 8 秒影片。`,
};

type BlockKey = keyof typeof initialBlocks;

const blockInfo: { key: BlockKey; title: string; description: string }[] = [
  {
    key: "videoFormat",
    title: "一、影片基本規格",
    description: "影片長度、比例與解析度",
  },
  {
    key: "storyStructure",
    title: "二、影片故事結構",
    description: "依照 8 秒影片安排問題、解決方案與成果",
  },
  {
    key: "solutionDemo",
    title: "三、解決方案展示要求",
    description: "具體呈現作品的核心功能與使用方式",
  },
  {
    key: "visualStyle",
    title: "四、視覺風格與畫面",
    description: "依照作品主題決定人物、場景與視覺風格",
  },
  {
    key: "audioSettings",
    title: "五、聲音與文字設定",
    description: "不加入旁白、對話及字幕",
  },
  {
    key: "restrictions",
    title: "六、影片呈現限制",
    description: "避免分鏡、拼貼及不符合需求的畫面",
  },
  {
    key: "corePrinciple",
    title: "七、核心原則",
    description: "讓觀眾真正看懂解決方案",
  },
];

function buildPrompt(
  group: string,
  title: string,
  problem: string,
  solution: string,
  blocks: Record<BlockKey, string>
) {
  return `【創意解方實驗室｜AI 影片生成指令】

小組：第 ${group} 組

【作品名稱】
${title || "（請填寫作品名稱）"}

【我們想解決的問題】
${problem || "（請填寫想解決的問題）"}

【我們提出的解決方案】
${solution || "（請填寫解決方案）"}

${blockInfo
  .map((block) => `${block.title}\n${blocks[block.key]}`)
  .join("\n\n")}`;
}

export default function VideoStudioPage() {
  const [group, setGroup] = useState("1");
  const [title, setTitle] = useState("");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [blocks, setBlocks] = useState<Record<BlockKey, string>>(
    initialBlocks
  );
  const [finalPrompt, setFinalPrompt] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    setFinalPrompt(buildPrompt(group, title, problem, solution, blocks));
  }, [group, title, problem, solution, blocks]);

  function updateBlock(key: BlockKey, value: string) {
    setBlocks((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setCopyMessage("已成功複製完整指令！可以前往 Google Flow 貼上。");
    } catch {
      setCopyMessage("複製失敗，請手動選取下方完整指令並複製。");
    }
  }

  return (
    <main
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        padding: "40px 24px 64px",
        minHeight: "100vh",
        color: "#263F60",
      }}
    >
      <header style={{ textAlign: "center", marginBottom: 40 }}>
        <p
          style={{
            color: "#D58B42",
            fontWeight: 700,
            letterSpacing: 3,
            fontSize: 13,
          }}
        >
          AI VIDEO STUDIO
        </p>

        <h1 style={{ fontSize: "clamp(30px, 5vw, 40px)", margin: "12px 0" }}>
          AI 影片生成工作區
        </h1>

        <p style={{ color: "#778397", lineHeight: 1.8 }}>
          將你們提出的創意解方，轉化成一段精彩的影片。
          <br />
          填寫作品資訊，調整生成指令，再前往 Google Flow 製作影片。
        </p>
      </header>

      <section
        style={{
          background: "#F0F5FA",
          borderRadius: 18,
          padding: 24,
          marginBottom: 28,
        }}
      >
        <h2 style={{ fontSize: 21, marginTop: 0, marginBottom: 20 }}>
          01｜填寫小組作品資訊
        </h2>

        <label style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
          選擇組別
        </label>

        <select
          value={group}
          onChange={(event) => setGroup(event.target.value)}
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 9,
            border: "1px solid #D5DEE8",
            background: "#FFFFFF",
            fontSize: 15,
            marginBottom: 20,
          }}
        >
          {[1, 2, 3, 4].map((number) => (
            <option key={number} value={String(number)}>
              第 {number} 組
            </option>
          ))}
        </select>

        <label style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
          作品名稱
        </label>

        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="請輸入你們的作品名稱"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 12,
            borderRadius: 9,
            border: "1px solid #D5DEE8",
            fontSize: 15,
            marginBottom: 20,
          }}
        />

        <label style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
          我們想解決的問題
        </label>

        <textarea
          value={problem}
          onChange={(event) => setProblem(event.target.value)}
          placeholder="請描述你們想解決的問題與情境"
          rows={3}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 12,
            borderRadius: 9,
            border: "1px solid #D5DEE8",
            fontSize: 15,
            lineHeight: 1.7,
            resize: "vertical",
            marginBottom: 20,
          }}
        />

        <label style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
          我們提出的解決方案
        </label>

        <textarea
          value={solution}
          onChange={(event) => setSolution(event.target.value)}
          placeholder="請描述你們提出的解決方案，以及它如何幫助使用者"
          rows={3}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 12,
            borderRadius: 9,
            border: "1px solid #D5DEE8",
            fontSize: 15,
            lineHeight: 1.7,
            resize: "vertical",
          }}
        />
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 21, marginBottom: 8 }}>
          02｜影片生成指令設定
        </h2>

        <p style={{ color: "#778397", lineHeight: 1.8, marginBottom: 20 }}>
          以下是預先準備好的影片生成指令。每個區塊都可以自行修改，
          系統會同步更新最下方的完整指令。
        </p>

        <div style={{ display: "grid", gap: 16 }}>
          {blockInfo.map((block) => (
            <div
              key={block.key}
              style={{
                border: "1px solid #E5E8ED",
                borderRadius: 14,
                padding: 20,
                background: "#FFFFFF",
              }}
            >
              <h3 style={{ fontSize: 17, margin: "0 0 6px" }}>
                {block.title}
              </h3>

              <p
                style={{
                  color: "#8993A2",
                  fontSize: 13,
                  margin: "0 0 12px",
                }}
              >
                {block.description}
              </p>

              <textarea
                value={blocks[block.key]}
                onChange={(event) =>
                  updateBlock(block.key, event.target.value)
                }
                rows={Math.max(5, blocks[block.key].split("\n").length + 1)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 14,
                  borderRadius: 9,
                  border: "1px solid #E1E5EA",
                  background: "#FAFBFC",
                  fontSize: 14,
                  lineHeight: 1.8,
                  resize: "vertical",
                  color: "#465367",
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <section
        style={{
          background: "#F7F5F0",
          borderRadius: 18,
          padding: 24,
          marginBottom: 28,
        }}
      >
        <h2 style={{ fontSize: 21, marginTop: 0, marginBottom: 8 }}>
          03｜完整影片生成指令
        </h2>

        <p style={{ color: "#778397", fontSize: 14, lineHeight: 1.8 }}>
          以下內容已整合作品資訊與所有指令區塊。你也可以直接在這裡修改完整指令。
        </p>

        <textarea
          value={finalPrompt}
          onChange={(event) => setFinalPrompt(event.target.value)}
          rows={30}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 16,
            borderRadius: 10,
            border: "1px solid #DDD8CD",
            background: "#FFFFFF",
            fontSize: 14,
            lineHeight: 1.8,
            resize: "vertical",
            color: "#465367",
          }}
        />

        <button
          type="button"
          onClick={copyPrompt}
          style={{
            width: "100%",
            marginTop: 16,
            padding: "15px 20px",
            border: "none",
            borderRadius: 10,
            background: "#54799F",
            color: "#FFFFFF",
            fontSize: 16,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          複製完整影片生成指令
        </button>

        {copyMessage && (
          <p
            role="status"
            style={{
              textAlign: "center",
              color: "#54799F",
              fontSize: 14,
              marginBottom: 0,
            }}
          >
            {copyMessage}
          </p>
        )}
      </section>

      <section
        style={{
          textAlign: "center",
          background: "#EDF3FA",
          borderRadius: 18,
          padding: 28,
        }}
      >
        <h2 style={{ fontSize: 21, marginTop: 0 }}>
          04｜前往 Google Flow 生成影片
        </h2>

        <p style={{ color: "#68788C", lineHeight: 1.8, marginBottom: 20 }}>
          複製完整指令後，使用你們自己的 Google 帳號登入 Google Flow，
          貼上指令並開始生成影片。
        </p>

        <a
          href="https://labs.google/fx/tools/flow"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            padding: "14px 28px",
            borderRadius: 10,
            background: "#54799F",
            color: "#FFFFFF",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          前往 Google Flow →
        </a>
      </section>

      <footer
        style={{
          textAlign: "center",
          marginTop: 40,
          paddingTop: 20,
          borderTop: "1px solid #EAE6DE",
        }}
      >
        <a
          href="/"
          style={{
            color: "#778397",
            textDecoration: "none",
            fontSize: 14,
          }}
        >
          ← 返回創意解方實驗室首頁
        </a>
      </footer>
    </main>
  );
}
