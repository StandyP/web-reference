#!/usr/bin/env node
/**
 * 배포 + 백업을 한 번에
 *
 *   npm run save
 *   npm run save -- "메시지"      커밋 메시지를 직접 적고 싶을 때
 *
 * 순서가 중요합니다:
 *   1. 내 변경사항 커밋
 *   2. GitHub 에서 받아오기   ← 등록 폼으로 들어온 사이트를 먼저 합친다
 *   3. 빌드 + 배포
 *   4. GitHub 에 올리기
 *
 * 2번을 건너뛰고 배포하면, 다른 사람이 폼으로 등록한 사이트가
 * 내 오래된 목록으로 덮여서 사라집니다.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data", "sites.json");

const say = (msg) => console.log(msg);
const step = (n, msg) => console.log(`\n[${n}/4] ${msg}`);

function run(cmd, args, { quiet = false, allowFail = false } = {}) {
  const r = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: quiet ? "pipe" : "inherit",
    encoding: "utf8",
  });
  if (r.status !== 0 && !allowFail) {
    if (quiet) {
      process.stderr.write(r.stdout ?? "");
      process.stderr.write(r.stderr ?? "");
    }
    say(`\n✗ 실패했습니다: ${cmd} ${args.join(" ")}`);
    process.exit(1);
  }
  return { ok: r.status === 0, out: (r.stdout ?? "").trim() };
}

const git = (...args) => run("git", args, { quiet: true, allowFail: true });

/** 커밋 메시지를 sites.json 변화에서 뽑아낸다 */
function autoMessage() {
  const changed = git("diff", "--cached", "--name-only").out.split("\n").filter(Boolean);
  if (changed.length === 0) return null;

  const parts = [];

  if (changed.includes("data/sites.json")) {
    const before = git("show", "HEAD:data/sites.json").out;
    try {
      const prev = JSON.parse(before);
      const now = JSON.parse(fs.readFileSync(DATA, "utf8"));
      const prevBySlug = new Map(prev.map((s) => [s.slug, s]));
      const nowBySlug = new Map(now.map((s) => [s.slug, s]));

      const added = now.filter((s) => !prevBySlug.has(s.slug)).map((s) => s.name);
      const removed = prev.filter((s) => !nowBySlug.has(s.slug)).map((s) => s.name);
      const edited = now
        .filter((s) => {
          const p = prevBySlug.get(s.slug);
          return p && JSON.stringify(p) !== JSON.stringify(s);
        })
        .map((s) => s.name);

      const list = (a) => (a.length > 3 ? `${a.slice(0, 3).join(", ")} 외 ${a.length - 3}곳` : a.join(", "));
      if (added.length) parts.push(`사이트 추가: ${list(added)}`);
      if (removed.length) parts.push(`사이트 삭제: ${list(removed)}`);
      if (edited.length) parts.push(`사이트 수정: ${list(edited)}`);
    } catch {
      parts.push("사이트 목록 수정");
    }
  }

  if (changed.includes("design/theme.md")) parts.push("테마 수정");
  if (changed.some((f) => f.startsWith("public/shots/"))) {
    if (!parts.some((p) => p.startsWith("사이트"))) parts.push("스크린샷 갱신");
  }

  if (parts.length === 0) {
    const dirs = [...new Set(changed.map((f) => f.split("/")[0]))];
    parts.push(`수정: ${dirs.slice(0, 4).join(", ")}`);
  }

  return parts.join(" · ");
}

/* ── 1. 커밋 ─────────────────────────────────────── */
step(1, "바뀐 내용 확인");

const inRepo = git("rev-parse", "--is-inside-work-tree").ok;
if (!inRepo) {
  say("  git 저장소가 아닙니다. 배포만 진행합니다.");
}

let committed = false;
if (inRepo) {
  git("add", "-A");
  const staged = git("diff", "--cached", "--name-only").out;

  if (!staged) {
    say("  바뀐 내용이 없습니다. 배포만 합니다.");
  } else {
    const files = staged.split("\n").filter(Boolean);
    say(`  파일 ${files.length}개`);
    for (const f of files.slice(0, 8)) say(`    ${f}`);
    if (files.length > 8) say(`    … 외 ${files.length - 8}개`);

    const message = process.argv.slice(2).join(" ").trim() || autoMessage();
    const commit = git("commit", "-m", message);
    if (!commit.ok) {
      say("\n✗ 커밋에 실패했습니다.");
      say(commit.out);
      process.exit(1);
    }
    say(`  커밋: ${message}`);
    committed = true;
  }
}

/* ── 2. 먼저 받아오기 ─────────────────────────────── */
step(2, "GitHub 에서 최신 내용 받기");

let canPush = false;
if (inRepo) {
  const fetched = git("fetch", "origin", "main");
  if (!fetched.ok) {
    say("  GitHub 에 연결하지 못했습니다. 배포만 진행합니다.");
  } else {
    const behind = git("rev-list", "--count", "HEAD..origin/main").out;
    if (behind && behind !== "0") {
      say(`  새 커밋 ${behind}개 — 등록 폼으로 들어온 사이트일 수 있습니다`);
      const rebase = git("rebase", "origin/main");
      if (!rebase.ok) {
        git("rebase", "--abort");
        say("\n✗ 자동으로 합치지 못했습니다 (같은 곳을 양쪽에서 고쳤을 때).");
        say("  이 메시지를 Claude 에게 보여주시면 정리해 드립니다.");
        process.exit(1);
      }
      say("  합쳤습니다");
    } else {
      say("  최신 상태입니다");
    }
    canPush = true;
  }
}

/* ── 3. 빌드 + 배포 ──────────────────────────────── */
step(3, "빌드하고 사이트에 올리기");
run("npm", ["run", "build"]);
run("npx", ["wrangler", "deploy"]);

/* ── 4. 백업 ─────────────────────────────────────── */
step(4, "GitHub 에 백업");

if (!inRepo || !canPush) {
  say("  건너뜁니다.");
} else {
  const ahead = git("rev-list", "--count", "origin/main..HEAD").out;
  if (!ahead || ahead === "0") {
    say("  올릴 내용이 없습니다.");
  } else {
    const pushed = git("push", "origin", "main");
    if (!pushed.ok) {
      say("\n✗ 올리지 못했습니다.");
      say(pushed.out);
      process.exit(1);
    }
    say(`  커밋 ${ahead}개 올렸습니다`);
  }
}

say("\n✓ 끝났습니다");
say("  https://web-reference.for-publisher.workers.dev");
if (committed) say("  https://github.com/StandyP/web-reference");
say("");
