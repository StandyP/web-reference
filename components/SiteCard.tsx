"use client";

import Link from "next/link";
import type { Site } from "@/lib/sites";
import { useLocale } from "./LocaleProvider";
import Shot from "./Shot";

/**
 * 리스트 카드 — 한 사이트당 데스크탑 1장 + 모바일 1장.
 * 데스크탑 썸네일 위에 모바일 썸네일을 오른쪽 아래로 겹쳐 올린다.
 *
 * 썸네일·이름 클릭 → 상세 페이지
 * 도메인 클릭 / 썸네일 우상단 버튼 → 실제 사이트 새 창
 */
export default function SiteCard({ site }: { site: Site }) {
  const { t, cat } = useLocale();

  const domain = site.url
    ? site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : null;

  return (
    <div className="group">
      {/* 썸네일 영역 */}
      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface-2 transition-[box-shadow,border-color] duration-300 group-hover:border-border-strong group-hover:shadow-[var(--shot-shadow)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-bg">
        <Link
          href={`/site/${site.slug}`}
          className="block focus-visible:outline-none"
          aria-label={`${site.name} ${t("card.detail")}`}
        >
          {/* 데스크탑 */}
          <div className="aspect-[16/10] overflow-hidden bg-surface">
            <Shot
              src={site.shots.desktopThumb}
              alt={`${site.name} ${t("shot.desktopAlt")}`}
              className="h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
              emptyLabel={`${t("shot.missingDesktop")}\nnpm run capture -- ${site.url ?? site.slug}`}
            />
          </div>
        </Link>

        {/* 모바일 — 오른쪽 아래 겹침 */}
        <div className="pointer-events-none absolute bottom-3 right-3 w-[21%] min-w-[64px] max-w-[112px] overflow-hidden rounded-[var(--radius-sm)] border border-white/60 bg-surface shot-shadow dark:border-white/10">
          <div className="aspect-[390/844] overflow-hidden">
            <Shot
              src={site.shots.mobileThumb}
              alt={`${site.name} ${t("shot.mobileAlt")}`}
              className="h-full object-cover object-top"
              emptyLabel={t("shot.missingMobile")}
            />
          </div>
        </div>

        {/* 실제 사이트 바로가기 — 호버 시 노출 */}
        {site.url && (
          <a
            href={site.url}
            target="_blank"
            rel="noreferrer"
            title={`${domain} — ${t("card.openTitle")}`}
            className="type-label utility-shadow absolute right-3 top-3 flex h-10 items-center gap-1.5 rounded-[var(--radius-chip)] bg-accent px-4 text-accent-fg opacity-0 transition-opacity duration-200 hover:opacity-90 focus-visible:opacity-100 focus-visible:outline-none group-hover:opacity-100"
          >
            {t("card.open")}
            <ExternalIcon />
          </a>
        )}
      </div>

      {/* 메타 */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/site/${site.slug}`}
            className="type-label block truncate text-fg transition-opacity hover:opacity-60 focus-visible:underline focus-visible:outline-none"
          >
            {site.name}
          </Link>
          {site.url && (
            <a
              href={site.url}
              target="_blank"
              rel="noreferrer"
              className="type-badge mt-1 flex max-w-full items-center gap-1 font-mono text-fg-subtle transition-colors hover:text-fg focus-visible:text-fg focus-visible:outline-none"
            >
              <span className="truncate">{domain}</span>
              <ExternalIcon className="shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
            </a>
          )}
        </div>
        <span className="type-badge shrink-0 rounded-[var(--radius-chip)] bg-surface-2 px-2.5 py-1 text-fg">
          {cat(site.category)}
        </span>
      </div>

      {site.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {site.tags.map((tag) => (
            <span
              key={tag}
              className="type-badge rounded-[var(--radius-chip)] bg-surface-2 px-2.5 py-1 text-fg-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** 새 창 열기 아이콘 */
function ExternalIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`h-[1em] w-[1em] ${className}`}
    >
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
