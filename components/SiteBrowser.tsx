"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, type Site } from "@/lib/sites";
import { useLocale } from "./LocaleProvider";
import SiteCard from "./SiteCard";

type Density = "comfortable" | "compact";

export default function SiteBrowser({ sites }: { sites: Site[] }) {
  const { t, cat } = useLocale();
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [density, setDensity] = useState<Density>("comfortable");

  const counts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const s of sites) out[s.category] = (out[s.category] ?? 0) + 1;
    return out;
  }, [sites]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sites.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        (s.url ?? "").toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)) ||
        (s.note ?? "").toLowerCase().includes(q)
      );
    });
  }, [sites, category, query]);

  const gridCols =
    density === "comfortable"
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
      : "grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

  return (
    <div className="mx-auto max-w-[1680px] px-5 pb-20 pt-8 md:px-8">
      {/* ── 컨트롤 바 ───────────────────────────────── */}
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        {/* 카테고리 */}
        <div className="flex flex-wrap items-center gap-2">
          <CategoryChip
            label={t("filter.all")}
            count={sites.length}
            active={category === "all"}
            onClick={() => setCategory("all")}
          />
          {CATEGORIES.map((c) => (
            <CategoryChip
              key={c.id}
              label={cat(c.id)}
              count={counts[c.id] ?? 0}
              active={category === c.id}
              onClick={() => setCategory(c.id)}
            />
          ))}
        </div>

        {/* 검색 + 밀도 */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64 lg:flex-none">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="type-body control-h w-full rounded-[var(--radius-chip)] border border-border bg-surface pl-4 pr-9 text-fg placeholder:text-fg-subtle focus:border-border-strong focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label={t("search.clear")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg"
              >
                ×
              </button>
            )}
          </div>

          <div className="control-h flex items-center rounded-[var(--radius-chip)] border border-border bg-surface p-1">
            {(
              [
                ["comfortable", t("density.comfortable")],
                ["compact", t("density.compact")],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setDensity(val)}
                className={`type-label h-full rounded-[var(--radius-chip)] px-3.5 transition-colors ${
                  density === val
                    ? "bg-accent text-accent-fg"
                    : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── 그리드 ─────────────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState hasSites={sites.length > 0} />
      ) : (
        <div className={`grid gap-x-6 gap-y-9 ${gridCols}`}>
          {filtered.map((s) => (
            <SiteCard key={s.slug} site={s} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`type-label control-h flex items-center gap-1.5 rounded-[var(--radius-chip)] border px-4 transition-colors ${
        active
          ? "border-accent bg-accent text-accent-fg"
          : "border-border bg-surface text-fg-muted hover:bg-surface-hover hover:text-fg"
      }`}
    >
      {label}
      <span className={active ? "opacity-60" : "text-fg-subtle"}>{count}</span>
    </button>
  );
}

function EmptyState({ hasSites }: { hasSites: boolean }) {
  const { t } = useLocale();
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-border px-6 py-16 text-center">
      <p className="type-body text-fg-muted">
        {hasSites ? t("empty.noMatch") : t("empty.noSites")}
      </p>
      {!hasSites && (
        <p className="type-badge mt-2 font-mono text-fg-subtle">
          npm run capture -- https://example.com --name 이름 --category publisher
        </p>
      )}
    </div>
  );
}
