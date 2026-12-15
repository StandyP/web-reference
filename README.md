# Web Reference — 메인페이지 레퍼런스 아카이브

출판사 / 에듀 / BX / 기업 / 에이전시 / 커머스 / 채용 메인페이지를 **데스크탑 + 모바일 한 쌍**으로 모아보는 개인용 레퍼런스 사이트.

- **리스트**: 카테고리 필터 + 검색, 카드 하나에 데스크탑 썸네일 + 모바일 썸네일
- **상세**: 데스크탑/모바일 풀페이지 캡처를 나란히 놓고 스크롤로 쭉 내려봄
- **언어**: 헤더에서 한국어 / English / Tiếng Việt 전환 (선택은 브라우저에 저장됨)

---

## 실행

```bash
npm run save       # 배포 + GitHub 백업 ← 평소엔 이것만
npm run dev        # http://localhost:3000  개발
npm run preview    # 빌드 결과를 그대로 미리보기
npm run deploy     # 배포만 (백업 안 함)
```

`data/sites.json` 이나 `design/theme.md` 를 직접 고친 뒤에는 `npm run save` 한 줄이면 됩니다.

```bash
npm run save
npm run save -- "메모 정리"     # 커밋 메시지를 직접 적고 싶을 때
```

메시지를 안 적으면 바뀐 내용에서 자동으로 만듭니다 — `사이트 추가: 박영사`, `테마 수정` 같은 식.

**순서가 중요합니다.** `save` 는 이 순서로 돕니다.

```
1. 내 변경사항 커밋
2. GitHub 에서 받아오기   ← 등록 폼으로 들어온 사이트를 먼저 합친다
3. 빌드 + 배포
4. GitHub 에 올리기
```

2번을 건너뛰고 배포하면, 그 사이 다른 사람이 폼으로 등록한 사이트가 내 오래된 목록으로 **덮여서 사라집니다.** `npm run deploy` 는 이 과정 없이 바로 올리므로, 혼자 쓰는 게 확실할 때만 쓰세요.

---

## 배포

완전 정적 사이트입니다. `npm run build` 하면 `out/` 에 HTML·CSS·JS·이미지가 통째로 떨어지고, 서버가 필요 없어서 아무 정적 호스팅에나 올라갑니다.

### 배포 (Cloudflare Workers)

```bash
npx wrangler login     # 처음 한 번, 브라우저에서 승인
npm run deploy         # 이후로는 이 한 줄
```

공개 주소: <https://web-reference.for-publisher.workers.dev>

사이트를 추가하거나 테마를 바꾼 뒤 `npm run deploy` 를 다시 돌리면 덮어쓰기 됩니다. 바뀐 파일만 올라가서 보통 몇 초 걸립니다.

- 설정은 `wrangler.toml`, 캐시 규칙은 `public/_headers` 에 있습니다.
- 스크린샷은 파일명이 고정이라 1시간 캐시로 잡아뒀습니다. 재캡처하면 금방 반영됩니다.
- Cloudflare Pages 는 Workers 로 통합돼서 `[assets]` 방식으로 올립니다. `wrangler pages deploy` 는 쓰지 않습니다.

주소는 `<워커이름>.<계정 서브도메인>.workers.dev` 형식입니다.

- 앞부분(워커 이름)은 `wrangler.toml` 의 `name` 을 고치고 다시 배포
- 뒷부분(계정 서브도메인)은 대시보드 **Workers & Pages → Your subdomain → Change**

둘 중 무엇을 바꾸든 **이전 주소는 즉시 끊기고**, 새 주소는 TLS 인증서가 발급될 때까지 1~2분간 접속이 안 됩니다. 이때 브라우저에는 "연결할 수 없음" 으로 보이는데 정상입니다.

### 등록 기능 설정

`/add` 페이지가 동작하려면 비밀값 4개가 필요합니다. 한 번만 넣으면 됩니다.

**Cloudflare 쪽** (터미널에서, 값은 입력 후 화면에 안 보입니다)

