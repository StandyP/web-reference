/**
 * Cloudflare Worker — 사이트 등록 API
 *
 * /api/add 로 들어온 POST 만 처리하고, 나머지는 전부 정적 파일(out/)로 넘깁니다.
 *
 * 하는 일:
 *   1. 비밀번호 확인 (ADD_PASSWORD 시크릿과 비교)
 *   2. 입력값 검증
 *   3. GitHub 에 repository_dispatch 를 쏴서 캡처 워크플로를 깨움
 *
 * 비밀번호와 GitHub 토큰은 Cloudflare 시크릿에만 있고 브라우저로 내려가지 않습니다.
 *   npx wrangler secret put ADD_PASSWORD
 *   npx wrangler secret put GH_TOKEN
 */

const REPO = "StandyP/web-reference";
const EVENT_TYPE = "add-site";

/** lib/sites.ts 의 CATEGORIES 와 맞춰주세요 */
const CATEGORIES = [
  "publisher",
  "edu",
  "bx",
  "corp",
  "agency",
  "commerce",
  "recruit",
  "etc",
];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

/**
 * 타이밍 공격을 막기 위해 해시를 비교합니다.
 * (길이가 다르면 즉시 들통나는 단순 === 비교 대신)
 */
async function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/** URL 정규화 — http/https 만 허용 */
function normalizeUrl(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let u;
  try {
    u = new URL(withScheme);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (!u.hostname.includes(".")) return null;
  return u.toString();
}

/** 공백·따옴표만 쳐내고 길이 제한 (셸로 넘어가는 값이라) */
function clean(v, max) {
  return String(v ?? "")
    .replace(/[\r\n"'`$\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

async function handleAdd(request, env) {
  if (request.method !== "POST") {
    return json({ error: "POST 만 받습니다." }, 405);
  }
  if (!env.ADD_PASSWORD || !env.GH_TOKEN) {
    return json(
      { error: "서버 설정이 끝나지 않았습니다. (시크릿 누락)" },
      500
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "요청 형식이 잘못됐습니다." }, 400);
  }

  if (!(await sameSecret(body.password, env.ADD_PASSWORD))) {
    return json({ error: "비밀번호가 맞지 않습니다." }, 401);
  }

  const url = normalizeUrl(body.url);
  if (!url) return json({ error: "URL 을 다시 확인해 주세요." }, 400);

  const category = String(body.category ?? "").trim();
  if (!CATEGORIES.includes(category)) {
    return json({ error: "카테고리를 선택해 주세요." }, 400);
  }

  const payload = {
    url,
    category,
    name: clean(body.name, 60),
    tags: clean(body.tags, 120),
  };

  const res = await fetch(`https://api.github.com/repos/${REPO}/dispatches`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.GH_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json",
      // GitHub API 는 User-Agent 를 요구합니다
      "user-agent": "web-reference-worker",
    },
    body: JSON.stringify({ event_type: EVENT_TYPE, client_payload: payload }),
  });

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 200);
    console.error("dispatch 실패", res.status, detail);

    // 401/403 은 거의 항상 토큰 문제다. 몇 달 뒤에 봐도 알아볼 수 있게 적어둔다.
    const hint =
      res.status === 401 || res.status === 403
        ? "GitHub 토큰이 만료됐거나 권한이 모자랍니다. 새로 발급한 뒤 `npx wrangler secret put GH_TOKEN` 으로 바꿔주세요."
        : res.status === 404
          ? "저장소를 찾지 못했습니다. 토큰에 이 저장소 권한이 있는지 확인해 주세요."
          : `캡처를 시작하지 못했습니다. (GitHub ${res.status})`;

    return json({ error: hint }, 502);
  }

  return json({ ok: true, url, category });
}

const worker = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/add") {
      try {
        return await handleAdd(request, env);
      } catch (err) {
        console.error(err);
        return json({ error: "처리 중 오류가 났습니다." }, 500);
      }
    }

    // 그 외는 전부 정적 파일
    return env.ASSETS.fetch(request);
  },
};

export default worker;
