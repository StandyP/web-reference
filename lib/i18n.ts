/* ------------------------------------------------------------------
 * 다국어
 *
 * 문구를 추가할 때는 STRINGS 에 키를 하나 만들고 ko/en/vi 를 채우면 됩니다.
 * 빠진 언어가 있으면 한국어로 대체됩니다.
 *
 * 주의: 사이트 이름·태그·메모(data/sites.json)는 번역하지 않습니다.
 *       등록한 사이트의 고유명사라 그대로 두는 편이 찾기 쉽습니다.
 * ------------------------------------------------------------------ */

export const LOCALES = [
  { id: "ko", label: "한국어", short: "KO" },
  { id: "en", label: "English", short: "EN" },
  { id: "vi", label: "Tiếng Việt", short: "VI" },
] as const;

export type Locale = (typeof LOCALES)[number]["id"];

export const DEFAULT_LOCALE: Locale = "ko";

export const LOCALE_IDS = LOCALES.map((l) => l.id) as Locale[];

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALE_IDS as string[]).includes(v);
}

/** localStorage 키 */
export const LOCALE_KEY = "refsite.locale";

type Entry = { ko: string; en?: string; vi?: string };

const STRINGS = {
  /* 헤더 · 푸터 */
  "site.title": { ko: "Web Reference", en: "Web Reference", vi: "Web Reference" },
  "site.tagline": {
    ko: "출판사 UXUI 아카이브",
    en: "Publishing UX/UI archive",
    vi: "Kho UX/UI ngành xuất bản",
  },
  "site.description": {
    ko: "출판사·에듀·BX·기업 메인페이지를 데스크탑/모바일로 한 번에 보는 개인 레퍼런스 아카이브",
    en: "A personal reference archive of homepages, desktop and mobile side by side",
    vi: "Kho tham khảo cá nhân các trang chủ, xem song song desktop và mobile",
  },
  "lang.label": { ko: "언어", en: "Language", vi: "Ngôn ngữ" },
  "footer.by": { ko: "제작", en: "Made by", vi: "Thực hiện" },
  "footer.name": { ko: "박서영", en: "Seoyeong Park", vi: "Seoyeong Park" },
  "footer.phone": { ko: "전화", en: "Phone", vi: "Điện thoại" },
  "footer.email": { ko: "이메일", en: "Email", vi: "Email" },

  /* 리스트 */
  "filter.all": { ko: "전체", en: "All", vi: "Tất cả" },
  "search.placeholder": {
    ko: "이름 · 태그 · 도메인 검색",
    en: "Search name, tag, domain",
    vi: "Tìm tên, thẻ, tên miền",
  },
  "search.clear": { ko: "검색어 지우기", en: "Clear search", vi: "Xoá tìm kiếm" },
  "density.comfortable": { ko: "크게", en: "Large", vi: "Lớn" },
  "density.compact": { ko: "촘촘히", en: "Compact", vi: "Gọn" },
  "empty.noMatch": {
    ko: "조건에 맞는 사이트가 없습니다.",
    en: "No sites match these filters.",
    vi: "Không có trang nào khớp bộ lọc.",
  },
  "empty.noSites": {
    ko: "아직 등록된 사이트가 없습니다.",
    en: "No sites registered yet.",
    vi: "Chưa có trang nào được thêm.",
  },

  /* 카드 */
  "card.open": { ko: "사이트 열기", en: "Open site", vi: "Mở trang" },
  "card.openTitle": {
    ko: "새 창에서 열기",
    en: "Open in a new tab",
    vi: "Mở trong tab mới",
  },
  "card.detail": { ko: "상세 보기", en: "View details", vi: "Xem chi tiết" },
  "shot.desktopAlt": { ko: "데스크탑 메인", en: "desktop home", vi: "trang chủ desktop" },
  "shot.mobileAlt": { ko: "모바일 메인", en: "mobile home", vi: "trang chủ mobile" },
  "shot.missingDesktop": {
    ko: "데스크탑 캡처 없음",
    en: "No desktop capture",
    vi: "Chưa có ảnh desktop",
  },
  "shot.missingMobile": {
    ko: "모바일 없음",
    en: "No mobile",
    vi: "Chưa có mobile",
  },

  /* 상세 */
  "detail.back": { ko: "목록", en: "Back to list", vi: "Danh sách" },
  "detail.captured": { ko: "캡처", en: "captured", vi: "đã chụp" },
  "detail.prev": { ko: "이전", en: "Previous", vi: "Trước" },
  "detail.next": { ko: "다음", en: "Next", vi: "Tiếp" },
  "view.both": { ko: "나란히", en: "Side by side", vi: "Song song" },
  "view.desktop": { ko: "데스크탑", en: "Desktop", vi: "Desktop" },
  "view.mobile": { ko: "모바일", en: "Mobile", vi: "Mobile" },
  "view.fullPage": { ko: "전체 페이지", en: "full page", vi: "toàn trang" },
  "view.openOriginal": { ko: "원본 열기", en: "Open original", vi: "Mở ảnh gốc" },
  "view.missingFull": {
    ko: "풀페이지 캡처가 없습니다.",
    en: "No full-page capture.",
    vi: "Chưa có ảnh toàn trang.",
  },

  /* 카테고리 */
  "cat.publisher": { ko: "출판사", en: "Publishing", vi: "Nhà xuất bản" },
  "cat.edu": { ko: "에듀", en: "Education", vi: "Giáo dục" },
  "cat.bx": { ko: "BX", en: "BX", vi: "BX" },
  "cat.corp": { ko: "기업", en: "Corporate", vi: "Doanh nghiệp" },
  "cat.agency": { ko: "에이전시", en: "Agency", vi: "Agency" },
  "cat.commerce": { ko: "커머스", en: "Commerce", vi: "Thương mại" },
  "cat.recruit": { ko: "채용", en: "Recruiting", vi: "Tuyển dụng" },
  "cat.etc": { ko: "기타", en: "Other", vi: "Khác" },
} satisfies Record<string, Entry>;

export type StringKey = keyof typeof STRINGS;

/** 해당 언어의 문구. 번역이 없으면 한국어로 대체. */
export function translate(key: StringKey, locale: Locale): string {
  const entry: Entry = STRINGS[key];
  return entry[locale] ?? entry.ko;
}

/** 카테고리 id → 현재 언어 라벨 */
export function categoryLabel(id: string, locale: Locale): string {
  const key = `cat.${id}` as StringKey;
  return key in STRINGS ? translate(key, locale) : id;
}