```bash
npx wrangler secret put ADD_PASSWORD   # 등록용 비밀번호. 길게 잡으세요
npx wrangler secret put GH_TOKEN       # 아래에서 만든 GitHub 토큰
```

`GH_TOKEN` 은 <https://github.com/settings/personal-access-tokens> → **Generate new token** (fine-grained) 에서 만듭니다. Actions 를 깨우는 용도입니다.

| 항목 | 값 |
| --- | --- |
| Repository access | **Only select repositories** → `web-reference` |
| Permissions → Contents | **Read and write** |
| Expiration | **No expiration** (아래 설명) |

저장소 하나에만 쓸 수 있는 토큰이라, 새어나가도 다른 저장소는 건드리지 못합니다.

**만료일을 두지 않는 이유**: GitHub 은 토큰 만료 전에 알려주지 않습니다. 만료되면 등록 폼이 조용히 실패하고, 몇 달 뒤에야 "안 되네?" 하고 발견하게 됩니다. 권한이 이 저장소 하나로 묶여 있으니 무기한으로 두고, 대신 혹시 새어나갔다 싶으면 그때 폐기하는 편이 낫습니다.

기한을 두고 싶다면 최대 **366일**까지 됩니다. 그 경우 만료되면 등록 시 *"GitHub 토큰이 만료됐거나…"* 메시지가 뜨니, 보이면 새로 발급해서 `npx wrangler secret put GH_TOKEN` 으로 바꿔주세요.

**GitHub 쪽** — 저장소 **Settings → Secrets and variables → Actions → New repository secret**

| 이름 | 값 |
| --- | --- |
| `CLOUD_API_TOKEN` | Cloudflare → My Profile → API Tokens → Create Token → **Edit Cloudflare Workers** 템플릿. TTL 은 비워두면 무기한 |
| `CLOUD_ACCOUNT_ID` | `ef7bf2e14252cac1502b6dc47ba1ad04` |

설정 후 `npm run deploy` 를 한 번 돌려야 Worker 가 반영됩니다.

> 비밀번호는 공개 주소에 붙은 자물쇠입니다. 짧으면 계속 찔러보는 시도에 뚫릴 수 있으니 **16자 이상**으로 잡으세요. 바꾸려면 `npx wrangler secret put ADD_PASSWORD` 를 다시 돌리면 됩니다.

### 백업 (GitHub)

<https://github.com/StandyP/web-reference>

```bash
git add -A && git commit -m "사이트 추가" && git push
```

스크린샷까지 통째로 올라갑니다. **다시 찍어도 그때의 디자인은 복구되지 않으니** 이쪽이 사실상 원본 보관소입니다.

JPEG 는 조금만 바뀌어도 통째로 새 파일이라 재캡처할 때마다 히스토리에 원본 크기만큼 쌓입니다. 리뉴얼 확인은 `--all` 보다 `--slug` 로 바뀐 곳만 찍는 쪽이 좋습니다.

### 다른 곳에 올리고 싶다면

`out/` 폴더를 통째로 올리면 됩니다 — Netlify, GitHub Pages, S3 등 어디든 됩니다. 폴더를 드래그앤드롭으로 받는 서비스도 많습니다.

---

## 사이트 추가하기

### 1. 사이트에서 등록 (다른 사람도 가능)

<https://web-reference.for-publisher.workers.dev/add> 에서 주소·카테고리·비밀번호를 넣으면 2~3분 뒤 목록에 나타납니다. GitHub 계정 없이 **주소와 비밀번호만** 있으면 됩니다.

동작 순서:

```
[등록 페이지]  URL + 카테고리 + 비밀번호
      ↓ POST /api/add
[Worker]       비밀번호 확인 (worker/index.js)
      ↓ repository_dispatch
[Actions]      캡처 → sites.json 갱신 → 커밋 → 배포
```

비밀번호와 GitHub 토큰은 Cloudflare 시크릿에만 있고 브라우저로 내려가지 않습니다. 설정은 아래 **등록 기능 설정** 참고.

