#!/usr/bin/env node
/**
 * 메인페이지 캡처 스크립트
 *
 *  신규 등록
 *    npm run capture -- https://www.changbi.com --name 창비 --category publisher
 *    npm run capture -- https://www.changbi.com --name 창비 --category publisher \
 *      --tags "그리드,타이포" --note "서브 네비 처리 참고"
 *
 *  다시 캡처
 *    npm run capture -- --slug changbi      # 한 곳만
 *    npm run capture -- --all               # sites.json 전체
 *
 *  자주 쓰는 옵션
 *    --wait 3000              로드 후 추가 대기(ms). 애니메이션 많은 사이트에 유용
 *    --click ".popup-close"   캡처 전에 닫을 팝업/쿠키 배너 선택자 (쉼표로 여러 개)
 *    --max-height 24000       풀페이지 세로 상한(px)
 *    --max-slides 12          풀페이지 슬라이더일 때 찍을 최대 화면 수
 *    --timeout 120            페이지 열기 제한시간(초). 느린 사이트에 올려보세요
 *    --no-slides              슬라이더 감지 끄기 (첫 화면만 찍힘)
 *    --headed                 브라우저 띄워서 눈으로 확인하며 캡처
 *
 * 결과물: public/shots/<slug>/
 *           desktop-thumb.jpg / mobile-thumb.jpg      리스트 카드용
 *           desktop-full.jpg  / mobile-full.jpg       일반 페이지
 *           desktop-full-01.jpg ...                   풀페이지 슬라이더
 *         data/sites.json 항목 자동 추가/갱신
 */

import { chromium, devices } from "playwright";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "data", "sites.json");
const SHOTS_DIR = path.join(ROOT, "public", "shots");

const CATEGORY_IDS = [
  "publisher",
  "edu",
  "bx",
  "corp",
  "agency",
  "commerce",
  "recruit",
  "etc",
];

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const UA_DESKTOP =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const UA_MOBILE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1";

/* ── 인자 파싱 ──────────────────────────────────────── */
function parseArgs(argv) {
  const opts = { positional: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const nextArg = argv[i + 1];
      if (nextArg === undefined || nextArg.startsWith("--")) {
        opts.flags[key] = true;
      } else {
        opts.flags[key] = nextArg;
        i++;
      }
    } else {
      opts.positional.push(a);
    }
  }
  return opts;
}

const { positional, flags } = parseArgs(process.argv.slice(2));

const WAIT_EXTRA = Number(flags.wait ?? 1500);
const MAX_HEIGHT = Number(flags["max-height"] ?? 24000);
const MAX_SLIDES = Number(flags["max-slides"] ?? 12);
const GOTO_TIMEOUT = Number(flags.timeout ?? 90) * 1000;
const HEADED = Boolean(flags.headed);
const CLICK_SELECTORS = String(flags.click ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/* ── 유틸 ──────────────────────────────────────────── */
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .replace(/\.(com|co\.kr|kr|net|org|io|dev)$/, "")
    .replace(/[^a-z0-9가-힣]+/g, "-")
    .replace(/^-+|-+$/g, "");

const today = () => new Date().toISOString().slice(0, 10);

async function readSites() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

async function writeSites(sites) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(sites, null, 2) + "\n", "utf8");
}

