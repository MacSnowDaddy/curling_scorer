import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/TopNav";

export const metadata: Metadata = {
  title: "Curling Scorer",
  description: "カーリングの1投とエンドスコアを記録するアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-neutral-50 text-neutral-900">
        <TopNav />
        {children}
      </body>
    </html>
  );
}
