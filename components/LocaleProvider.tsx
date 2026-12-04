"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_KEY,
  categoryLabel,
  isLocale,
  translate,
  type Locale,
  type StringKey,
} from "@/lib/i18n";

/* ------------------------------------------------------------------
 * localStorage 를 소스로 쓰는 작은 스토어.
 * useState + useEffect 대신 useSyncExternalStore 를 쓰면
 * 다른 탭에서 바꾼 언어도 따라오고, 하이드레이션도 React 가 처리해 준다.
 * ------------------------------------------------------------------ */

const EVENT = "refsite:locale";

function read(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_KEY);
    return isLocale(saved) ? saved : DEFAULT_LOCALE;
  } catch {
    // 프라이빗 모드 등에서 막히는 경우
    return DEFAULT_LOCALE;
  }
}

function write(next: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, next);
  } catch {
    /* 저장 실패해도 현재 세션에는 적용된다 */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange); // 같은 탭
  window.addEventListener("storage", onChange); // 다른 탭
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** 서버 렌더 때는 늘 기본 언어 */
const serverSnapshot = () => DEFAULT_LOCALE;

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** 문구 조회 */
  t: (key: StringKey) => string;
  /** 카테고리 id → 라벨 */
  cat: (id: string) => string;
};

const LocaleContext = createContext<Ctx | null>(null);

export default function LocaleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = useSyncExternalStore(subscribe, read, serverSnapshot);

  // <html lang> 동기화 — 스크린리더와 폰트 힌트에 영향
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => write(next), []);

  const value = useMemo<Ctx>(
    () => ({
      locale,
      setLocale,
      t: (key) => translate(key, locale),
      cat: (id) => categoryLabel(id, locale),
    }),
    [locale, setLocale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): Ctx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale 은 LocaleProvider 안에서만 쓸 수 있습니다.");
  return ctx;
}