function die(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

/* ── 캡처할 대상 결정 ──────────────────────────────── */
async function resolveTargets() {
  const sites = await readSites();

  if (flags.all) {
    if (sites.length === 0) die("data/sites.json 이 비어 있습니다.");
    return { sites, targets: [...sites] };
  }

  const url = positional[0];

  // URL 없이 --slug 만 넘긴 경우 → 기존 항목 재캡처 (쉼표로 여러 개)
  if (!url && typeof flags.slug === "string") {
    const wanted = flags.slug
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const targets = [];
    const missing = [];
    for (const w of wanted) {
      const found = sites.find((s) => s.slug === w);
      if (found) targets.push(found);
      else missing.push(w);
    }
    if (missing.length > 0) {
      die(`data/sites.json 에 없는 slug: ${missing.join(", ")}`);
    }
    return { sites, targets };
  }

  if (!url) {
    die(
      [
        "사용법:",
        "  npm run capture -- <url> --name <이름> --category <" +
          CATEGORY_IDS.join("|") +
          ">",
        "  npm run capture -- --slug <slug>   (기존 사이트 재캡처)",
        "  npm run capture -- --all           (전체 재캡처)",
      ].join("\n")
    );
  }

  const normalizedUrl = /^https?:\/\//.test(url) ? url : `https://${url}`;
  const slug = String(flags.slug ?? slugify(normalizedUrl));
  const category = String(flags.category ?? "etc");

  if (!CATEGORY_IDS.includes(category)) {
    die(
      `--category 는 ${CATEGORY_IDS.join(", ")} 중 하나여야 합니다. (받은 값: ${category})`
    );
  }

  const existing = sites.find((s) => s.slug === slug);
  const entry = {
    slug,
    name: String(flags.name ?? existing?.name ?? slug),
    category,
    url: normalizedUrl,
    tags: flags.tags
      ? String(flags.tags)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : (existing?.tags ?? []),
    note: flags.note ? String(flags.note) : (existing?.note ?? ""),
    capturedAt: today(),
  };

  if (existing) Object.assign(existing, entry);
  else sites.push(entry);

  return { sites, targets: [existing ?? entry] };
}

/* ── 풀페이지 슬라이더 감지 ────────────────────────
 * 문학동네처럼 세로 Swiper / fullPage.js 를 쓰는 사이트는
 * html/body 높이가 한 화면에 고정돼 있어서 fullPage 캡처를 해도
 * 첫 화면만 찍힌다. 그런 페이지는 슬라이드를 한 장씩 넘기며 찍는다.
 * ------------------------------------------------- */
async function isSliderPage(page) {
  return page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const vh = window.innerHeight;
    const docH = () => document.documentElement.scrollHeight;

    // 이미 스크롤되는 긴 페이지면 볼 것도 없다
    if (docH() > vh + 50) return false;

    // 로드 직후엔 짧았다가 스크롤하면서 섹션이 붙는 페이지가 많다.
    // 실제로 스크롤을 시도해 보고 판정한다.
    const y0 = window.scrollY;
    window.scrollTo(0, vh * 2);
    await sleep(500);
    const moved = window.scrollY > y0 + 10;
    const grew = docH() > vh + 50;
    window.scrollTo(0, 0);
    await sleep(300);

    // 창 스크롤이 먹히거나 높이가 늘었으면 평범한 페이지
    if (moved || grew) return false;

    // 창은 그대로인데 내부에 더 긴 콘텐츠를 품은 컨테이너가 있으면 슬라이더
    for (const el of document.querySelectorAll("body *")) {
      if (el.scrollHeight > el.clientHeight + 100 && el.clientHeight > vh * 0.5) {
        return true;
      }
    }
    return false;
  });
}

/* ── 페이지 열기 ───────────────────────────────────
 * 국내 사이트는 해외(GitHub Actions)에서 접속하면 느리거나 아예 막히는
 * 경우가 있다. 넉넉히 기다리고, 실패하면 조건을 낮춰 두 번 더 해본다.
 * ------------------------------------------------- */
async function openPage(page, url) {
  const attempts = [
    { waitUntil: "load", timeout: GOTO_TIMEOUT },
    { waitUntil: "domcontentloaded", timeout: GOTO_TIMEOUT },
    { waitUntil: "commit", timeout: GOTO_TIMEOUT },
  ];

  let lastErr;
  for (let i = 0; i < attempts.length; i++) {
    try {
      await page.goto(url, attempts[i]);
      if (i > 0) {
        console.log(`    · ${i + 1}번째 시도에 열렸습니다 (${attempts[i].waitUntil})`);
        // commit 단계는 HTML 만 받은 상태라 렌더링을 기다려 준다
        await page.waitForTimeout(3000);
      }
      try {
        await page.waitForLoadState("networkidle", { timeout: 12000 });
      } catch {
        /* 트래커가 계속 돌면 networkidle 이 안 와도 그냥 진행 */
      }
      return;
    } catch (err) {
      lastErr = err;
      if (i < attempts.length - 1) {
        console.log(`    · 접속 실패, 다시 시도합니다 (${attempts[i].waitUntil})`);
        await page.waitForTimeout(2000);
      }
    }
  }
  throw lastErr;
}