### 2. 내 컴퓨터에서 등록

URL만 주면 캡처 → 이미지 저장 → `data/sites.json` 등록까지 한 번에 됩니다.

```bash
npm run capture -- https://www.changbi.com --name 창비 --category publisher
```

태그·메모까지 같이:

```bash
npm run capture -- https://www.munhak.com \
  --name 문학동네 --category publisher \
  --tags "타이포,신간 배치" \
  --note "GNB 호버 시 서브메뉴 처리 참고"
```

### 다시 캡처

```bash
npm run capture -- --slug changbi          # 한 곳만
npm run capture -- --slug changbi,munhak   # 여러 곳 (쉼표로 구분)
npm run capture -- --all                   # 전체 (리뉴얼 체크할 때)
```

### 캡처가 잘 안 될 때 쓰는 옵션

| 옵션 | 설명 |
| --- | --- |
| `--wait 4000` | 로드 후 추가 대기(ms). 인트로 애니메이션이 긴 사이트 |
| `--click ".popup-close"` | 닫을 팝업 선택자를 직접 지정 (쉼표 구분) |
| `--no-popup` | 자동 팝업 닫기 끄기 (팝업째로 찍고 싶을 때) |
| `--max-height 40000` | 풀페이지 세로 상한. 기본 24000px에서 잘림 |
| `--max-slides 20` | 풀페이지 슬라이더일 때 찍을 최대 화면 수 (기본 12) |
| `--no-slides` | 슬라이더 감지 끄기. 첫 화면만 찍힘 |
| `--timeout 150` | 페이지 열기 제한시간(초). 기본 90 |
| `--headed` | 브라우저를 띄워 눈으로 보면서 캡처 |
| `--chromium` | 시스템 Chrome 대신 번들 Chromium 강제 사용 |

### 등록했는데 이미지가 안 보일 때

**해외에서 막거나 아주 느린 국내 사이트**가 있습니다. 등록 폼은 GitHub 서버(해외)에서 캡처하기 때문에, 내 컴퓨터에서는 잘 열리는 사이트가 거기서는 실패할 수 있습니다.

캡처가 한 장도 안 되면 그 사이트는 **목록에 넣지 않습니다** — 이미지 없는 빈 칸이 생기는 것보다 낫기 때문입니다. GitHub Actions 탭에 빨간 ✗ 로 표시되고, 로그에 다시 시도할 명령이 적혀 있습니다.

그럴 때는 내 컴퓨터에서 직접 찍으면 됩니다.

```bash
npm run capture -- https://daumcorp.com/ --category bx --name "daum corp."
npm run save
```

### 봇 차단 사이트

오늘의집처럼 Akamai 등으로 헤드리스 브라우저를 막는 사이트가 있습니다. 시스템에 설치된 **실제 Chrome이 있으면 그걸 먼저 쓰도록** 해뒀고(없으면 번들 Chromium으로 폴백), 실행 시 `(시스템 Chrome 사용)`이라고 표시됩니다. 그래도 403이 나면 `--headed`로 시도해보세요.

### 팝업은 알아서 닫습니다

국내 사이트 메인은 첫 화면을 레이어 팝업이 가리는 경우가 많아서, 아래 문구의 버튼을 기본으로 눌러줍니다.

- `오늘 하루 열지 않기` / `오늘 그만 보기` / `다시 보지 않기`
- `닫기` / `✕` (첫 화면에 보이는 것만 — 푸터의 "닫기"는 건드리지 않음)
- 쿠키 배너의 `Accepter` / `Accept` / `모두 동의`

못 잡는 팝업은 `--click`으로 선택자를 넘기고, 팝업까지 포함해 찍고 싶으면 `--no-popup`을 씁니다.

> 처음 한 번만: `npx playwright install chromium`

### 풀페이지 슬라이더 사이트

