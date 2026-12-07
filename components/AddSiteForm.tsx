"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/sites";
import { useLocale } from "./LocaleProvider";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; url: string }
  | { kind: "error"; message: string };

export default function AddSiteForm() {
  const { t, cat } = useLocale();

  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [tags, setTags] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const sending = status.kind === "sending";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;

    if (!url.trim() || !category || !password) {
      setStatus({ kind: "error", message: t("add.errRequired") });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/add", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url, category, name, tags, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setStatus({
          kind: "error",
          message: data.error ?? `오류 ${res.status}`,
        });
        return;
      }

      setStatus({ kind: "done", url: data.url ?? url });
      // 비밀번호만 남기고 비운다 — 연달아 등록할 때 다시 치지 않도록
      setUrl("");
      setName("");
      setTags("");
    } catch {
      setStatus({ kind: "error", message: t("add.errNetwork") });
    }
  }

  /* ── 등록 완료 ────────────────────────────────── */
  if (status.kind === "done") {
    return (
      <div className="rounded-[var(--radius-card)] border border-border bg-surface p-7">
        <p className="type-action text-fg">{t("add.done")}</p>
        <p className="type-badge mt-2 break-all font-mono text-fg-subtle">
          {status.url}
        </p>
        <p className="type-badge mt-3 text-fg-muted">{t("add.doneHint")}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatus({ kind: "idle" })}
            className="type-label control-h rounded-[var(--radius-chip)] bg-accent px-4 text-accent-fg transition-opacity hover:opacity-90"
          >
            {t("add.addAnother")}
          </button>
          <Link
            href="/"
            className="type-label control-h flex items-center rounded-[var(--radius-chip)] border border-border px-4 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
          >
            {t("add.backToList")}
          </Link>
        </div>
      </div>
    );
  }

  /* ── 입력 폼 ─────────────────────────────────── */
  return (
    <form
      onSubmit={submit}
      className="rounded-[var(--radius-card)] border border-border bg-surface p-7"
    >
      <Field label={t("add.url")} required>
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          autoComplete="off"
          className={inputClass}
        />
      </Field>

      <Field label={t("add.category")} required>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputClass} appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10`}
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          }}
        >
          <option value="">{t("add.selectCategory")}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {cat(c.id)}
            </option>
          ))}
        </select>
      </Field>

      <Field label={t("add.name")} hint={t("add.optional")}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("add.namePlaceholder")}
          autoComplete="off"
          className={inputClass}
        />
      </Field>

      <Field label={t("add.tags")} hint={t("add.optional")}>
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder={t("add.tagsPlaceholder")}
          autoComplete="off"
          className={inputClass}
        />
      </Field>

      <Field label={t("add.password")} required>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className={`${inputClass} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={t(showPassword ? "add.hidePassword" : "add.showPassword")}
            aria-pressed={showPassword}
            className="absolute right-0 top-0 flex h-full w-11 items-center justify-center rounded-r-[var(--radius-sm)] text-fg-subtle transition-colors hover:text-fg focus-visible:text-fg focus-visible:outline-none"
          >
            {showPassword ? (
              <EyeOff size={17} strokeWidth={1.9} aria-hidden />
            ) : (
              <Eye size={17} strokeWidth={1.9} aria-hidden />
            )}
          </button>
        </div>
      </Field>

      {status.kind === "error" && (
        <p
          role="alert"
          className="type-badge mt-5 rounded-[var(--radius-sm)] bg-surface-2 px-3.5 py-2.5 text-fg"
        >
          {status.message}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="type-label control-h mt-6 w-full rounded-[var(--radius-chip)] bg-accent px-4 text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {sending ? t("add.submitting") : t("add.submit")}
      </button>
    </form>
  );
}

const inputClass =
  "type-body control-h w-full rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 text-fg placeholder:text-fg-subtle focus:border-border-strong focus:outline-none";

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="mb-4 block last:mb-0">
      <span className="type-label mb-1.5 flex items-baseline gap-1.5 text-fg">
        {label}
        {required ? (
          <i className="not-italic text-brand">*</i>
        ) : (
          hint && <i className="type-badge not-italic text-fg-subtle">{hint}</i>
        )}
      </span>
      {children}
    </label>
  );
}
