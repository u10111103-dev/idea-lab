const groups = [
  { number: 1, color: "#FCE8D5", icon: "💡" },
  { number: 2, color: "#DCE9F5", icon: "🎨" },
  { number: 3, color: "#E4EEDC", icon: "🚀" },
  { number: 4, color: "#F3E3EC", icon: "✨" },
];

export default function Home() {
  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 24px" }}>
      <header style={{ textAlign: "center", marginBottom: 56 }}>
        <p style={{ color: "#D58B42", fontWeight: 700, letterSpacing: 3 }}>
          DESIGN THINKING WORKSHOP
        </p>

        <h1 style={{ fontSize: 42, color: "#263F60", marginBottom: 16 }}>
          創意解方實驗室
        </h1>

        <p style={{ fontSize: 18, color: "#778397" }}>
          IDEA LAB
        </p>

        <p style={{ lineHeight: 1.9, marginTop: 28 }}>
          從發現問題開始，透過創意發想與設計思考，
          <br />
          一起探索不一樣的解決方式。
        </p>
      </header>

      <section>
        <h2 style={{ fontSize: 24, marginBottom: 8 }}>
          探索各組的創意解方
        </h2>

        <p style={{ color: "#778397", marginBottom: 28 }}>
          點選小組卡片，觀看作品並留下你的想法。
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
          }}
        >
          {groups.map((group) => (
            <div
              key={group.number}
              style={{
                background: "#FFFFFF",
                borderRadius: 20,
                padding: 28,
                border: "1px solid #EAE6DE",
              }}
            >
              <div
                style={{
                  background: group.color,
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 30,
                }}
              >
                {group.icon}
              </div>

              <h3 style={{ fontSize: 22, marginBottom: 8 }}>
                第 {group.number} 組
              </h3>

              <p style={{ color: "#778397", fontSize: 14 }}>
                作品尚未上架
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          textAlign: "center",
          marginTop: 72,
          padding: 24,
          color: "#778397",
          borderTop: "1px solid #EAE6DE",
          fontSize: 13,
        }}
      >
        IDEA LAB · 創意解方實驗室
      </footer>
    </main>
  );
}
