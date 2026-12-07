# 테마 — 야놀자 / NOL 디자인 시스템 기반

출처: <https://oh-my-design.kr/design-systems/yanolja> (검증일 2026-07-13)

이 파일이 사이트의 룩앤필입니다. 표의 **값** 칸만 고치고 `npm run theme` 을 실행하면 전체 톤이 바뀝니다.
(`npm run dev` / `npm run build` 는 실행할 때 자동으로 반영합니다.)

- 표의 세 번째 칸(쓰임)은 설명용이라 아무렇게나 적어도 됩니다.
- **다크** 표에서 뺀 토큰은 라이트 값을 그대로 씁니다.
- 표에 없는 토큰을 새로 추가하면 `--이름` 으로 그대로 생성됩니다.
- 쓰임 칸의 `※` 표시는 **야놀자 문서에 없어서 보정한 값**입니다. 나머지는 문서 값 그대로입니다.

> **야놀자 오렌지 `#F54B1E` 규칙**
> 원문이 "그룹 아이덴티티·로고·브랜드 자산에만 쓰고 제품 CTA/primary 토큰으로 승격하지 말 것"이라고 못박고 있습니다.
> 그래서 오렌지는 헤더 워드마크에만 쓰고, 버튼·선택칩 같은 제품 UI는 NOL 제품 토큰인 잉크(`#1B1C1F`)를 씁니다.

---

## 색 — 라이트

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| bg | #ffffff | 페이지 바탕 (canvas) |
| surface | #ffffff | 카드·입력창 바탕 (canvas) |
| surface-2 | #f7f8fb | 태그칩, 썸네일 빈자리 (surface-muted) |
| surface-hover | #f2f3f7 | 호버 필 (surface-hover) |
| border | #dadbdf | 기본 선 (hairline) |
| border-strong | #1b1c1f | 강조된 선, 모바일 프레임 (outlined-action 보더) |
| fg | #1b1c1f | 본문 글자 (foreground) |
| fg-muted | #6e6f73 | 보조 글자 (muted) |
| fg-subtle | #9a9ba0 | 가장 흐린 글자 ※ muted와 hairline 사이 보간 |
| accent | #1b1c1f | 선택된 칩, 버튼 바탕 (제품 primary) |
| accent-fg | #ffffff | 그 위에 얹는 글자 |
| brand | #f54b1e | 야놀자 오렌지 — 워드마크 (Pantone 2028C) |
| brand-strong | #d6380f | 오렌지 버튼 바탕 ※ brand 는 흰 글자 대비 3.55:1 로 미달이라 한 단계 진하게 |
| brand-strong-fg | #ffffff | 그 위에 얹는 글자 ※ 대비 4.74:1 |

## 색 — 다크

야놀자 문서에는 다크 테마가 없습니다(흰 배경 단일). 아래는 잉크 계열에서 파생한 값이라 **전부 ※** 입니다.

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| bg | #121316 | 페이지 바탕 ※ |
| surface | #1b1c1f | 카드 바탕 ※ foreground를 서피스로 반전 |
| surface-2 | #24262a | 태그칩, 빈자리 ※ |
| surface-hover | #2c2e33 | 호버 필 ※ |
| border | #32343a | 기본 선 ※ |
| border-strong | #e8e9ec | 강조된 선 ※ |
| fg | #f7f8fb | 본문 글자 ※ surface-muted를 글자색으로 반전 |
| fg-muted | #9a9ba0 | 보조 글자 ※ |
| fg-subtle | #6e6f73 | 가장 흐린 글자 ※ |
| accent | #f7f8fb | 선택된 칩, 버튼 바탕 ※ |
| accent-fg | #1b1c1f | 그 위에 얹는 글자 ※ |
| brand | #ff7a52 | 어두운 바탕용 오렌지 ※ |
| brand-strong | #ff7a52 | 오렌지 버튼 바탕 ※ 어두운 바탕에서는 밝게 |
| brand-strong-fg | #1b1c1f | 그 위에 얹는 글자 ※ 대비 6.62:1 |

## 그림자 — 라이트

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| shadow-utility | 0 0 8px rgb(0 0 0 / 0.1) | 버튼 (elevation utility) |
| shot-shadow | 0 0 8px rgb(0 0 0 / 0.1), 0 12px 32px -12px rgb(0 0 0 / 0.18) | 스크린샷 프레임 ※ 큰 면적용으로 앰비언트 한 겹 추가 |

## 그림자 — 다크

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| shadow-utility | 0 0 8px rgb(0 0 0 / 0.4) | ※ |
| shot-shadow | 0 0 8px rgb(0 0 0 / 0.4), 0 16px 40px -14px rgb(0 0 0 / 0.7) | ※ |

## 모양

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| radius-card | 16px | 카드 모서리 (radius md) |
| radius-sm | 8px | 작은 컨트롤 (radius sm) |
| radius-chip | 9999px | 칩·pill (radius full) |
| control-h | 40px | 칩·검색창 높이 ※ badge 26 / utility 48 사이 |

## 타이포

Pretendard 는 CDN(jsDelivr)에서 불러옵니다 — `app/layout.tsx` 의 `<link>`.

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| font-stack | "Pretendard Variable", Pretendard, -apple-system, system-ui, sans-serif | 기본 서체 |
| font-stack-mono | ui-monospace, SFMono-Regular, Menlo, monospace | 도메인 ※ 시스템에 mono 토큰 없음 |
| text-display | 32px | 상세 페이지 사이트명 (display) |
| leading-display | 38px | |
| text-action | 16px | 큰 버튼 글자 (action) |
| leading-action | 19px | |
| text-label | 14px | 칩·카드 제목 (label) |
| leading-label | 17px | |
| text-body | 16px | 본문 (body) |
| leading-body | 19px | |
| text-badge | 12px | 태그·도메인·캡션 (badge) |
| leading-badge | 14px | |
