// 배포 전 점검: JS 문법, index.html / CSS 참조 파일 존재 여부, Cloudflare Pages 파일 크기 제한(25MB).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = (...p) => path.join(root, ...p);
const errors = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

// 1) JS 문법 검사
const jsFiles = [...walk(R('js')), ...walk(R('vendor')), ...walk(R('scripts'))].filter((f) => /\.m?js$/.test(f));
for (const f of jsFiles) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { errors.push(`문법 오류: ${path.relative(root, f)}\n${String(e.stderr).trim()}`); }
}

// 2) index.html 이 불러오는 파일
const html = fs.readFileSync(R('index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map((m) => m[1]).filter((u) => !/^(data:|https?:|mailto:|javascript:)/.test(u));
for (const u of refs) if (!fs.existsSync(R(decodeURI(u)))) errors.push(`index.html 참조 누락: ${u}`);

// 3) CSS url() 참조
for (const f of walk(R('css')).filter((f) => f.endsWith('.css'))) {
  const css = fs.readFileSync(f, 'utf8');
  for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    const u = m[1];
    if (/^(data:|https?:|#)/.test(u)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(f), decodeURI(u)))) errors.push(`CSS 참조 누락: ${path.relative(root, f)} → ${u}`);
  }
}

// 4) 배포 파일 크기 (Cloudflare Pages: 파일당 25MB)
for (const f of [...walk(R('js')), ...walk(R('css')), ...walk(R('assets')), ...walk(R('vendor'))]) {
  const mb = fs.statSync(f).size / 1048576;
  if (mb > 25) errors.push(`파일이 25MB를 넘습니다: ${path.relative(root, f)} (${mb.toFixed(1)}MB)`);
}

if (errors.length) { console.error(`✖ 점검 실패 (${errors.length})\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`✔ 점검 통과 — JS ${jsFiles.length}개 문법 OK, index.html 참조 ${refs.length}개 OK`);
