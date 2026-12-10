/**
 * Builds the tunnel's two atlases, redesign/assets/tunnel/atlas-2048.webp (computers) and atlas-1024.webp (phones):
 * every tunnel picture in one file, so the home page downloads one image instead of 45 and the tunnel appears as soon
 * as it arrives. Same pictures and order as the home page (the SKIP list in redesign/index.html).
 * macOS only (Swift + cwebp from Homebrew); the atlases are committed, so the Cloudflare build does not need them.
 * Run `npm run atlas` after adding, removing or replacing a tunnel picture.
 */
import { readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'redesign/assets/tunnel');
const SKIP = JSON.parse(readFileSync(join(ROOT, 'redesign/index.html'), 'utf8').match(/const SKIP=(\[[^\]]*\])/)[1]);
const files = Array.from({ length: 51 }, (_, i) => i + 1).filter((n) => !SKIP.includes(n)).map((n) => join(DIR, `a${String(n).padStart(2, '0')}.jpg`));

for (const [cell, name] of [[256, 'atlas-2048'], [128, 'atlas-1024']]) {
  const png = join(tmpdir(), `${name}.png`);
  console.log(execFileSync('swift', [join(ROOT, 'scripts/tunnel-atlas.swift'), String(cell), png, ...files]).toString().trim());
  execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', png, '-o', join(DIR, `${name}.webp`)]);
  rmSync(png);
}
console.log('atlases written to redesign/assets/tunnel/');
