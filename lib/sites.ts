import rawSites from "@/data/sites.json";

/* ------------------------------------------------------------------
 * 카테고리
 *
 * 여기 id 를 고치면 리스트 필터와 캡처 스크립트가 따라옵니다.
 * 화면에 보이는 이름은 언어별로 lib/i18n.ts 의 `cat.<id>` 에 있습니다.
 * 카테고리를 추가할 때는 아래 배열 + i18n.ts + scripts/capture.mjs
 * 의 CATEGORY_IDS 세 곳을 맞춰주세요.
 * ------------------------------------------------------------------ */
export const CATEGORIES = [
  { id: "publisher" },
  { id: "edu" },
  { id: "bx" },
  { id: "corp" },
  { id: "agency" },
  { id: "commerce" },
  { id: "recruit" },
  { id: "etc" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as CategoryId[];

/* ------------------------------------------------------------------
 * 데이터 타입
 * ------------------------------------------------------------------ */

/** data/sites.json 에 직접 쓰는 형태 (shots 는 보통 생략) */
export type RawSite = {
  slug: string;
  name: string;
  category: string;
  url?: string;
  tags?: string[];
  note?: string;
  /** YYYY-MM-DD */
  capturedAt?: string;
  /**
   * 파일 경로는 기본적으로 slug 규칙으로 자동 생성됩니다.
   * (public/shots/<slug>/desktop-thumb.jpg 등)
   * 풀페이지를 여러 장으로 쪼갰거나 파일명이 다를 때만 직접 적어주세요.
   */
  shots?: {
    desktopThumb?: string;
    mobileThumb?: string;
    desktopFull?: string[];
    mobileFull?: string[];
  };
};

export type Shots = {
  desktopThumb: string;
  mobileThumb: string;
  desktopFull: string[];
  mobileFull: string[];
};

export type Site = {
  slug: string;
  name: string;
  category: string;
  url: string | null;
  tags: string[];
  note: string | null;
  capturedAt: string | null;
  shots: Shots;
};

/* ------------------------------------------------------------------
 * 파일 경로 규칙
 * ------------------------------------------------------------------ */
export const shotDir = (slug: string) => `/shots/${slug}`;

export const SHOT_FILENAMES = {
  desktopThumb: "desktop-thumb.jpg",
  mobileThumb: "mobile-thumb.jpg",
  desktopFull: "desktop-full.jpg",
  mobileFull: "mobile-full.jpg",
} as const;

function resolveShots(raw: RawSite): Shots {
  const dir = shotDir(raw.slug);
  const s = raw.shots ?? {};
  return {
    desktopThumb: s.desktopThumb ?? `${dir}/${SHOT_FILENAMES.desktopThumb}`,
    mobileThumb: s.mobileThumb ?? `${dir}/${SHOT_FILENAMES.mobileThumb}`,
    desktopFull:
      s.desktopFull && s.desktopFull.length > 0
        ? s.desktopFull
        : [`${dir}/${SHOT_FILENAMES.desktopFull}`],
    mobileFull:
      s.mobileFull && s.mobileFull.length > 0
        ? s.mobileFull
        : [`${dir}/${SHOT_FILENAMES.mobileFull}`],
  };
}

function normalize(raw: RawSite): Site {
  return {
    slug: raw.slug,
    name: raw.name,
    category: raw.category,
    url: raw.url ?? null,
    tags: raw.tags ?? [],
    note: raw.note ?? null,
    capturedAt: raw.capturedAt ?? null,
    shots: resolveShots(raw),
  };
}

/* ------------------------------------------------------------------
 * 조회
 * ------------------------------------------------------------------ */

/** 최근 캡처순 → 이름순 */
export function getAllSites(): Site[] {
  return (rawSites as RawSite[])
    .map(normalize)
    .sort((a, b) => {
      const d = (b.capturedAt ?? "").localeCompare(a.capturedAt ?? "");
      if (d !== 0) return d;
      return a.name.localeCompare(b.name, "ko");
    });
}

export function getSite(slug: string): Site | undefined {
  return getAllSites().find((s) => s.slug === slug);
}

/** 카테고리별 개수 (필터 칩에 표시) */
export function countByCategory(sites: Site[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sites) out[s.category] = (out[s.category] ?? 0) + 1;
  return out;
}
