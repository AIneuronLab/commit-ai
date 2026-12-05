/**
 * Builds the site Cloudflare publishes (dist/) from redesign/, the static site (v2):
 *  1. regenerates the legal, service and 404 pages (scripts/build-pages.mjs);
 *  2. copies redesign/ into dist/, leaving out its notes (README.md, PROMPT.md);
 *  3. writes the GitHub contribution count from src/data/github.json (refreshed by `prebuild`) into the content file;
 *  4. when VITE_WEB3FORMS_KEY is set (Cloudflare build variable), writes it into assets/config.js.
 * The React app of v1 (src/) is no longer built; `npm run build:v1` still builds it.
 */
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'redesign'), OUT = join(ROOT, 'dist');
const SKIP = new Set(['README.md', 'PROMPT.md', '.DS_Store']);

execFileSync(process.execPath, [join(ROOT, 'scripts/build-pages.mjs')], { stdio: 'inherit' });

rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true, filter: (p) => !SKIP.has(basename(p)) });

const gh = join(ROOT, 'src/data/github.json');
if (existsSync(gh)) {
  const n = JSON.parse(readFileSync(gh, 'utf8')).contributions;
  if (Number.isFinite(n)) {
    const f = join(OUT, 'assets/content.js');
    writeFileSync(f, readFileSync(f, 'utf8').replace(/contributions: \d+/, `contributions: ${n}`));
    console.log(`github: ${n} contributions`);
  }
}

const key = process.env.VITE_WEB3FORMS_KEY;
if (key) {
  writeFileSync(join(OUT, 'assets/config.js'), `window.WEB3FORMS_KEY = ${JSON.stringify(key)};\n`);
  console.log('web3forms: key from the build variable');
}
console.log('site: dist/ ready');
