// Regenerate version-29/cjk-fonts.css whenever Chinese copy or names change.
// Same method as version-22/cjk-fonts.css: Google Fonts css2 `text=` subset of the Noto Sans SC
// variable face, with the woff2 inlined so the site has no runtime font request.
import fs from 'node:fs';
import path from 'node:path';

const dir = import.meta.dirname;
const sources = fs.readdirSync(dir).filter(f => /\.(tsx?|mjs)$/.test(f) && f !== 'make-cjk-subset.mjs').map(f => path.join(dir, f));
const people = JSON.parse(fs.readFileSync(path.join(dir, '../discovery-data.json'), 'utf8'));
delete people.assets;

const text = [...sources.map(f => fs.readFileSync(f, 'utf8')), JSON.stringify(people)].join('');
const cjk = /[　-〿㐀-䶿一-鿿＀-￯—…“”‘’·]/u;
const chars = [...new Set([...text].filter(c => cjk.test(c)))].sort();

const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const url = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@100..900&display=swap&text=' + encodeURIComponent(chars.join(''));
const css = await (await fetch(url, {headers: {'User-Agent': ua}})).text();
const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(m => m[0]);
if (!faces.length) throw new Error('No @font-face returned:\n' + css.slice(0, 400));

const out = [];
for (const face of faces) {
  const src = /url\((https:[^)]+)\)\s*format\('woff2'\)/.exec(face);
  if (!src) throw new Error('Expected a woff2 source:\n' + face);
  const bytes = Buffer.from(await (await fetch(src[1], {headers: {'User-Agent': ua}})).arrayBuffer());
  out.push(face.replace(src[0], `url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')`));
}
const header = `/* Noto Sans SC variable subset for version 29; regenerate with make-cjk-subset.mjs when Chinese copy or names change.\n * Coverage: version-29 sources and discovery-data.json non-image fields (${chars.length} characters). */\n`;
fs.writeFileSync(path.join(dir, 'cjk-fonts.css'), header + out.join('\n') + '\n');
console.log(JSON.stringify({characters: chars.length, faces: out.length, bytes: fs.statSync(path.join(dir, 'cjk-fonts.css')).size}));
