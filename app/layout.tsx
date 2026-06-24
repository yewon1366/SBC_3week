import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alt — AI 프롬프트 공유 플랫폼",
  description: "키보드의 Alt 키처럼, AI는 이제 모든 업무의 보조키입니다.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
