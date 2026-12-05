import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "創意解方實驗室｜Idea Lab",
  description: "設計思考課堂活動平台，分享創意解方與匿名回饋。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
