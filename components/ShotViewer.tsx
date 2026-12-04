"use client";

import { useState } from "react";
import type { Site } from "@/lib/sites";
import { useLocale } from "./LocaleProvider";
import Shot from "./Shot";

type Mode = "both" | "desktop" | "mobile";

const MODES = [
  { id: "both", key: "view.both" },
  { id: "desktop", key: "view.desktop" },
  { id: "mobile", key: "view.mobile" },
] as const;

/**
 * 상세 페이지 뷰어.
 * 풀페이지 캡처를 세로로 쭉 이어붙여 보여주고, 페이지 스크롤로 내려본다.
 * '나란히' 모드에서는 데스크탑 컬럼과 모바일 컬럼이 같이 스크롤된다.
 */
export default function ShotViewer({ site }: { site: Site }) {
  const { t } = useLocale();
  const [mode, setMode] = useState<Mode>("both");

  const domain = site.url
    ? site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : site.slug;

  const showDesktop = mode === "both" || mode === "desktop";
  const showMobile = mode === "both" || mode === "mobile";

  return (
    <>
      {/* ── 모드 전환 바 (헤더 바로 아래 고정) ────────── */}
      <div className="sticky top-16 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="control-h flex items-center rounded-[var(--radius-chip)] border border-border bg-surface p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`type-label h-full rounded-[var(--radius-chip)] px-4 transition-colors ${
                  mode === m.id
                    ? "bg-accent text-accent-fg"
                    : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                }`}
              >
                {t(m.key)}
              </button>
            ))}
          </div>

          <div className="type-badge hidden items-center gap-4 text-fg-subtle sm:flex">
            <span>{t("view.desktop")} 1440px</span>
            <span className="h-3 w-px bg-border" />
            <span>{t("view.mobile")} 390px</span>
          </div>
        </div>
      </div>

      {/* ── 풀페이지 캡처 ──────────────────────────── */}
      <div className="mx-auto max-w-[1680px] px-5 pb-24 pt-8 md:px-8">
        <div
          className={`flex flex-col items-start gap-8 lg:flex-row lg:justify-center ${
            mode === "both" ? "lg:gap-8" : ""
          }`}
        >
          {showDesktop && (
            <section
              className={
                mode === "desktop"
                  ? "w-full max-w-[1400px]"
                  : "w-full min-w-0 lg:flex-1 lg:max-w-[1280px]"
              }
            >
              <DeviceLabel
                label={t("view.desktop")}
                meta={`1440 × ${t("view.fullPage")}`}
                href={site.shots.desktopFull[0]}
              />
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shot-shadow">
                <BrowserBar domain={domain} />
                {site.shots.desktopFull.map((src, i) => (
                  <Shot
                    key={src}
                    src={src}
                    alt={`${site.name} ${t("view.desktop")} ${i + 1}`}
                    priority={i === 0}
                    emptyLabel={`${t("view.missingFull")}\npublic${site.shots.desktopFull[0]}`}
                  />
                ))}
              </div>
            </section>
          )}

          {showMobile && (
            <section
              className={
                mode === "mobile"
                  ? "mx-auto w-full max-w-[420px]"
                  : "w-full max-w-[360px] shrink-0 lg:w-[340px]"
              }
            >
              <DeviceLabel
                label={t("view.mobile")}
                meta={`390 × ${t("view.fullPage")}`}
                href={site.shots.mobileFull[0]}
              />
              <div className="overflow-hidden rounded-[28px] border-[3px] border-border-strong bg-surface shot-shadow">
                {site.shots.mobileFull.map((src, i) => (
                  <Shot
                    key={src}
                    src={src}
                    alt={`${site.name} ${t("view.mobile")} ${i + 1}`}
                    priority={i === 0}
                    emptyLabel={`${t("view.missingFull")}\npublic${site.shots.mobileFull[0]}`}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function DeviceLabel({
  label,
  meta,
  href,
}: {
  label: string;
  meta: string;
  href: string;
}) {
  const { t } = useLocale();
  return (
    <div className="mb-2.5 flex items-baseline justify-between gap-3">
      <div className="flex items-baseline gap-2">
        <span className="type-label text-fg">{label}</span>
        <span className="type-badge text-fg-subtle">{meta}</span>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="type-badge text-fg-subtle underline decoration-border underline-offset-2 transition-colors hover:text-fg"
      >
        {t("view.openOriginal")}
      </a>
    </div>
  );
}

/** 데스크탑 캡처 위에 올리는 최소한의 브라우저 바 */
function BrowserBar({ domain }: { domain: string }) {
  return (
    <div className="flex h-8 items-center gap-2 border-b border-border bg-surface-2 px-3">
      <span className="flex gap-1.5">
        <i className="h-2 w-2 rounded-full bg-border" />
        <i className="h-2 w-2 rounded-full bg-border" />
        <i className="h-2 w-2 rounded-full bg-border" />
      </span>
      <span className="truncate font-mono text-[11px] leading-none text-fg-subtle">
        {domain}
      </span>
    </div>
  );
}
