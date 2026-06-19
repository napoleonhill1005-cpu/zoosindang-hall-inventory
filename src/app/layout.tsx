import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "주신당 홀 재고",
  description: "주신당 강남점 홀 재고체크 · 부족분 카톡 전송",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}