/* ── 팝업 / 쿠키 배너 닫기 ──────────────────────────
 * 국내 사이트 메인은 첫 화면을 레이어 팝업이 가리는 경우가 많다.
 * 문구 패턴이 거의 정해져 있어서 기본으로 눌러준다. (--no-popup 으로 끔)
 * 사이트별 선택자는 --click 으로 추가.
 * ------------------------------------------------- */
async function dismissPopups(page) {
  // 사용자가 지정한 선택자 먼저
  for (const sel of CLICK_SELECTORS) {
    try {
      await page.locator(sel).first().click({ timeout: 2500 });
      await page.waitForTimeout(400);
    } catch {
      /* 없으면 조용히 넘어감 */
    }
  }

  if (flags["no-popup"]) return 0;

  // 1) "오늘 하루 열지 않기" 류 → 2) 남은 "닫기" → 3) 쿠키 동의
  const ROUNDS = [
    "today", // 오늘 하루 보지 않기
    "close", // 닫기 / ✕
    "cookie", // Accepter / 동의
  ];

  let clicked = 0;
  for (const round of ROUNDS) {
    const n = await page.evaluate((kind) => {
      const PATTERNS = {
        today: [
          /오늘\s*하루\s*(열지|보지|그만)/,
          /오늘\s*그만\s*보기/,
          /(다시|하루\s*동안)\s*보지\s*않/,
          /일주일\s*동안\s*보지\s*않/,
        ],
        close: [/^(닫기|close|✕|×|X)$/i],
        cookie: [
          /^(accepter|accept all|accept|allow all|모두\s*동의|동의합니다|수락)$/i,
        ],
      }[kind];

      const hit = (s) => s && PATTERNS.some((re) => re.test(s.trim()));
      let count = 0;

      for (const el of document.querySelectorAll(
        "button, a, input[type=button], [role=button], span, div, img"
      )) {
        const text = (el.textContent || "").replace(/\s+/g, " ").trim();
        const label =
          el.getAttribute("aria-label") ||
          el.getAttribute("alt") ||
          el.getAttribute("title") ||
          "";

        // 자식에 또 다른 버튼이 있으면 그쪽이 진짜 타겟
        if (el.querySelector("button, a, [role=button]")) continue;
        if (!(hit(text) || hit(label))) continue;

        const r = el.getBoundingClientRect();
        if (r.width < 6 || r.height < 6) continue;
        // 첫 화면에 보이는 것만 (푸터의 "닫기" 같은 건 건드리지 않음)
        if (r.bottom < 0 || r.top > window.innerHeight) continue;

        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        if (parseFloat(cs.opacity || "1") < 0.1) continue;

        try {
          el.click();
          count++;
        } catch {
          /* 클릭 실패는 무시 */
        }
        if (count >= 4) break;
      }
      return count;
    }, round);

    clicked += n;
    if (n > 0) await page.waitForTimeout(600);
  }

  return clicked;
}

/* ── lazy-load 끌어올리기: 끝까지 스크롤 후 맨 위 복귀 ── */
async function loadLazyContent(page, limitPx) {
  await page.evaluate(async (limit) => {
    await new Promise((resolve) => {
      let total = 0;
      let ticks = 0;
      const step = 700;
      const maxTicks = Math.ceil(limit / step) + 20; // 무한스크롤 방어
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        total += step;
        ticks++;
        const done =
          total >= document.documentElement.scrollHeight + window.innerHeight ||
          total >= limit ||
          ticks >= maxTicks;
        if (done) {
          clearInterval(timer);
          resolve();
        }
      }, 110);
    });
    window.scrollTo(0, 0);
  }, limitPx);

  await page.waitForTimeout(WAIT_EXTRA);
}