문학동네처럼 세로 Swiper / fullPage.js로 한 화면씩 넘기는 사이트는 `scrollHeight`가 한 화면에 고정돼 있어 일반 풀페이지 캡처가 첫 화면만 찍습니다. 스크립트가 이를 감지해 **한 화면씩 넘기며 여러 장**(`desktop-full-01.jpg`, `-02.jpg` …)으로 저장하고, `data/sites.json`의 `shots.desktopFull` 배열에 경로를 적어둡니다. 상세 페이지는 이 배열을 세로로 이어붙여 보여줍니다.

화면 전환 애니메이션 때문에 슬라이드 경계가 조금 겹치거나 GNB가 중복돼 보일 수 있습니다. 거슬리면 `--wait`을 늘리거나, 필요 없는 장을 지우고 `sites.json`의 배열에서 빼면 됩니다.

---

## 직접 손보기

### 카테고리 수정

카테고리는 세 곳을 함께 고칩니다.

1. `lib/sites.ts`의 `CATEGORIES` — id 목록
2. `lib/i18n.ts`의 `cat.<id>` — 언어별 표시 이름
3. `scripts/capture.mjs`의 `CATEGORY_IDS` — `--category` 입력값 검증

```ts
// lib/sites.ts
export const CATEGORIES = [
  { id: "publisher" }, { id: "edu" },      { id: "bx" },      { id: "corp" },
  { id: "agency" },    { id: "commerce" }, { id: "recruit" }, { id: "etc" },
] as const;

// lib/i18n.ts
"cat.publisher": { ko: "출판사", en: "Publishing", vi: "Nhà xuất bản" },
```

`id`를 바꾸거나 지웠다면 `data/sites.json`의 기존 `category` 값도 같이 맞춰주세요.

### 다국어 문구

`lib/i18n.ts`의 `STRINGS`에 `키: { ko, en, vi }` 형태로 모여 있습니다. 문구를 추가할 때는 키를 하나 만들고 세 언어를 채우면 되고, 빠진 언어는 한국어로 대체됩니다.

```ts
"card.open": { ko: "사이트 열기", en: "Open site", vi: "Mở trang" },
```

컴포넌트에서는 `useLocale()`의 `t("card.open")`, 카테고리는 `cat(site.category)`를 씁니다.

**사이트 이름·태그·메모는 번역하지 않습니다** — `data/sites.json`에 적은 그대로 나옵니다. 등록한 사이트의 고유명사라 언어를 바꿔도 찾기 쉬운 편이 낫다고 봤습니다.

### 메타 수정

`data/sites.json`을 직접 편집합니다. 이미지 경로는 `slug` 규칙으로 자동 생성되므로 보통 쓸 일이 없습니다.

```json
{
  "slug": "changbi",
  "name": "창비",
  "category": "publisher",
  "url": "https://www.changbi.com",
  "tags": ["그리드", "도서 카드"],
  "note": "메모",
  "capturedAt": "2026-11-30"
}
```

풀페이지를 여러 장으로 쪼갰거나 직접 캡처한 파일을 쓰고 싶을 때만 `shots`로 덮어씁니다. (슬라이더 사이트는 스크립트가 자동으로 채웁니다 — 다시 캡처하면 덮어써집니다.)

```json
"shots": {
  "desktopFull": ["/shots/changbi/desktop-full-01.jpg", "/shots/changbi/desktop-full-02.jpg"]
}
```

### 푸터 연락처

`components/Chrome.tsx` 위쪽의 `EMAIL` 상수, 이름은 `lib/i18n.ts`의 `footer.name`에 있습니다.

### 룩앤필 교체 — `design/theme.md`

색·모서리·타이포를 **마크다운 표**로 관리합니다. CSS는 안 건드려도 됩니다.

```markdown
| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| bg | #ffffff | 페이지 바탕 |
| accent | #1b1c1f | 선택된 칩, 버튼 바탕 |
| radius-card | 16px | 카드 모서리 |
```

값만 고치고:

```bash
npm run theme     # design/theme.md → app/theme.css
```

