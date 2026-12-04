import type { Metadata } from "next";
import { Footer, Header } from "@/components/Chrome";
import LocaleProvider from "@/components/LocaleProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Web Reference",
  description:
    "출판사 UXUI 레퍼런스 아카이브 — 메인페이지를 데스크탑/모바일로 한 번에",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // lang 은 마운트 후 선택한 언어로 LocaleProvider 가 바꿔준다
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* Pretendard — 야놀자 디자인 시스템 기본 서체 (OFL 1.1) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css"
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-fg">
        <LocaleProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
