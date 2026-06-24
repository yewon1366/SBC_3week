import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alt — AI 소통 플랫폼",
  description: "질문하고, 답하고, 좋은 정보를 함께 나눠요.",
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