`npm run dev` / `npm run build`는 실행할 때 자동으로 돌립니다. dev 서버가 떠 있으면 `npm run theme` 직후 화면에 바로 반영됩니다.

- 섹션 제목에 **다크**가 들어가면 다크모드 값, **라이트**면 라이트모드, 둘 다 아니면 공통.
- 다크 표에서 뺀 토큰은 라이트 값을 그대로 물려받습니다.
- 표에 없는 토큰을 새로 추가하면 `--이름`으로 그대로 생성됩니다.
- 필수 토큰이 빠지면 스크립트가 어떤 게 없는지 알려주고 멈춥니다.

`app/theme.css`는 자동 생성 파일이라 직접 고치지 마세요.

### 현재 테마: 야놀자 / NOL

<https://oh-my-design.kr/design-systems/yanolja> 기준입니다.

- 서체 **Pretendard** (jsDelivr CDN, `app/layout.tsx`의 `<link>`)
- 화이트 캔버스 + 잉크 `#1B1C1F`, 뉴트럴 필 `#F7F8FB`, 헤어라인 `#DADBDF`
- 모서리 16px(`md`) / 8px(`sm`) / pill, 라벨·버튼은 700 weight
- 야놀자 오렌지 `#F54B1E`는 워드마크에, 한 단계 진한 `brand-strong`(#D6380F)은 "사이트 등록" 버튼에 씁니다
  — 원문은 오렌지를 제품 CTA로 쓰지 말라고 하지만, 이건 야놀자 제품이 아니라 이 사이트의 선택입니다
- 아이콘은 [Lucide](https://lucide.dev) (`lucide-react`)

야놀자 문서에 없어서 보정한 값(다크 테마 전체, `fg-subtle`, 그림자 앰비언트 등)은 `design/theme.md`의 쓰임 칸에 `※`로 표시해뒀습니다.

---

## 구조

```
app/
  layout.tsx              폰트·메타 + LocaleProvider
  page.tsx                리스트 (서버) → SiteBrowser
  site/[slug]/page.tsx    상세 (서버) → SiteInfo · ShotViewer · SiteNav
app/add/page.tsx          사이트 등록 페이지
worker/index.js           /api/add — 비밀번호 확인 후 Actions 호출
.github/workflows/        add-site.yml — 캡처 → 커밋 → 배포
components/
  AddSiteForm.tsx         등록 폼
  Chrome.tsx              전역 헤더 · 푸터
  LocaleProvider.tsx      언어 상태 (localStorage, 탭 간 동기화)
  LanguageSelect.tsx      헤더 언어 드롭다운
  SiteBrowser.tsx         카테고리 필터 · 검색 · 그리드 밀도
  SiteCard.tsx            데스크탑 썸네일 + 모바일 겹침
  SiteDetail.tsx          상세 정보 패널 + 이전/다음
  ShotViewer.tsx          나란히 / 데스크탑 / 모바일 전환 + 풀페이지
  Shot.tsx                이미지 없을 때 플레이스홀더 처리
lib/sites.ts              카테고리 정의, 타입, 경로 규칙, 조회
lib/i18n.ts               언어 목록 + 번역 문구
data/sites.json           사이트 메타데이터
design/theme.md           디자인 토큰 (룩앤필 원본)
app/theme.css             ← theme.md 에서 자동 생성. 직접 수정 금지
public/shots/<slug>/      desktop|mobile-thumb|full.jpg
scripts/capture.mjs       Playwright 캡처
scripts/theme.mjs         theme.md → theme.css 변환
scripts/save.mjs          배포 + 백업 (npm run save)
```

### 파일 이름 규칙

```
public/shots/<slug>/
  desktop-thumb.jpg      1440×900     리스트 카드용 (첫 화면)
  desktop-full.jpg       1440×전체    상세 풀페이지
  desktop-full-01.jpg …  1440×900     풀페이지 슬라이더인 경우 (여러 장)
  mobile-thumb.jpg       390×844      리스트 카드용 (첫 화면)
  mobile-full.jpg        390×전체     상세 풀페이지
```