async function shootThumb(page, outDir, prefix) {
  await page.screenshot({
    path: path.join(outDir, `${prefix}-thumb.jpg`),
    type: "jpeg",
    quality: 82,
    animations: "disabled",
  });
}

/**
 * 슬라이더형 페이지: 한 화면씩 넘기며 여러 장으로 저장한다.
 * (상세 뷰어가 desktopFull / mobileFull 배열을 세로로 이어붙여 보여줌)
 * 넘겨도 화면이 그대로면 마지막 슬라이드로 보고 멈춘다.
 */
async function shootSlides(page, outDir, prefix) {
  const { width, height } = page.viewportSize();
  const files = [];
  let lastHash = "";

  for (let i = 1; i <= MAX_SLIDES; i++) {
    const buf = await page.screenshot({
      type: "jpeg",
      quality: 88,
      animations: "disabled",
    });
    const hash = createHash("sha1").update(buf).digest("hex");
    if (hash === lastHash) break;
    lastHash = hash;

    const name = `${prefix}-full-${String(i).padStart(2, "0")}.jpg`;
    await fs.writeFile(path.join(outDir, name), buf);
    files.push(name);

    // 다음 화면으로: 휠 → 안 먹으면 PageDown
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.wheel(0, height);
    await page.waitForTimeout(1100);
    const moved = await page.screenshot({ type: "jpeg", quality: 40 });
    if (createHash("sha1").update(moved).digest("hex") === hash) {
      await page.keyboard.press("PageDown");
      await page.waitForTimeout(1100);
    }
  }

  return files;
}

/** 이전 캡처 잔여물 정리 (단일 full ↔ 슬라이드 여러 장 전환 대비) */
async function clearPreviousFull(outDir, prefix) {
  const entries = await fs.readdir(outDir).catch(() => []);
  await Promise.all(
    entries
      .filter((f) => f.startsWith(`${prefix}-full`))
      .map((f) => fs.rm(path.join(outDir, f), { force: true }))
  );
}

async function shootFull(page, outDir, prefix, cap = MAX_HEIGHT) {
  const fullPath = path.join(outDir, `${prefix}-full.jpg`);

  const height = await page.evaluate(
    () => document.documentElement.scrollHeight
  );
  const width = page.viewportSize().width;

  const full = {
    path: fullPath,
    type: "jpeg",
    quality: 88,
    fullPage: true,
    animations: "disabled",
  };

  if (height > cap) {
    console.log(`    · 페이지 높이 ${height}px → ${cap}px 에서 자릅니다`);
    full.clip = { x: 0, y: 0, width, height: cap };
  }

  try {
    await page.screenshot(full);
  } catch {
    delete full.clip;
    await page.screenshot(full);
  }

  return { height };
}

