"use client";

import Link from "next/link";
import type { Site } from "@/lib/sites";
import { useLocale } from "./LocaleProvider";

/** 상세 페이지 상단 정보 패널 */
export function SiteInfo({ site }: { site: Site }) {
  const { t, cat } = useLocale();

  return (
    <div className="border-b border-border">
      <div className="mx-auto max-w-[1680px] px-5 py-8 md:px-8 md:py-10">
        <Link
          href="/"
          className="type-badge mb-5 inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
        >
          <span aria-hidden>←</span> {t("detail.back")}
        </Link>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <span className="type-badge rounded-[var(--radius-chip)] bg-surface-2 px-2.5 py-1 text-fg">
                {cat(site.category)}
              </span>
              {site.capturedAt && (
                <span className="type-badge text-fg-subtle">
                  {site.capturedAt} {t("detail.captured")}
                </span>
              )}
            </div>

            <h1 className="type-display">{site.name}</h1>

            {site.url && (
              <a
                href={site.url}
                target="_blank"
                rel="noreferrer"
                className="type-badge mt-2 inline-flex items-center gap-1.5 font-mono text-fg-muted underline decoration-border underline-offset-[3px] transition-colors hover:text-fg"
              >
                {site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                <span aria-hidden className="text-[10px]">
                  ↗
                </span>
              </a>
            )}

            {site.note && (
              <p className="type-body mt-4 max-w-[62ch] text-fg-muted">
                {site.note}
              </p>
            )}
          </div>

          {site.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 lg:justify-end">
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
      </div>
    </div>
  );
}

type NavSite = { slug: string; name: string; category: string } | null;

/** 하단 이전 / 다음 */
export function SiteNav({ prev, next }: { prev: NavSite; next: NavSite }) {
  if (!prev && !next) return null;
  return (
    <nav className="border-t border-border">
      <div className="mx-auto grid max-w-[1680px] grid-cols-2 divide-x divide-border">
        <NavCell site={prev} direction="prev" />
        <NavCell site={next} direction="next" />
      </div>
    </nav>
  );
}

function NavCell({
  site,
  direction,
}: {
  site: NavSite;
  direction: "prev" | "next";
}) {
  const { t, cat } = useLocale();
  const isNext = direction === "next";

  if (!site) return <div className="px-5 py-7 md:px-8" />;

  return (
    <Link
      href={`/site/${site.slug}`}
      className={`group px-5 py-7 transition-colors hover:bg-surface-hover md:px-8 ${
        isNext ? "text-right" : ""
      }`}
    >
      <span className="type-badge block text-fg-subtle">
        {isNext ? t("detail.next") : t("detail.prev")}
      </span>
      <span className="type-action mt-1 block truncate text-fg">
        {site.name}
      </span>
      <span className="type-badge mt-1 block text-fg-subtle">
        {cat(site.category)}
      </span>
    </Link>
  );
}
