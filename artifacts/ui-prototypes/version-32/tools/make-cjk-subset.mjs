// Regenerates the Chinese font of the site: assets/fonts/noto-sans-sc-subset.woff2 and its sidecar assets/fonts/noto-sans-sc-subset.chars.txt.
// Run it again whenever Chinese copy, names or any CJK character in a shipped text file changes:
//   node artifacts/ui-prototypes/version-32/tools/make-cjk-subset.mjs [--dry]
// Nobody lists characters by hand: the script reads every shipped text file of the source folder (pages, stylesheets, scripts, svg), takes every character in the
// CJK ranges below (the same ranges the @font-face in site.css declares as its unicode-range) and cuts exactly those glyphs out of Noto Sans SC. Needs uv (fonttools runs through it).
// The woff2 is a variable-weight face (400..500: body and headings), one file.
// The sidecar chars.txt (UTF-8, the exact set of covered characters, sorted, not shipped) is what the builder checks shipped text against.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const FONT = 'Noto Sans SC';
const WEIGHTS = '400..500';
const OUT = path.join(root, 'assets/fonts/noto-sans-sc-subset.woff2');
const SIDECAR = path.join(root, 'assets/fonts/noto-sans-sc-subset.chars.txt');
// Han (CJK Radicals, Unified Ideographs and Extension A, Compatibility), CJK symbols and punctuation, vertical forms, full-width forms.
// Keep in step with unicode-range of the "Noto Sans SC" @font-face in site.css.
const CJK = /[⺀-⿟　-〿㐀-䶿一-鿿豈-﫿︰-﹏＀-￯]/u;

// Shipped text: top-level pages, stylesheets and scripts, and svg under assets/. Not shipped: tools/, shots/, frames/, vendor/, dev scripts (.mjs, .sh), notes (.md).
function shipped(dir, top) {
  const files = [];
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!top || e.name === 'assets') files.push(...shipped(p, false)); continue; }
    const ext = path.extname(e.name);
    if (top ? ['.html', '.css', '.js'].includes(ext) : ext === '.svg') files.push(p);
  }
  return files;
}

const files = shipped(root, true);
// The View page is filled by another repository (SolvingLab/GlobalViewAll); the characters it draws, country names included, are listed by hand.
const text = [...files, path.join(root, 'tools/view-chars.txt')].map(f => fs.readFileSync(f, 'utf8')).join('\n');
const chars = [...new Set([...text].filter(c => CJK.test(c)))].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
console.log(`${files.length} files scanned, ${chars.length} distinct CJK characters`);
if (process.argv.includes('--dry')) process.exit(0);

// The font's own variable source from the Google Fonts repository, kept in the system cache folder; subset here with fonttools.
// (The css2 text= service returns the whole family once the list passes a few hundred characters, so it cannot serve articles.)
const cache = path.join(os.homedir(), '.cache/piai-site/NotoSansSC[wght].ttf');
if (!fs.existsSync(cache)) {
  fs.mkdirSync(path.dirname(cache), {recursive: true});
  execFileSync('curl', ['-fsSL', '--retry', '2', '--max-time', '100', '-o', cache + '.part', 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf']);
  fs.renameSync(cache + '.part', cache);
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'cjk-subset-'));
let bytes;
try {
  const list = path.join(work, 'chars.txt'), cut = path.join(work, 'cut.ttf'), out = path.join(work, 'out.woff2');
  fs.writeFileSync(list, chars.join(''), 'utf8');
  const uv = (...args) => execFileSync('uv', ['run', '-q', '--no-project', '--with', 'fonttools==4.60.1', '--with', 'brotli', ...args], {stdio: 'inherit'});
  uv('fonttools', 'subset', cache, `--text-file=${list}`, `--output-file=${cut}`, '--layout-features=*', '--no-hinting');
  uv('fonttools', 'varLib.instancer', cut, `wght=${WEIGHTS.replace('..', ':')}`, '-q', '-o', path.join(work, 'range.ttf'));
  uv('fonttools', 'ttLib.woff2', 'compress', '-o', out, path.join(work, 'range.ttf'));
  bytes = fs.readFileSync(out);
} finally { fs.rmSync(work, {recursive: true, force: true}); }
if (bytes.length < 1000 || bytes.toString('latin1', 0, 4) !== 'wOF2') throw new Error('The result is not a woff2 file');
fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, bytes);
fs.writeFileSync(SIDECAR, chars.join(''), 'utf8');
console.log(JSON.stringify({characters: chars.length, font: path.relative(root, OUT), bytes: bytes.length, sidecar: path.relative(root, SIDECAR)}));