async function captureSite(browser, site) {
  if (!site.url) {
    console.log(`  ↷ ${site.slug}: url 이 없어 건너뜀`);
    return false;
  }

  const outDir = path.join(SHOTS_DIR, site.slug);
  await fs.mkdir(outDir, { recursive: true });

  console.log(`\n▸ ${site.name}  (${site.url})`);

  // 슬라이더형 페이지에서만 채워지는 다중 이미지 경로
  const shots = {};
  const failures = [];

  for (const [prefix, config] of [
    ["desktop", { viewport: DESKTOP, deviceScaleFactor: 1 }],
    [
      "mobile",
      {
        ...devices["iPhone 14"],
        viewport: MOBILE,
        deviceScaleFactor: 1,
      },
    ],
  ]) {
    const context = await browser.newContext({
      ...config,
      // 기본 UA 의 HeadlessChrome 때문에 403 으로 막는 사이트가 있다
      userAgent: prefix === "mobile" ? UA_MOBILE : UA_DESKTOP,
      locale: "ko-KR",
      timezoneId: "Asia/Seoul",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();

    try {
      await openPage(page, site.url);

      const popups = await dismissPopups(page);
      await page.waitForTimeout(WAIT_EXTRA);

      await shootThumb(page, outDir, prefix);
      await clearPreviousFull(outDir, prefix);

      const slider = !flags["no-slides"] && (await isSliderPage(page));
      const note = popups > 0 ? `  · 팝업 ${popups}개 닫음` : "";

      if (slider) {
        const files = await shootSlides(page, outDir, prefix);
        shots[`${prefix}Full`] = files.map((f) => `/shots/${site.slug}/${f}`);
        console.log(
          `  ✓ ${prefix.padEnd(7)} ${config.viewport.width}px · 풀페이지 슬라이더 → ${files.length}장${note}`
        );
      } else {
        await loadLazyContent(page, MAX_HEIGHT);
        const { height } = await shootFull(page, outDir, prefix);
        console.log(
          `  ✓ ${prefix.padEnd(7)} ${config.viewport.width}px · 높이 ${Math.min(height, MAX_HEIGHT)}px${note}`
        );
      }
    } catch (err) {
      const reason = err.message.split("\n")[0];
      failures.push(`${prefix}: ${reason}`);
      console.error(`  ✗ ${prefix.padEnd(7)} 실패 — ${reason}`);
    } finally {
      await context.close();
    }
  }

  // 한 장도 못 찍었으면 등록을 취소한다.
  // 그냥 두면 목록에 이미지 없는 빈 칸이 생긴다.
  if (failures.length === 2) {
    console.error(`  ✗ ${site.name}: 캡처하지 못했습니다.`);
    await fs.rm(outDir, { recursive: true, force: true }).catch(() => {});
    return false;
  }
  if (failures.length > 0) {
    console.warn(`  ! 일부만 캡처됐습니다 (${failures.join(" / ")})`);
  }

  // 파일명이 기본 규칙과 다른 경우에만 sites.json 에 경로를 남긴다
  if (Object.keys(shots).length > 0) site.shots = shots;
  else delete site.shots;

  site.capturedAt = today();
  return true;
}

/* ── 브라우저 ──────────────────────────────────────
 * 번들 Chromium 은 Akamai 같은 봇 차단에 403 으로 막히는 경우가 있다.
 * 시스템에 설치된 실제 Chrome 이 있으면 그걸 먼저 쓴다. (--chromium 으로 끔)
 * ------------------------------------------------- */
async function launchBrowser() {
  if (!flags.chromium) {
    try {
      const b = await chromium.launch({ channel: "chrome", headless: !HEADED });
      console.log("  (시스템 Chrome 사용)");
      return b;
    } catch {
      /* Chrome 이 없으면 번들 Chromium 으로 */
    }
  }
  return chromium.launch({ headless: !HEADED });
}

/* ── 실행 ──────────────────────────────────────────── */
const { sites, targets } = await resolveTargets();

console.log(`\n${targets.length}개 사이트 캡처 시작`);

const browser = await launchBrowser();
const failed = [];
try {
  for (const site of targets) {
    const ok = await captureSite(browser, site);
    if (!ok) failed.push(site);
  }
} finally {
  await browser.close();
}

// 한 장도 못 찍은 사이트는 목록에서 뺀다 (빈 칸으로 남지 않도록)
const failedSlugs = new Set(failed.map((s) => s.slug));
const kept = sites.filter((s) => !failedSlugs.has(s.slug));
await writeSites(kept);

if (failed.length > 0) {
  console.error(`\n✗ ${failed.length}곳을 캡처하지 못해 목록에 넣지 않았습니다:`);
  for (const s of failed) console.error(`    ${s.name} — ${s.url}`);
  console.error(
    `\n  해외에서 막는 국내 사이트일 수 있습니다. 내 컴퓨터에서 다시 해보세요:`
  );
  for (const s of failed) {
    console.error(
      `    npm run capture -- ${s.url} --category ${s.category}` +
        (s.name && s.name !== s.slug ? ` --name "${s.name}"` : "")
    );
  }
  console.error("");
  process.exit(1);
}

console.log(`\n✓ 완료 — data/sites.json 갱신, public/shots/ 저장`);
console.log(`  npm run dev 로 확인하세요.\n`);
