"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LOCALES, type Locale } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/** 헤더 언어 드롭다운 — 선택하면 그 자리에서 바로 바뀐다. */
export default function LanguageSelect() {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const current = LOCALES.find((l) => l.id === locale) ?? LOCALES[0];

  // 바깥 클릭 · ESC 로 닫기
  useEffect(() => {
    if (!open) return;

    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (id: Locale) => {
    setLocale(id);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={t("lang.label")}
        className="type-label flex h-9 items-center gap-1.5 rounded-[var(--radius-chip)] border border-border bg-surface px-3 text-fg-muted transition-colors hover:border-border-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <GlobeIcon />
        <span>{current.short}</span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={t("lang.label")}
          className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[148px] overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface py-1 shot-shadow"
        >
          {LOCALES.map((l) => {
            const active = l.id === locale;
            return (
              <li key={l.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => choose(l.id)}
                  className={`type-label flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors ${
                    active
                      ? "bg-surface-2 text-fg"
                      : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                  }`}
                >
                  <span>{l.label}</span>
                  {active ? (
                    <CheckIcon />
                  ) : (
                    <span className="type-badge text-fg-subtle">{l.short}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
      className="h-[14px] w-[14px]"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`h-[11px] w-[11px] transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-[13px] w-[13px]"
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}
