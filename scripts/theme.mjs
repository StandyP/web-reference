#!/usr/bin/env node
/**
 * design/theme.md  →  app/theme.css
 *
 *   npm run theme
 *
 * 마크다운 표의 `| 토큰 | 값 | 쓰임 |` 행을 읽어 CSS 변수로 바꿉니다.
 * 섹션 제목에 "다크/dark" 가 들어가면 다크모드, "라이트/light" 면 라이트모드,
 * 둘 다 아니면 공통(양쪽 모두 적용)으로 봅니다.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "design", "theme.md");
const OUT = path.join(ROOT, "app", "theme.css");

/** 하나라도 비면 화면이 깨지는 토큰들 */
const REQUIRED = [
  "bg",
  "surface",
  "surface-2",
  "surface-hover",
  "border",
  "border-strong",
  "fg",
  "fg-muted",
  "fg-subtle",
  "accent",
  "accent-fg",
  "brand",
  "brand-strong",
  "brand-strong-fg",
  "radius-card",
  "radius-sm",
  "radius-chip",
  "control-h",
  "shot-shadow",
  "shadow-utility",
  "font-stack",
  "font-stack-mono",
  "text-display",
  "leading-display",
  "text-action",
  "leading-action",
  "text-label",
  "leading-label",
  "text-body",
  "leading-body",
  "text-badge",
  "leading-badge",
];

const clean = (s) => s.replace(/`/g, "").trim();

function parse(md) {
  const buckets = { common: {}, light: {}, dark: {} };
  let bucket = null;

  for (const line of md.split("\n")) {
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const [, hashes, title] = heading;
      if (hashes.length === 1) bucket = null; // 문서 제목
      else if (/다크|dark/i.test(title)) bucket = "dark";
      else if (/라이트|light/i.test(title)) bucket = "light";
      else bucket = "common";
      continue;
    }

    if (!bucket) continue;
    const row = line.match(/^\s*\|(.+)\|\s*$/);
    if (!row) continue;

    const cells = row[1].split("|").map(clean);
    const name = cells[0].replace(/^--/, "");
    const value = cells[1] ?? "";

    if (!name || !value) continue;
    if (/^:?-{2,}:?$/.test(cells[0])) continue; // 구분선
    if (/^(토큰|token|이름|name)$/i.test(name)) continue; // 머리글
    if (value.includes(";") || value.includes("}")) {
      console.warn(`  ! "${name}" 값에 ; 또는 } 가 있어 건너뜁니다: ${value}`);
      continue;
    }

    buckets[bucket][name] = value;
  }

  return buckets;
}

const block = (vars, indent = "  ") =>
  Object.entries(vars)
    .map(([k, v]) => `${indent}--${k}: ${v};`)
    .join("\n");

const md = await fs.readFile(SRC, "utf8").catch(() => {
  console.error(`\n✗ ${path.relative(ROOT, SRC)} 를 찾을 수 없습니다.\n`);
  process.exit(1);
});

const { common, light, dark } = parse(md);

const lightVars = { ...common, ...light };
// 다크에서 생략한 토큰은 라이트 값을 그대로 물려받는다
const darkVars = Object.fromEntries(
  Object.entries(dark).filter(([k, v]) => lightVars[k] !== v)
);

const missing = REQUIRED.filter((k) => !(k in lightVars));
if (missing.length > 0) {
  console.error(
    `\n✗ design/theme.md 에 다음 토큰이 없습니다: ${missing.join(", ")}\n`
  );
  process.exit(1);
}

const css = `/* ------------------------------------------------------------------
 * 이 파일은 design/theme.md 에서 자동 생성됩니다. 직접 고치지 마세요.
 * 수정: design/theme.md 를 고친 뒤  npm run theme
 * ------------------------------------------------------------------ */

:root {
${block(lightVars)}
}

@media (prefers-color-scheme: dark) {
  :root {
${block(darkVars, "    ")}
  }
}
`;

await fs.writeFile(OUT, css, "utf8");

console.log(
  `✓ design/theme.md → app/theme.css  (라이트 ${Object.keys(lightVars).length}개, 다크 재정의 ${Object.keys(darkVars).length}개)`
);
