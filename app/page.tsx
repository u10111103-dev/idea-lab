
import Link from "next/link";

const features = [
  {
    icon: "🎬",
    title: "AI 影片生成",
    description: "將小組提出的創意解方，轉化成一段精彩的影片",
    detail: "CREATE YOUR VIDEO",
    href: "/video-studio",
    background: "#EDF3FA",
    accent: "#54799F",
  },
  {
    icon: "📤",
    title: "上傳小組作品",
    description: "提交你們的創意解方與成果",
    detail: "SHARE YOUR IDEA",
    href: "/submit",
    background: "#F0F5FA",
    accent: "#54799F",
  },
  {
    icon: "🎨",
    title: "探索創意解方",
    description: "欣賞各組影片與創意成果，探索不同的問題解決方式",
    detail: "EXPLORE IDEAS",
    href: "/gallery",
    background: "#F1F5EC",
    accent: "#64845B",
  },
  {
    icon: "💬",
    title: "查看作品回饋",
    description: "看看其他組對你們作品提出的想法與建議",
    detail: "VIEW FEEDBACK",
    href: "/feedback",
    background: "#F7EFF5",
    accent: "#A16D91",
  },
];

export default function Home() {
  return (
    <main
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        padding: "48px 24px",
        minHeight: "100vh",
      }}
    >
      <header
        style={{
          textAlign: "center",
          marginBottom: 64,
        }}
      >
        <p
          style={{
            color: "#D58B42",
            fontWeight: 700,
            letterSpacing: 3,
            fontSize: 13,
          }}
        >
          DESIGN THINKING WORKSHOP
        </p>

        <h1
          style={{
            fontSize: "clamp(32px, 6vw, 46px)",
            color: "#263F60",
            marginBottom: 8,
          }}
        >
          創意解方實驗室
        </h1>

        <p
          style={{
            fontSize: 18,
            color: "#778397",
            letterSpacing: 4,
          }}
        >
          IDEA LAB
        </p>

        <p
          style={{
            lineHeight: 2,
            marginTop: 28,
            color: "#596579",
          }}
        >
          從發現問題開始，透過創意發想與設計思考，
          <br />
          一起探索不一樣的解決方式。
        </p>
      </header>

      <section>
        <h2
          style={{
            fontSize: 25,
            color: "#263F60",
            marginBottom: 8,
          }}
        >
          今天要進行什麼任務？
        </h2>

        <p
          style={{
            color: "#778397",
            marginBottom: 28,
          }}
        >
          選擇下方功能，開始你們的創意探索旅程。
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
            gap: 20,
          }}
        >
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              style={{
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div
                style={{
                  background: feature.background,
                  borderRadius: 20,
                  padding: 28,
                  minHeight: 205,
                  border: "1px solid #EAE6DE",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                  boxSizing: "border-box",
                }}
              >
                <div>
                  <div style={{ fontSize: 38, marginBottom: 20 }}>
                    {feature.icon}
                  </div>

                  <h3
                    style={{
                      fontSize: 21,
                      color: "#263F60",
                      marginBottom: 10,
                    }}
                  >
                    {feature.title}
                  </h3>

                  <p
                    style={{
                      fontSize: 14,
                      lineHeight: 1.8,
                      color: "#778397",
                    }}
                  >
                    {feature.description}
                  </p>
                </div>

                <p
                  style={{
                    color: feature.accent,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: 1.5,
                    marginTop: 24,
                  }}
                >
                  {feature.detail}　→
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer
        style={{
          textAlign: "center",
          marginTop: 80,
          padding: 24,
          color: "#778397",
          borderTop: "1px solid #EAE6DE",
          fontSize: 13,
        }}
      >
        IDEA LAB · 創意解方實驗室

        <p style={{ marginTop: 12 }}>
          <Link
            href="/admin"
            style={{
              color: "#9A9A9A",
              textDecoration: "none",
              fontSize: 12,
            }}
          >
            教師管理入口
          </Link>
        </p>
      </footer>
    </main>
  );
}
