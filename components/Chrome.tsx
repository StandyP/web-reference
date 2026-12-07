"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import LanguageSelect from "./LanguageSelect";
import { useLocale } from "./LocaleProvider";

/** 전역 헤더 — 로고 + 언어 선택 */
export function Header() {
  const { t } = useLocale();
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-4 px-5 md:px-8">
        <Link
          href="/"
          className="flex items-baseline gap-2 transition-opacity hover:opacity-70"
        >
          {/* 야놀자 오렌지는 브랜드 워드마크에만 (그룹 아이덴티티 전용 규칙) */}
          <span className="type-action text-brand">{t("site.title")}</span>
          <span className="type-badge hidden text-fg-subtle sm:inline">
            {t("site.tagline")}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* 옆의 언어 선택과 구분되도록 색을 채운다 */}
          <Link
            href="/add"
            className="type-label flex h-9 items-center gap-1.5 rounded-[var(--radius-chip)] bg-brand-strong pl-3 pr-3.5 text-brand-strong-fg transition-opacity hover:opacity-90"
          >
            <Plus size={15} strokeWidth={2.4} aria-hidden />
            {t("add.link")}
          </Link>
          <LanguageSelect />
        </div>
      </div>
    </header>
  );
}

/* 연락처는 한 곳에서만 고치면 되도록 모아둔다 */
const EMAIL = "tjdud@pybook.co.kr";

/** 전역 푸터 — 제작자 연락처 + 저작권 */
export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-border px-5 py-8 md:px-8">
      <div className="type-badge mx-auto flex max-w-[1680px] flex-col gap-2 text-fg-muted sm:flex-row sm:items-center sm:justify-between">
        {/* 제작 · 전화 · 이메일 */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            {t("footer.by")} {t("footer.name")}
          </span>
          <Divider />
          <span className="flex items-center gap-1.5">
            {t("footer.email")}
            <a
              href={`mailto:${EMAIL}`}
              className="font-mono text-fg-subtle transition-colors hover:text-fg"
            >
              {EMAIL}
            </a>
          </span>
        </div>

        <p className="text-fg-subtle">
          copyright © StandY. all rights reserved.
        </p>
      </div>
    </footer>
  );
}

/** 항목 사이 구분선 — 줄바꿈되면 자연스럽게 묻히도록 얇게 */
function Divider() {
  return (
    <span aria-hidden className="hidden text-fg-subtle sm:inline">
      ｜
    </span>
  );
}
