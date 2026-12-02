// 배포용 dist/ 폴더를 만듭니다. 앱 실행에 필요한 파일만 복사합니다 (docs, samples, scripts 제외).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const include = ['index.html', '_headers', 'css', 'js', 'vendor', 'assets'];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
let count = 0, bytes = 0;
const copy = (src, dst) => {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const name of fs.readdirSync(src)) if (!name.startsWith('.')) copy(path.join(src, name), path.join(dst, name));
  } else { fs.copyFileSync(src, dst); count++; bytes += st.size; }
};
for (const item of include) copy(path.join(root, item), path.join(dist, item));

let commit = 'local';
try { commit = execSync('git rev-parse --short HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify({ version: pkg.version, commit, builtAt: new Date().toISOString() }, null, 2));
console.log(`✔ dist/ 빌드 완료 — 파일 ${count + 1}개, ${(bytes / 1048576).toFixed(1)}MB (v${pkg.version}, ${commit})`);
