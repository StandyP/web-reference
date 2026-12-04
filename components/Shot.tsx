"use client";

import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** 이미지가 없을 때 자리에 보여줄 안내 문구 */
  emptyLabel?: string;
  priority?: boolean;
};

/**
 * 스크린샷 <img> 래퍼.
 * 파일이 아직 없으면(404) 깨진 아이콘 대신 플레이스홀더를 보여준다.
 * 풀페이지 캡처는 세로가 수천 px 이라 next/image 최적화를 타지 않고 원본을 그대로 쓴다.
 */
export default function Shot({
  src,
  alt,
  className = "",
  emptyLabel = "스크린샷 없음",
  priority = false,
}: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex min-h-[160px] w-full items-center justify-center bg-surface-2 ${className}`}
      >
        <span className="whitespace-pre-line px-4 text-center text-[11px] leading-relaxed text-fg-subtle">
          {emptyLabel}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`block w-full ${className}`}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
