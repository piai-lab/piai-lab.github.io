// Regenerate version-29/fonts/noto-sans-sc-v29.woff2 whenever Chinese copy or names change.
// Google Fonts css2 `text=` subset of the Noto Sans SC variable face, stored as a standalone WOFF2
// so CSS stays lightweight and English visits do not download CJK font bytes.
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
if (faces.length !== 1) throw new Error(`Expected 1 @font-face subset, got ${faces.length}:\n` + css.slice(0, 400));
const src = /url\((https:[^)]+)\)\s*format\('woff2'\)/.exec(faces[0]);
if (!src) throw new Error('Expected a woff2 source:\n' + faces[0]);
const bytes = Buffer.from(await (await fetch(src[1], {headers: {'User-Agent': ua}})).arrayBuffer());
const outPath = path.join(dir, 'fonts/noto-sans-sc-v29.woff2');
fs.mkdirSync(path.dirname(outPath), {recursive: true});
fs.writeFileSync(outPath, bytes);
console.log(JSON.stringify({characters: chars.length, output: 'fonts/noto-sans-sc-v29.woff2', bytes: bytes.length}));
