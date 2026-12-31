// v32 site builder: turns the static multi-page prototype in version-32/ into the deployable tree (docs/ for --production).
// Successor of build-29.mjs. Plain Node + the repo's esbuild; no other dependency.
//
// Usage:
//   node artifacts/ui-prototypes/build-32.mjs                        preview build into .build-preview/site-32 (scratch, wiped on every run)
//   node artifacts/ui-prototypes/build-32.mjs --out <dir>            same, into <dir>; <dir> must be inside .build-test/ or .build-preview/
//   node artifacts/ui-prototypes/build-32.mjs --production           writes docs/ (assets/ is owned by the builder; hand-placed files stay)
//   --src <dir>                                                      read another source folder (default: version-32/); read-only
//
// SOURCE CONTRACT (what the source folder must look like; every violation is reported with file and snippet, nothing is written):
//   * five pages <name>.html in the source root with STATIC <link>/<script> tags and relative URLs; no document.write loaders;
//   * news articles: article.html is the one template; each record of articles.js becomes /news/<id>/ with its own title, description, cover and structured data;
//   * page links are written index.html / work.html / news.html / blog.html / team.html (query and hash suffixes allowed);
//   * every reference to a shipped file under assets/ or vendor/ - in HTML attributes, CSS url() and JS strings - is ONE FULL
//     STRING LITERAL beginning with "assets/" or "vendor/" (no prefix concatenation, no bare 'home.js' style names);
//   * links to the on-site personal pages are root-absolute "/people/<slug>/" (those pages come from scripts/build-founder-profile.mjs);
//   * LANGUAGE: every page <head> carries the first-frame script FIRST_FRAME below, byte for byte, before any stylesheet; <html lang="en">;
//     the builder owns canonical, hreflang and Open Graph tags; the CJK font is one subset file under assets/fonts/ with a
//     "<name>.chars.txt" sidecar (the exact characters it covers, never shipped) and a unicode-range, and is never preloaded;
//     tools/ in the source folder is for the source's own generators and is never shipped.
//
// What it does: discovers files from the pages (never by directory), rewrites URLs to root-absolute, content-hashes everything bottom-up
// (a file's hash changes when anything it references changes), minifies CSS/JS with esbuild's transform API, adds canonical / Open Graph /
// Twitter / hreflang tags, writes pages as <dir>/index.html, then verifies the written tree by script (staged tree first, then the
// published one): asset manifest, link-and-asset crawl (every internal URL resolves; external links are listed and must be on an
// allow-list), CJK font coverage, no leaks of internal hosts or paths.
import {transform} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import vm from 'node:vm';
import {buildPersonalPages} from '../../scripts/build-founder-profile.mjs';

const dir = import.meta.dirname;
const repository = path.resolve(dir, '../..');
const SITE_ORIGIN = 'https://piailab.cn';
// The source is written for older engines (var, catch (e), no ??); minification must not raise that floor.
const TARGET = 'es2018';
const SITE_NAME = 'πAI Lab';
// The language contract's first-frame script: sets <html lang> before the first paint when the URL asks for Chinese.
// It is kept byte for byte (never minified) and must be the first script in <head>, before any stylesheet.
const FIRST_FRAME = `<script>(function(){if(new URLSearchParams(location.search).get('lang')==='zh')document.documentElement.lang='zh-CN'})()</script>`;
const CJK_FONT_RE = /^assets\/fonts\/noto-sans-sc-subset[\w-]*\.woff2$/;
const CJK_SIDECAR = 'assets/fonts/noto-sans-sc-subset.chars.txt';
// Characters the CJK subset must cover when they appear in shipped text: ideographs, kana, hangul, CJK and full-width punctuation.
const CJK_RE = /[\u2e80-\u2fdf\u3000-\u303f\u3040-\u30ff\u31c0-\u31ef\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]|[\ud840-\ud87f][\udc00-\udfff]/g;
// Hosts the site may link to (a plain <a href> or a string in content.js). A new host is a decision: check it, then add it here.
const ALLOWED_EXTERNAL_HOSTS = [
  'piailab.cn', '*.piailab.cn', 'github.com', 'x.com', 'www.xiaohongshu.com', // the lab's own sites and accounts
  'beian.miit.gov.cn', // the filing record in the footer
  'arxiv.org', // the lab's own papers
  'www.stdaily.com', // Science and Technology Daily: the conference report linked from News
];
// URLs that are identifiers, not links.
const IDENTIFIER_URL = /^https?:\/\/(?:www\.w3\.org\/(?:1999|2000)\/|schema\.org(?:\/|$))/;
const OG_IMAGE_SOURCE = 'assets/hero/poster-desktop.jpg'; // the hero poster
// Explicit allow-list of entry pages. Only these and what they reach are shipped.
const PAGES = [
  {file: 'index.html', url: '/', out: 'index.html'},
  {file: 'work.html', url: '/work/', out: 'work/index.html'},
  {file: 'news.html', url: '/news/', out: 'news/index.html'},
  {file: 'blog.html', url: '/blog/', out: 'blog/index.html'},
  {file: 'team.html', url: '/team/', out: 'team/index.html'},
];
// Pages of piailab.cn that another service answers (the gateway and vercel.json route them): linked and listed, never built here.
// docs/ must not hold a file at these paths, or Vercel would serve it instead.
const ROUTED_PAGES = ['/view/'];
const PAGE_URL = Object.fromEntries(PAGES.map(p => [p.file.replace(/\.html$/, ''), p.url]));
const SHIPPED_EXT = new Set(['.css', '.js', '.woff2', '.jpg', '.jpeg', '.png', '.webp', '.svg', '.mp4', '.gif', '.avif']);
const TEXT_EXT = new Set(['.html', '.css', '.js', '.svg', '.txt']);
const SCRATCH_ROOTS = ['.build-test', '.build-preview'];
const DEFAULT_PREVIEW = path.join(repository, '.build-preview/site-32');
const HASH_RE = /-[0-9a-f]{16}\.[A-Za-z0-9]+$/;
// Anything under these names is a development tool or capture and must never reach the output.
const DEV_PATH = /(^|\/)(shots|frames|compare-thumbs|preview|node_modules|tools)\/|\.(sh|mjs|md|log|map)$|\.chars\.txt$|(^|\/)(README|HANDOFF|AGENTS)|(^|\/)_[^/]*\.html$/i;
// Output must not leak anything about the internal network or the machine that built it.
const FORBIDDEN = [
  [/\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/, '10.x network address'],
  [/\b(?:172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b/, 'private network address'],
  [/\b127\.0\.0\.1\b|\blocalhost\b/, 'loopback host'],
  [/\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+|[A-Za-z]:\\Users\\|\/private\/tmp\b/, 'absolute home path'],
  [/\.ssh\b|\bid_(?:rsa|dsa|ecdsa|ed25519)|BEGIN [A-Z ]*PRIVATE KEY|\.pem\b|\.ppk\b/, 'ssh key or key file name'],
  [/\b[a-z0-9-]+\.(?:internal|lan|local|intranet|corp|home\.arpa)\b/i, 'internal host name'],
  [/omnimind-web(?:-deploy)?|ymy-piailab|nginx-proxy|safeline|regcred|harbor/i, 'internal deployment name'],
  [/\b(?:shoot|frames)\.sh\b|\bpshot\.mjs\b|\bframes\.mjs\b|README-dev/, 'development tool name'],
];

// ------------------------------------------------------------------------------------------------ small helpers
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const hash16 = bytes => sha(bytes).slice(0, 16);
// A resource the page would fetch from another origin at run time (build-29 refused these; the site must be self-contained).
const REMOTE_RE = /^(?:https?:)?\/\//i;
const REMOTE_LINK_REL = /\b(?:stylesheet|preload|modulepreload|prefetch|icon|apple-touch-icon|manifest)\b/i;
const isRemote = value => REMOTE_RE.test(String(value).trim()) && !String(value).trim().startsWith(SITE_ORIGIN + '/');
const posix = p => p.split(path.sep).join('/');
const extOf = p => path.extname(p).toLowerCase();
const lineOf = (text, needle) => {
  const i = needle ? text.indexOf(needle) : -1;
  return i < 0 ? '?' : text.slice(0, i).split('\n').length;
};
// Best-effort source line of a position in normalised (esbuild-printed) text: search the original for the text just before it.
const lineAt = (srcText, norm, idx) => {
  for (const [before, after] of [[40, 8], [24, 8], [12, 8], [0, 14]]) {
    const start = Math.max(0, idx - before);
    const needle = norm.slice(start, idx + after);
    let i = needle.length > 5 ? srcText.indexOf(needle) : -1;
    if (i < 0 && needle.length > 5) i = srcText.indexOf(needle.replace(/"/g, "'")); // esbuild prints double quotes
    if (i >= 0) return srcText.slice(0, i + (idx - start)).split('\n').length;
  }
  return '?';
};
const snip = (text, i, before = 30, after = 60) => text.slice(Math.max(0, i - before), i + after).replace(/\s+/g, ' ').trim();
const applyEdits = (text, edits) => {
  let out = text;
  for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
};
const stripAbsoluteUrls = text => text.replace(/https?:\/\/[^\s"'<>)\\]+/g, '');
const fmtKB = n => (n / 1024).toFixed(1).padStart(8) + ' KB';
const walk = (root, rel = '') => fs.readdirSync(path.join(root, rel), {withFileTypes: true})
  .sort((a, b) => (a.name < b.name ? -1 : 1))
  .flatMap(entry => {
    const r = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.name === '.DS_Store' || entry.name === '.git') return [];
    return entry.isDirectory() ? walk(root, r) : [r];
  });
const realResolve = p => { // resolve symlinks of the nearest existing ancestor, then re-append the missing tail
  let cur = path.resolve(p);
  const tail = [];
  while (!fs.existsSync(cur)) { tail.unshift(path.basename(cur)); cur = path.dirname(cur); }
  return path.join(fs.realpathSync(cur), ...tail);
};
const isInside = (p, root) => { const r = path.relative(root, p); return r !== '' && !r.startsWith('..') && !path.isAbsolute(r); };
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < buf.length;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return {height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7)};
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

// ------------------------------------------------------------------------------------------------ CLI
function parseArgs(argv) {
  const o = {production: false, out: null, src: null};
  const usage = () => { throw new Error('Usage: build-32.mjs [--production | [--out <dir>] [--src <dir>]]  (--production cannot be combined with --out or --src)'); };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--production') o.production = true;
    else if (a === '--out') { o.out = argv[++i]; if (!o.out) usage(); }
    else if (a === '--src') { o.src = argv[++i]; if (!o.src) usage(); }
    else usage();
  }
  if (o.production && (o.out || o.src)) usage(); // docs/ is only ever built from the real source folder
  return o;
}

function resolveOutput(args) {
  const repo = realResolve(repository);
  if (args.production) return {outDir: path.join(repo, 'docs'), production: true};
  const out = realResolve(path.resolve(args.out || DEFAULT_PREVIEW));
  const roots = SCRATCH_ROOTS.map(name => path.join(repo, name));
  if (!roots.some(root => isInside(out, root))) {
    throw new Error(`Refusing to write to ${out}: the output must be docs/ (use --production) or a folder inside ${SCRATCH_ROOTS.map(n => n + '/').join(' or ')} of the repository`);
  }
  return {outDir: out, production: false};
}

// ------------------------------------------------------------------------------------------------ the builder
async function buildSite(srcDir) {
  const problems = [];
  const warnings = [];
  const problem = (where, message) => { problems.push(`${where}: ${message}`); };

  if (!fs.existsSync(srcDir)) throw new Error(`Source folder not found: ${srcDir}`);
  const srcFiles = walk(srcDir);
  const srcSet = new Set(srcFiles);
  const srcLower = new Map(srcFiles.map(f => [f.toLowerCase(), f]));
  const read = rel => fs.readFileSync(path.join(srcDir, rel));
  const readText = rel => fs.readFileSync(path.join(srcDir, rel), 'utf8');

  const peopleDir = path.join(repository, 'client/public/people');
  const peopleSlugs = new Set(fs.readdirSync(peopleDir).filter(s => fs.statSync(path.join(peopleDir, s)).isDirectory()));

  const records = new Map(); // source path -> {state, out, url, bytes, deps, kind}
  const pageRecords = [];

  // ---- reference resolution
  function checkRef(rel, where) {
    if (!srcSet.has(rel)) {
      const wrongCase = srcLower.get(rel.toLowerCase());
      problem(where, wrongCase ? `"${rel}" differs in letter case from the real file "${wrongCase}" (breaks on Linux)` : `"${rel}" does not resolve to a file in the source folder`);
      return false;
    }
    if (!SHIPPED_EXT.has(extOf(rel)) || DEV_PATH.test(rel)) {
      problem(where, `"${rel}" is not a shippable file type or looks like a development file`);
      return false;
    }
    return true;
  }
  async function urlFor(rel, ctx, kind) {
    if (!checkRef(rel, ctx.where)) return '/assets/MISSING';
    const record = await emit(rel);
    ctx.deps.push({rel, kind});
    return record.url;
  }

  // ---- text rewriting shared by CSS, JS and HTML markup
  const PAGE_RE = /(?<![\w./-])(index|work|news|blog|team)\.html(?![\w-])/g;
  // In JavaScript a page link is a string that starts with the page name, so the name must follow an opening quote; this leaves
  // member access such as "news.html(...)" or "team.html = ..." alone instead of turning it into "/news/(...)".
  const PAGE_RE_JS = /(?<=["'`])(index|work|news|blog|team)\.html(?![\w-])/g;
  function rewritePageLinks(text, js = false) {
    return text.replace(js ? PAGE_RE_JS : PAGE_RE, (m, name) => PAGE_URL[name]);
  }
  function finalChecks(text, where, srcText, {allowJsNames = false} = {}) {
    const bare = stripAbsoluteUrls(text);
    // "\.html" with the dot escaped is a regular-expression fragment (a test of what a link looks like), not a page reference: nothing to rewrite.
    for (const m of bare.matchAll(/(?<!\\)\.html\b/g)) {
      // In JavaScript, ".html" used as a property ("P.html(x)", "P.html = f", "if (P.html)") is code, not a page reference: a name directly before it
      // and an operator or bracket (not a quote) directly after it.
      if (allowJsNames && /[A-Za-z_$)\]]/.test(bare[m.index - 1] || '') && /^\s*(?:[(.,;)\]}:=+\-*\/|&<>!]|\?\s)/.test(bare.slice(m.index + 5))) continue;
      problem(where, `".html" reference that is not a plain page link (line ${lineAt(srcText, bare, m.index)}, near "${snip(bare, m.index, 40, 40)}"); write page links as index.html / work.html / news.html / blog.html / team.html in a literal or attribute`);
      break;
    }
    for (const m of text.matchAll(/https?:\/\/(?:www\.)?piailab\.cn\/people\//g)) {
      problem(where, `absolute personal-page URL "${snip(text, m.index, 0, 60)}" (line ${lineOf(srcText, 'piailab.cn/people')}); the contract is root-absolute "/people/<slug>/"`);
      break;
    }
    // "/people/" alone (empty slug) is a path-prefix test such as pathname.indexOf('/people/') and is left as it is; an HTML href to it is caught by the crawl.
    for (const m of text.matchAll(/(?<![\w-])\/people\/([A-Za-z0-9._-]+)/g)) {
      if (!peopleSlugs.has(m[1])) problem(where, `personal page "/people/${m[1]}" has no source in client/public/people/ (known: ${[...peopleSlugs].join(', ')})`);
    }
    if (!allowJsNames) return;
    for (const m of text.matchAll(/["'`]([\w.-]+\.(?:js|css))["'`]/g)) {
      if (srcSet.has(m[1])) problem(where, `loads the source-root file "${m[1]}" by bare name (line ${lineAt(srcText, text, m.index)}); the builder can only rewrite full "assets/..." or "vendor/..." literals, so put the file under assets/ or vendor/, or load it with a static <script> tag in every page that needs it`);
    }
  }

  // Quoted "assets/..." / "vendor/..." literals in normalised JS (or the same inside an HTML attribute value).
  function quotedRefs(text, where, srcText) {
    const out = [];
    const re = /(?:assets|vendor)\//g;
    let m;
    while ((m = re.exec(text))) {
      const i = m.index;
      const prev = text[i - 1] || '';
      if (/[\w$-]/.test(prev)) continue;
      const here = snip(text, i);
      if (prev === '/' && !/[\w$-]/.test(text[i - 2] || '')) {
        problem(where, `root-absolute asset path "/${text.slice(i, i + 24)}" (line ${lineAt(srcText, text, i)}, "${here}"); write it as "assets/..." (relative, one full literal) so the builder can hash and rewrite it`);
        continue;
      }
      if (!/["'`]/.test(prev)) {
        problem(where, `"${text.slice(i, i + 24)}" is not at the start of a string literal (line ${lineAt(srcText, text, i)}, "${here}")`);
        continue;
      }
      const p = /^[A-Za-z0-9_.\-/]+/.exec(text.slice(i))[0];
      const term = text[i + p.length] || '';
      if (!/["'`\\]/.test(term)) {
        problem(where, `"${p}" is followed by "${term}" instead of the end of the literal: the path is concatenated or has a suffix (line ${lineAt(srcText, text, i)}, "${here}")`);
        continue;
      }
      if (p.endsWith('/')) {
        problem(where, `prefix literal "${p}" (line ${lineAt(srcText, text, i)}): every reference must be one complete literal like "${p}fonts/x.woff2", not prefix + name`);
        continue;
      }
      out.push({start: i, end: i + p.length, path: p});
      re.lastIndex = i + p.length;
    }
    return out;
  }

  // ---- JavaScript (classic scripts)
  async function jsPipeline(srcText, where, ctx, {inline = false} = {}) {
    let norm;
    try {
      norm = (await transform(srcText, {loader: 'js', legalComments: 'inline', charset: 'utf8', target: TARGET, sourcefile: where})).code;
    } catch (error) {
      problem(where, `cannot parse: ${String(error.message).split('\n')[0]}`);
      return '';
    }
    if (/\bdocument\s*\.\s*write(?:ln)?\s*\(/.test(norm)) {
      problem(where, `document.write loader found (line ${lineAt(srcText, norm, norm.search(/\bdocument\s*\.\s*write/))}, "${snip(norm, norm.search(/\bdocument\s*\.\s*write/), 0, 70)}"); load scripts and stylesheets with static <link>/<script> tags`);
    }
    if (/\bimport\s*\(|^\s*(?:import|export)\s/m.test(norm)) problem(where, 'ES module syntax found; the site uses classic scripts only');
    const edits = [];
    for (const ref of quotedRefs(norm, where, srcText)) {
      edits.push({start: ref.start, end: ref.end, text: await urlFor(ref.path, ctx, 'deferred')});
    }
    let rewritten = applyEdits(norm, edits);
    // A page name used as a whole string in the same statement as the location's path ("pathname.split('/').pop() || 'index.html'")
    // is page-detection logic; rewriting the name to "/" would silently change what the code does.
    const PAGE_LIT = String.raw`(["'\x60])(?:index|work|news|blog|team)\.html(?:[?#][^"'\x60]*)?\1`;
    const LOC = String.raw`(?:location|window\.location|document)\.(?:pathname|href|URL)\b`;
    for (const re of [new RegExp(`${LOC}[^;]{0,160}?${PAGE_LIT}`, 'g'), new RegExp(`${PAGE_LIT}[^;]{0,160}?${LOC}`, 'g')]) {
      for (const m of norm.matchAll(re)) {
        problem(where, `page-detection logic: a page name string next to the location path (line ${lineAt(srcText, norm, m.index)}, "${snip(norm, m.index, 0, 90)}"); the builder cannot translate it to directory URLs, so compare URL pathnames (a.pathname against location.pathname) instead`);
      }
    }
    rewritten = rewritePageLinks(rewritten, true);
    finalChecks(rewritten, where, srcText, {allowJsNames: true});
    const names = [...norm.matchAll(/^(?:async\s+)?(?:var|let|const|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
    let code;
    try {
      code = (await transform(rewritten, {loader: 'js', minify: true, legalComments: 'inline', charset: 'utf8', target: TARGET, sourcefile: where})).code;
    } catch (error) {
      problem(where, `minify failed: ${String(error.message).split('\n')[0]}`);
      return rewritten;
    }
    for (const name of names) {
      if (!new RegExp(`(?<![\\w$])${name.replace(/\$/g, '\\$')}(?![\\w$])`).test(code)) problem(where, `minifier dropped or renamed the top-level name "${name}"`);
    }
    return inline ? code.trim() : code;
  }

  // ---- CSS
  async function cssPipeline(srcText, where, ctx) {
    let norm;
    try {
      norm = (await transform(srcText, {loader: 'css', legalComments: 'inline', charset: 'utf8', target: TARGET, sourcefile: where})).code;
    } catch (error) {
      problem(where, `cannot parse: ${String(error.message).split('\n')[0]}`);
      return '';
    }
    if (/@import\b/i.test(norm)) problem(where, '@import is not supported; link every stylesheet from the page');
    for (const face of norm.matchAll(/@font-face\s*\{[^}]*\}/gi)) {
      if (!/noto-sans-sc/i.test(face[0])) continue;
      const range = /unicode-range\s*:\s*([^;}]+)/i.exec(face[0]);
      if (!range) { problem(where, 'the Noto Sans SC @font-face has no unicode-range; without a CJK range English pages would download the CJK font'); continue; }
      for (const part of range[1].split(',')) {
        const m = /^\s*U\+([0-9a-f?]+)(?:-([0-9a-f]+))?\s*$/i.exec(part);
        if (!m) { problem(where, `unicode-range entry "${part.trim()}" of the Noto Sans SC @font-face cannot be read`); continue; }
        const lo = parseInt(m[1].replace(/\?/g, '0'), 16), hi = m[2] ? parseInt(m[2], 16) : parseInt(m[1].replace(/\?/g, 'f'), 16);
        if (lo <= 0x7e && hi >= 0x20) problem(where, `unicode-range entry "${part.trim()}" of the Noto Sans SC @font-face includes ASCII; English text would trigger the CJK font download`);
      }
    }
    const edits = [];
    for (const m of norm.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']*))\s*\)/gi)) {
      const value = m[1] ?? m[2] ?? m[3] ?? '';
      if (value === '' || value.startsWith('#') || /^data:/i.test(value)) continue;
      if (/^(?:assets|vendor)\//.test(value)) {
        if (!/^[A-Za-z0-9_.\-/]+$/.test(value) || value.endsWith('/')) { problem(where, `url(${value}) is not a plain file path`); continue; }
        edits.push({start: m.index, end: m.index + m[0].length, text: `url("${await urlFor(value, ctx, 'static')}")`});
      } else {
        problem(where, `url(${value}) must be a full "assets/..." or "vendor/..." path (line ${lineOf(srcText, value)})`);
      }
    }
    const rewritten = rewritePageLinks(applyEdits(norm, edits));
    // rewritten url()s are root-absolute ("/assets/..."), so any remaining relative asset path sits outside url()
    for (const m of rewritten.matchAll(/(?<![\w/-])(?:assets|vendor)\//g)) {
      problem(where, `"${snip(rewritten, m.index, 20, 50)}" is a relative asset path outside url() (line ${lineOf(srcText, 'assets/')})`);
      break;
    }
    finalChecks(rewritten, where, srcText);
    try {
      return (await transform(rewritten, {loader: 'css', minify: true, legalComments: 'inline', charset: 'utf8', target: TARGET, sourcefile: where})).code;
    } catch (error) {
      problem(where, `minify failed: ${String(error.message).split('\n')[0]}`);
      return rewritten;
    }
  }

  // ---- emit one source file as a hashed asset (memoised; hashes are computed bottom-up)
  async function emit(rel) {
    const known = records.get(rel);
    if (known) {
      if (known.state === 'pending') {
        problem(rel, 'circular reference between shipped files (a file cannot be hashed before the file it references)');
        return {url: '/assets/CYCLE'};
      }
      return known;
    }
    const record = {state: 'pending', rel, deps: []};
    records.set(rel, record);
    const ext = extOf(rel);
    let bytes;
    const ctx = {where: rel, deps: record.deps};
    if (ext === '.css') {
      record.kind = 'css';
      bytes = Buffer.from(await cssPipeline(readText(rel), rel, ctx));
    } else if (ext === '.js' && rel.startsWith('vendor/')) {
      record.kind = 'js';
      bytes = read(rel); // third-party bundle: shipped byte for byte, never rewritten
      if (/["'`](?:assets|vendor)\//.test(bytes.toString('latin1'))) problem(rel, 'third-party script contains an assets/ or vendor/ literal; it cannot be hashed bottom-up');
    } else if (ext === '.js') {
      record.kind = 'js';
      bytes = Buffer.from(await jsPipeline(readText(rel), rel, ctx));
    } else {
      record.kind = ext === '.svg' ? 'svg' : ['.woff2'].includes(ext) ? 'font' : ext === '.mp4' ? 'video' : 'image';
      bytes = read(rel);
      if (ext === '.svg') {
        const svg = bytes.toString('utf8');
        if (/<script\b|\bon\w+\s*=|(?:xlink:)?href\s*=\s*["'](?!#|data:)/i.test(svg)) problem(rel, 'SVG contains a script, an event handler or an external reference');
      }
    }
    const name = path.basename(rel, ext).replace(/[^A-Za-z0-9._-]/g, '-');
    record.hash = hash16(bytes);
    record.out = `assets/${name}-${record.hash}${ext}`;
    record.url = '/' + record.out;
    record.bytes = bytes;
    record.state = 'done';
    return record;
  }

  // ---- pages
  async function buildPage(page) {
    const where = page.file;
    if (!srcSet.has(page.file)) { problem(where, 'entry page is missing from the source folder'); return; }
    let srcText = readText(page.file);
    if (page.article) { // the template, filled with this article's id, title and description (English, the default language)
      const t = escHtml(`${seoText(page.item.title)} · ${SITE_NAME}`), d = escHtml(seoText(page.article.desc));
      srcText = srcText.replace('data-article=""', () => `data-article="${page.article.id}"`)
        .replace(/<title>[^<]*<\/title>/, () => `<title>${t}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, (m, a) => a + d);
    }
    const ctx = {where, deps: []};
    const slots = [];
    // 1. cut out comments (dropped) and script/style blocks (processed separately)
    let markup = srcText.replace(/[ \t]*<!--[\s\S]*?-->[ \t]*\n?|<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi, (m, tag, attrs, body) => {
      if (/^\s*<!--/.test(m)) return '';
      slots.push({tag: tag.toLowerCase(), attrs, body});
      return `<${tag}${attrs}>\u0000${slots.length - 1}\u0000</${tag}>`;
    });
    // 2. attributes of every tag
    let title = null, description = null;
    const tagRe = /<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
    const edits = [];
    for (const tm of markup.matchAll(tagRe)) {
      const tag = tm[1].toLowerCase();
      const attrsStart = tm.index + 1 + tm[1].length;
      const attrRe = /([^\s=\/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
      const attrMap = {};
      for (const am of tm[2].matchAll(attrRe)) attrMap[am[1].toLowerCase()] = am[2] ?? am[3];
      if (tag === 'meta' && attrMap.name === 'description') description = attrMap.content;
      if (tag === 'meta' && /^(?:og|twitter):/.test(attrMap.property || attrMap.name || '')) problem(where, 'page already declares Open Graph / Twitter tags; the builder owns them');
      if (tag === 'link' && /canonical/i.test(attrMap.rel || '')) problem(where, 'page already declares a canonical link; the builder owns it');
      if (tag === 'link' && attrMap.hreflang !== undefined) problem(where, 'page already declares hreflang alternates; the builder owns them');
      if (tag === 'link' && /preload|prefetch/i.test(attrMap.rel || '') && /noto-sans-sc/i.test(attrMap.href || '')) problem(where, 'the CJK font must not be preloaded (English pages would download it); the unicode-range in site.css loads it only when Chinese text is on the page');
      for (const am of tm[2].matchAll(attrRe)) {
        const name = am[1].toLowerCase();
        const raw = am[2] ?? am[3];
        const quoteChar = am[2] !== undefined ? '"' : "'";
        const valueStart = attrsStart + am.index + am[0].indexOf(quoteChar) + 1;
        const newValue = await mapAttribute(tag, name, raw, ctx, where, srcText, attrMap);
        if (newValue !== raw) edits.push({start: valueStart, end: valueStart + raw.length, text: newValue});
      }
    }
    markup = applyEdits(markup, edits);
    if (!/<html\b[^>]*\blang="en"/i.test(markup)) problem(where, '<html> must carry lang="en" (English is the default; the first-frame script switches it to zh-CN before first paint)');
    {
      const bare = markup.replace(/<script\b[^>]*>\u0000\d+\u0000<\/script>|<style\b[^>]*>\u0000\d+\u0000<\/style>/gi, '');
      for (const m of bare.matchAll(/(?<![\w/-])(?:assets|vendor)\//g)) {
        problem(where, `relative asset path in the page that is not an attribute value (line ${lineOf(srcText, 'assets/')}, "${snip(bare, m.index)}")`);
        break;
      }
      finalChecks(bare, where, srcText);
    }
    const t = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(markup);
    title = t ? t[1].trim() : null;
    if (!title) problem(where, 'page has no <title>');
    if (!description) problem(where, 'page has no <meta name="description" content="...">');
    // 3. inline scripts and styles
    let frameSeen = false;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      let body = slot.body;
      if (slot.tag === 'script' && `<script${slot.attrs}>${slot.body}</script>` === FIRST_FRAME) {
        body = slot.body; // byte for byte: never minified
        frameSeen = true;
      } else if (slot.tag === 'script') {
        const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(slot.attrs)?.[1]?.toLowerCase();
        const hasSrc = /\bsrc\s*=/i.test(slot.attrs);
        if (hasSrc && slot.body.trim()) problem(where, 'a <script src> tag must not also carry inline code');
        else if (type === 'module') problem(where, 'type="module" scripts are not supported (classic scripts only)');
        else if (!hasSrc && (!type || type === 'text/javascript' || type === 'application/javascript')) body = await jsPipeline(slot.body, `${where} (inline script ${i + 1}, page line ${lineOf(srcText, slot.body.trim().slice(0, 40))})`, ctx, {inline: true});
      } else {
        body = (await cssPipeline(slot.body, `${where} (inline style ${i + 1}, page line ${lineOf(srcText, slot.body.trim().slice(0, 40))})`, ctx)).trim();
      }
      markup = markup.replace(`\u0000${i}\u0000`, () => body);
    }
    // 4. head hygiene
    {
      const headText = (/<head\b[\s\S]*?<\/head>/i.exec(markup) || [''])[0];
      const at = headText.indexOf(FIRST_FRAME);
      const firstSheet = headText.search(/<link\b[^>]*\brel="stylesheet"|<style\b/i);
      if (!frameSeen || at < 0) problem(where, 'the language first-frame script is missing from <head> (it must appear exactly as FIRST_FRAME in build-32.mjs, byte for byte, as its own <script>)');
      else if (headText.indexOf(FIRST_FRAME, at + 1) >= 0) problem(where, 'the language first-frame script appears twice in <head>');
      else if (firstSheet >= 0 && firstSheet < at) problem(where, 'the language first-frame script must come before every stylesheet in <head> (so <html lang> is right before first paint)');
    }
    const ogSource = page.article ? page.article.cover.src : OG_IMAGE_SOURCE;
    const og = await emit(ogSource).catch(() => null);
    if (!srcSet.has(ogSource)) problem(where, `Open Graph image source ${ogSource} is missing`);
    const appleIcon = await emit('assets/brand/apple-touch-icon.png').catch(() => null);
    const faviconSvg = await emit('assets/brand/piai-lab-favicon.svg').catch(() => null);
    const size = og && og.bytes ? jpegSize(og.bytes) : null;
    const esc = s => String(s).replace(/"/g, '&quot;');
    const absolute = `${SITE_ORIGIN}${page.url}`;
    const ogUrl = `${SITE_ORIGIN}${og ? og.url : ''}`;
    const logoUrl = `${SITE_ORIGIN}${appleIcon ? appleIcon.url : (faviconSvg ? faviconSvg.url : '')}`;
    const jsonLd = piai ? buildJsonLd(page, piai, {absolute, ogUrl, logoUrl, title: title || '', description: description || ''}) : null;
    const head = [
      `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">`,
      `<link rel="canonical" href="${absolute}">`,
      `<link rel="alternate" hreflang="en" href="${absolute}">`,
      `<link rel="alternate" hreflang="zh-CN" href="${absolute}?lang=zh">`,
      `<link rel="alternate" hreflang="x-default" href="${absolute}">`,
      `<link rel="alternate" type="text/plain" title="LLMs.txt" href="${SITE_ORIGIN}/llms.txt">`,
      `<link rel="manifest" href="/manifest.webmanifest">`,
      `<meta property="og:type" content="${page.article ? 'article' : 'website'}">`,
      `<meta property="og:locale" content="en_US">`,
      `<meta property="og:locale:alternate" content="zh_CN">`,
      `<meta property="og:site_name" content="${SITE_NAME}">`,
      `<meta property="og:title" content="${esc(title || '')}">`,
      `<meta property="og:description" content="${esc(description || '')}">`,
      `<meta property="og:url" content="${absolute}">`,
      `<meta property="og:image" content="${ogUrl}">`,
      size ? `<meta property="og:image:width" content="${size.width}">` : null,
      size ? `<meta property="og:image:height" content="${size.height}">` : null,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${esc(title || '')}">`,
      `<meta name="twitter:description" content="${esc(description || '')}">`,
      `<meta name="twitter:image" content="${ogUrl}">`,
      jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : null,
    ].filter(Boolean).join('\n');
    if (!/<\/head>/i.test(markup)) problem(where, 'page has no </head>');
    markup = markup.replace(/<\/head>/i, () => `${head}\n</head>`).replace(/\n{3,}/g, '\n\n');
    if (piai) markup = injectStaticFallback(markup, page, piai);
    pageRecords.push({page, html: Buffer.from(markup), deps: ctx.deps, title, description});
  }

  async function mapAttribute(tag, name, raw, ctx, where, srcText, attrMap) {
    const kind = name.startsWith('data-') ? 'deferred' : 'static';
    const fetched = (['script', 'img', 'source', 'video', 'audio', 'track', 'iframe', 'embed'].includes(tag) && ['src', 'poster', 'srcset'].includes(name))
      || (tag === 'link' && name === 'href' && REMOTE_LINK_REL.test(attrMap.rel || ''));
    const mapOne = async value => {
      if (fetched && isRemote(value)) {
        problem(where, `remote resource "${value}" in <${tag} ${name}> (line ${lineOf(srcText, value)}); the site must be self-contained, so ship the file under assets/ instead of loading it from another origin`);
        return value;
      }
      if (/^(?:assets|vendor)\//.test(value)) {
        if (!/^[A-Za-z0-9_.\-/]+$/.test(value) || value.endsWith('/')) { problem(where, `"${value}" is not a plain file path (line ${lineOf(srcText, value)})`); return value; }
        return urlFor(value, ctx, kind);
      }
      if (/^(?:index|work|news|blog|team)\.html(?:[?#].*)?$/.test(value)) return value.replace(PAGE_RE, (m, n) => PAGE_URL[n]);
      const urlish = ['href', 'src', 'poster'].includes(name) && ['link', 'script', 'img', 'source', 'video', 'audio', 'a', 'iframe', 'track', 'embed'].includes(tag);
      if (urlish && value !== '' && !/^(?:#|\/|[a-z][a-z0-9+.-]*:)/i.test(value)) {
        const isStatic = (tag === 'script' && name === 'src') || (tag === 'link' && /stylesheet/i.test(attrMap.rel || '') && name === 'href');
        if (isStatic && ['.js', '.css'].includes(extOf(value)) && !value.includes('/')) return urlFor(value, ctx, 'static'); // a missing file is reported by urlFor
        problem(where, `relative URL "${value}" in <${tag} ${name}> (line ${lineOf(srcText, value)}) is not an assets/ or vendor/ literal, a root-level script/stylesheet tag, or a page link`);
        return value;
      }
      if (/(?<![\w/-])(?:assets|vendor)\//.test(value)) problem(where, `attribute ${name} embeds an asset path inside a longer value (line ${lineOf(srcText, 'assets/')}); not supported`);
      return value;
    };
    if (name === 'srcset') {
      const parts = [];
      for (const part of raw.split(',')) {
        const [u, ...rest] = part.trim().split(/\s+/);
        parts.push([await mapOne(u), ...rest].join(' '));
      }
      return parts.join(', ');
    }
    if (name === 'style') {
      let out = raw;
      for (const m of raw.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi)) {
        if (/^(?:assets|vendor)\//.test(m[1])) out = out.replace(m[1], await urlFor(m[1], ctx, 'static'));
        else if (isRemote(m[1])) problem(where, `remote url(${m[1]}) in a style attribute (line ${lineOf(srcText, m[1])})`);
      }
      return out;
    }
    return mapOne(raw);
  }

  // ---- run
  const piai = srcSet.has('content.js') ? loadPiaiData(readText('content.js'), srcSet.has('articles.js') ? readText('articles.js') : '') : null;
  if (piai && srcSet.has('articles.js')) {
    for (const article of piai.articles) {
      const item = piai.news.find(n => n.id === article.id);
      const url = `/news/${article.id}/`;
      if (!item || item.page !== url || !item.date) { problem('articles.js', `article "${article.id}" needs a dated entry of the same id with page: '${url}' in the news list of content.js`); continue; }
      PAGES.push({file: 'article.html', url, out: `news/${article.id}/index.html`, article, item});
    }
    for (const n of piai.news) if (n.page && !piai.articles.some(a => a.id === n.id)) problem('content.js', `news entry "${n.id}" has a page but no article in articles.js`);
  }
  for (const page of PAGES) await buildPage(page);
  const notices = fs.readFileSync(path.join(dir, 'THIRD_PARTY_NOTICES.txt'));
  const noticesText = notices.toString('utf8');
  for (const rel of srcFiles.filter(f => /^vendor\/.*(LICENSE|LICENCE)/i.test(f))) {
    const text = readText(rel).replace(/\s+/g, ' ').trim();
    if (!noticesText.replace(/\s+/g, ' ').includes(text)) problem('THIRD_PARTY_NOTICES.txt', `does not contain the full text of ${rel}`);
  }

  // ---- CJK font coverage (language contract). Silent while there is no CJK text and no CJK font.
  const fontReached = [...records.keys()].some(rel => CJK_FONT_RE.test(rel));
  if (fontReached && !/^Noto Sans SC\b.*SIL Open Font License/m.test(noticesText)) problem('THIRD_PARTY_NOTICES.txt', 'the CJK font is shipped but the notices have no "Noto Sans SC ... SIL Open Font License" section');
  {
    const found = new Map(); // character -> first file that contains it
    // HTML, CSS and JS only: an SVG used as <img> cannot use the page's web fonts, and its <title>/<desc> are never drawn.
    const scan = (text, at) => { for (const m of text.matchAll(CJK_RE)) if (!found.has(m[0])) found.set(m[0], at); };
    for (const r of records.values()) if (['css', 'js'].includes(r.kind) && !r.rel.startsWith('vendor/') && r.bytes) scan(r.bytes.toString('utf8'), r.rel);
    for (const r of pageRecords) scan(r.html.toString('utf8'), r.page.file);
    const sidecar = srcSet.has(CJK_SIDECAR) ? new Set(readText(CJK_SIDECAR).replace(/[\r\n]/g, '')) : null;
    const hex = ch => 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
    if (fontReached && !sidecar) problem(CJK_SIDECAR, 'the CJK font is shipped but its character list is missing; regenerate both with tools/make-cjk-subset.mjs');
    if (sidecar) {
      const missing = [...found].filter(([ch]) => !sidecar.has(ch));
      if (missing.length) problem(CJK_SIDECAR, `${missing.length} CJK character(s) in shipped text are not in the font subset: ${missing.slice(0, 30).map(([ch, at]) => `${ch} ${hex(ch)} (${at})`).join(', ')}${missing.length > 30 ? ', ...' : ''}; regenerate the subset with tools/make-cjk-subset.mjs`);
      if (found.size && !fontReached) warnings.push('CJK text is present and a character list exists, but no page reaches the CJK subset font (assets/fonts/noto-sans-sc-subset*.woff2); check the @font-face in site.css');
    } else if (found.size && !fontReached) {
      warnings.push(`CJK font subset not present yet: ${found.size} distinct CJK character(s) in shipped text (${[...found].slice(0, 6).map(([ch, at]) => `${ch} in ${at}`).join(', ')}${found.size > 6 ? ', ...' : ''}) render in the visitor's system font`);
    }
  }

  // Unreached files: report, never ship.
  const reached = new Set([...records.keys(), ...PAGES.map(p => p.file)]);
  const unreached = srcFiles.filter(f => !reached.has(f) && f !== CJK_SIDECAR && !f.startsWith('tools/')); // the sidecar and the source's own generators are source-only by contract
  const noticeFolded = new Set(srcFiles.filter(f => /^vendor\/.*(LICENSE|LICENCE)/i.test(f)));
  const groups = new Map();
  for (const f of unreached) {
    if (noticeFolded.has(f)) continue;
    const top = f.includes('/') ? f.split('/')[0] : '(root)';
    const dev = DEV_PATH.test(f) ? 'dev' : 'other';
    const key = `${top}|${dev}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(f);
  }
  const unreachedReport = [];
  for (const [key, files] of groups) {
    const [top, dev] = key.split('|');
    const bytes = files.reduce((n, f) => n + fs.statSync(path.join(srcDir, f)).size, 0);
    if (top === 'assets' || top === 'vendor') unreachedReport.push(...files.map(f => `${f} (${fmtKB(fs.statSync(path.join(srcDir, f)).size).trim()})`));
    else unreachedReport.push(`${top === '(root)' ? 'source root' : top + '/'}: ${files.length} file(s), ${fmtKB(bytes).trim()}${dev === 'dev' ? ' [development files]' : ''}${top === '(root)' || dev === 'other' ? ': ' + files.slice(0, 12).join(', ') + (files.length > 12 ? ', ...' : '') : ''}`);
  }
  if (unreachedReport.length) warnings.push(`not referenced, therefore not shipped:\n    ${unreachedReport.join('\n    ')}`);

  return {problems, warnings, records, pageRecords, notices, srcFiles, piai};
}

// ------------------------------------------------------------------------------------------------ SEO & GEO generators
function loadPiaiData(code, articles) {
  const sandbox = {window: {}};
  vm.runInNewContext(code, sandbox, {filename: 'content.js'});
  if (articles) vm.runInNewContext(articles, sandbox, {filename: 'articles.js'});
  return sandbox.window.PIAI || null;
}

function seoText(v, lang = 'en') {
  const raw = v && typeof v === 'object' && !Array.isArray(v) && 'en' in v ? (v[lang] ?? v.en) : v;
  return String(raw == null ? '' : raw).replace(/[⟦⟧⟪⟫]/g, '').replace(/\n/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

function isSubsiteUrl(url) {
  return /^https:\/\/[a-z0-9-]+\.piailab\.cn(?:\/|$)/i.test(String(url || ''));
}

function relAttrFor(url) {
  return isSubsiteUrl(url) ? 'noopener' : 'noopener noreferrer';
}

const newsUrl = n => (n.page ? SITE_ORIGIN + n.page : n.url);

// The English text of an article as plain HTML, for readers without JavaScript and for crawlers.
function articleHtml(article) {
  const t = v => escHtml(seoText(v)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((\/news\/[\w-]+\/)\)/g, '<a href="$2">$1</a>');
  const chart = m => `<p>${t(m.title)} (${t(m.note)})</p><ul>${m.bars.flatMap(g => g.rows.map(r => `<li>${[t(g.label), t(r.name)].filter(Boolean).join(', ')}: ${r.value.toFixed(m.digits || 2)}${m.unit ?? '%'}</li>`)).join('')}</ul>`;
  const render = b => {
    if (b.story) return b.story.map(s => (s.h ? `<h2>${t(s.h)}</h2>` : '') + (s.t ? `<h3>${t(s.t)}</h3>` : '') + s.body.map(render).join('') + (s.scene.meter ? chart(s.scene.meter) : '')).join('');
    if (b.h) return `<h2>${t(b.h)}</h2>`;
    if (b.p || b.ask || b.paper || b.credits) return `<p>${t(b.p || b.ask || b.paper || b.credits)}</p>`;
    if (b.bars) return chart(b);
    const pairs = b.terms || b.topics;
    if (pairs) return `<ul>${pairs.map(x => `<li><strong>${t(x.t)}</strong>: ${t(x.d)}</li>`).join('')}</ul>`;
    if (b.stats) return `<p>${b.stats.map(s => `${t(s.n)} ${t(s.label)}`).join(', ')}${b.caption ? ` (${t(b.caption)})` : ''}</p>`;
    if (b.table) return `<ul>${b.table.map(r => `<li>${t(r[0])}: ${t(r[1])}</li>`).join('')}</ul>`;
    if (b.people) return `<ul>${b.people.map(m => `<li>${t(m.name)}, ${t(m.role)}</li>`).join('')}</ul>`;
    if (b.actions) return `<p>${b.actions.map(a => `<a href="${escHtml(seoText(a.url))}">${t(a.label)}</a>`).join(' ')}</p>`;
    return b.caption ? `<p>${t(b.caption)}</p>` : '';
  };
  return article.body.map(render).join('');
}

function buildJsonLd(page, piai, {absolute, ogUrl, logoUrl, title, description}) {
  const orgId = `${SITE_ORIGIN}/#organization`;
  const siteId = `${SITE_ORIGIN}/#website`;
  const subsites = (piai.products || []).filter(p => p.url).map(p => p.url);
  const socialUrls = (piai.social || []).filter(s => s.url).map(s => s.url);
  const lead = (piai.team || []).find(m => m.lead);
  const org = {
    '@type': 'ResearchOrganization',
    '@id': orgId,
    name: piai.brand?.name || SITE_NAME,
    alternateName: ['PiAI Lab', 'PIAI Lab'],
    url: `${SITE_ORIGIN}/`,
    logo: logoUrl ? {'@type': 'ImageObject', url: logoUrl} : undefined,
    image: ogUrl || undefined,
    description: seoText(piai.ui?.['meta.home.desc'], 'en'),
    foundingDate: '2026-09',
    email: piai.institute?.email ? `mailto:${piai.institute.email}` : undefined,
    parentOrganization: {
      '@type': 'Organization',
      name: 'International Academy of Phronesis Medicine (Guangdong)',
    },
    founder: lead ? {
      '@type': 'Person',
      name: seoText(lead.name, 'en'),
      jobTitle: seoText(lead.title, 'en'),
      url: lead.page ? `${SITE_ORIGIN}${lead.page}` : undefined,
    } : undefined,
    sameAs: [...new Set([...socialUrls, ...subsites])],
  };
  const website = {
    '@type': 'WebSite',
    '@id': siteId,
    url: `${SITE_ORIGIN}/`,
    name: piai.brand?.name || SITE_NAME,
    description: seoText(piai.ui?.['meta.home.desc'], 'en'),
    inLanguage: ['en', 'zh-CN'],
    publisher: {'@id': orgId},
  };
  const softwareItems = (piai.products || []).map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'SoftwareApplication',
      name: p.name,
      url: p.url || `${SITE_ORIGIN}/work/`,
      description: seoText(p.line, 'en'),
      applicationCategory: 'ScientificApplication',
      operatingSystem: 'Web',
      publisher: {'@id': orgId},
      sameAs: p.url || undefined,
    },
  }));
  const graph = [org, website];
  if (page.url !== '/') {
    const label = page.url.replace(/\//g, '');
    const pageName = page.article ? 'News' : label.charAt(0).toUpperCase() + label.slice(1);
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'πAI Lab', item: `${SITE_ORIGIN}/`},
        {'@type': 'ListItem', position: 2, name: pageName, item: page.article ? `${SITE_ORIGIN}/news/` : absolute},
        ...(page.article ? [{'@type': 'ListItem', position: 3, name: seoText(page.item.title), item: absolute}] : []),
      ],
    });
  }
  if (page.article) {
    graph.push({
      '@type': 'NewsArticle',
      '@id': `${absolute}#article`,
      url: absolute,
      mainEntityOfPage: absolute,
      headline: seoText(page.item.title),
      description,
      image: ogUrl,
      datePublished: page.item.date,
      inLanguage: ['en', 'zh-CN'],
      isPartOf: {'@id': siteId},
      author: {'@id': orgId},
      publisher: {'@id': orgId},
    });
  } else if (page.url === '/') {
    graph.push({
      '@type': 'WebPage',
      '@id': `${absolute}#webpage`,
      url: absolute,
      name: title,
      description,
      isPartOf: {'@id': siteId},
      about: {'@id': orgId},
      inLanguage: ['en', 'zh-CN'],
      hasPart: (piai.products || []).filter(p => p.url).map(p => ({
        '@type': 'WebApplication',
        name: p.name,
        url: p.url,
        description: seoText(p.line, 'en'),
      })),
    });
  } else if (page.url === '/work/') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${absolute}#webpage`,
      url: absolute,
      name: title,
      description,
      isPartOf: {'@id': siteId},
      mainEntity: {'@type': 'ItemList', numberOfItems: softwareItems.length, itemListElement: softwareItems},
    });
  } else if (page.url === '/news/') {
    const newsItems = (piai.news || []).map((n, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': n.kind === 'paper' ? 'ScholarlyArticle' : 'NewsArticle',
        headline: seoText(n.title, 'en'),
        description: n.summary ? seoText(n.summary, 'en') : undefined,
        datePublished: n.date || `${n.year}`,
        // a conference entry links to someone else's report: the item is ours, the report is only cited
        url: n.kind === 'event' ? absolute : newsUrl(n) || absolute,
        citation: n.kind === 'event' ? n.url : undefined,
        publisher: {'@id': orgId},
      },
    }));
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${absolute}#webpage`,
      url: absolute,
      name: title,
      description,
      isPartOf: {'@id': siteId},
      mainEntity: {'@type': 'ItemList', numberOfItems: newsItems.length, itemListElement: newsItems},
    });
  } else if (page.url === '/blog/') {
    const posts = (piai.blog || []).map(b => ({
      '@type': 'TechArticle',
      headline: seoText(b.title, 'en'),
      description: seoText(b.summary, 'en'),
      datePublished: b.month,
      url: b.url ? seoText(b.url, 'en') : absolute,
      inLanguage: b.alt ? ['en', 'zh-CN'] : ['en'],
      keywords: Array.isArray(b.tags?.en) ? b.tags.en.join(', ') : undefined,
      publisher: {'@id': orgId},
    }));
    graph.push({
      '@type': 'Blog',
      '@id': `${absolute}#blog`,
      url: absolute,
      name: title,
      description,
      isPartOf: {'@id': siteId},
      publisher: {'@id': orgId},
      blogPost: posts,
    });
  } else if (page.url === '/team/') {
    const people = (piai.team || []).map(m => ({
      '@type': 'Person',
      name: seoText(m.name, 'en'),
      jobTitle: seoText(m.title || m.role, 'en'),
      url: m.page ? `${SITE_ORIGIN}${m.page}` : undefined,
      worksFor: {'@id': orgId},
    }));
    graph.push({
      '@type': 'AboutPage',
      '@id': `${absolute}#webpage`,
      url: absolute,
      name: title,
      description,
      isPartOf: {'@id': siteId},
      mainEntity: {'@type': 'ItemList', numberOfItems: people.length, itemListElement: people.map((p, i) => ({'@type': 'ListItem', position: i + 1, item: p}))},
    });
  }
  return {'@context': 'https://schema.org', '@graph': graph};
}

function injectStaticFallback(markup, page, piai) {
  const navLinks = `<nav aria-label="Site navigation"><a href="/">Home</a> <a href="/work/">Work</a> <a href="/news/">News</a> <a href="/blog/">Blog</a> <a href="/team/">Team</a> <a href="/view/">View</a></nav>`;
  const subsiteLinks = (piai.products || []).filter(p => p.url)
    .map(p => `<li><a href="${escHtml(p.url)}" rel="${relAttrFor(p.url)}" title="${escHtml(`${p.name} — ${seoText(p.line, 'en')}`)}">${escHtml(p.name)}</a>: ${escHtml(seoText(p.line, 'en'))}</li>`).join('');
  if (page.url === '/') {
    const missionHtml = `<div class="ssr-fallback"><p>${escHtml(seoText(piai.copy?.mission, 'en'))}</p>${navLinks}<ul>${subsiteLinks}</ul></div>`;
    const layersHtml = `<div class="ssr-fallback"><h2>${escHtml(seoText(piai.ui?.['layers.h'], 'en'))}</h2><ol>${(piai.copy?.layers || []).map(l => `<li><h3>${escHtml(seoText(l.name, 'en'))}</h3><p>${escHtml(seoText(l.text, 'en'))}</p></li>`).join('')}</ol></div>`;
    return markup
      .replace(/(<section\b[^>]*\bid="mission"[^>]*>)([\s\S]*?)(<\/section>)/i, `$1${missionHtml}$3`)
      .replace(/(<section\b[^>]*\bid="layers"[^>]*>)([\s\S]*?)(<\/section>)/i, `$1${layersHtml}$3`);
  }
  let body = '';
  if (page.article) body = `${navLinks}<article><h1>${escHtml(seoText(page.item.title))}</h1><p>${page.item.date}</p>${articleHtml(page.article)}</article>`;
  if (page.url === '/work/') {
    const all = (piai.products || []).map(p => {
      const desc = escHtml(seoText(p.line, 'en'));
      if (p.url) return `<li><a href="${escHtml(p.url)}" rel="${relAttrFor(p.url)}" title="${escHtml(`${p.name} — ${seoText(p.line, 'en')}`)}">${escHtml(p.name)}</a> — ${desc} (${escHtml(p.host)})</li>`;
      return `<li>${escHtml(p.name)} — ${desc} (Used within πAI Lab)</li>`;
    }).join('');
    body = `${navLinks}<ul>${all}</ul>`;
  } else if (page.url === '/news/') {
    const items = (piai.news || []).map(n => {
      const t = escHtml(seoText(n.title, 'en'));
      const sum = n.summary ? `: ${escHtml(seoText(n.summary, 'en'))}` : '';
      const when = escHtml(n.date || n.venue || String(n.year));
      const head = n.page ? `<a href="${n.page}">${t}</a>` : n.url ? `<a href="${escHtml(n.url)}" rel="${relAttrFor(n.url)}">${t}</a>` : t;
      return `<li>${when} · ${head}${sum}</li>`;
    }).join('');
    body = `${navLinks}<ul>${items}</ul>`;
  } else if (page.url === '/blog/') {
    const posts = (piai.blog || []).map(b => {
      const t = escHtml(seoText(b.title, 'en'));
      const sum = escHtml(seoText(b.summary, 'en'));
      const url = b.url ? seoText(b.url, 'en') : '';
      const head = url ? `<a href="${escHtml(url)}" rel="${relAttrFor(url)}">${t}</a>` : t;
      return `<article><h2>${head}</h2><p>${sum}</p></article>`;
    }).join('');
    body = `${navLinks}${posts}`;
  } else if (page.url === '/team/') {
    const members = (piai.team || []).map(m => {
      const name = escHtml(seoText(m.name, 'en'));
      const role = escHtml(seoText(m.title || m.role, 'en'));
      const who = m.page ? `<a href="${escHtml(m.page)}">${name}</a>` : name;
      return `<li>${who} — ${role}</li>`;
    }).join('');
    const collabs = (piai.collaborators || []).map(c => {
      const name = escHtml(seoText(c.name, 'en'));
      const aff = c.affiliation ? ` — ${escHtml(seoText(c.affiliation, 'en'))}` : '';
      return `<li>${name}${aff}</li>`;
    }).join('');
    body = `${navLinks}<h2>Members</h2><ul>${members}</ul><h2>Collaborators</h2><ul>${collabs}</ul>`;
  }
  return body ? markup.replace(/<div id="page-body"><\/div>/i, `<div id="page-body"><div class="ssr-fallback">${body}</div></div>`) : markup;
}

function buildRobotsTxt() {
  return [
    '# πAI Lab (https://piailab.cn/) — Search & AI Crawler Policy',
    'User-agent: *',
    'Allow: /',
    '',
    '# AI Search & Generative Engine Crawlers (GEO)',
    'User-agent: GPTBot',
    'Allow: /',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'User-agent: ClaudeBot',
    'Allow: /',
    'User-agent: PerplexityBot',
    'Allow: /',
    'User-agent: Google-Extended',
    'Allow: /',
    'User-agent: Baiduspider',
    'Allow: /',
    'User-agent: Bytespider',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    `# LLMs.txt: ${SITE_ORIGIN}/llms.txt`,
    '',
  ].join('\n');
}

function buildSitemapXml(slugs) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];
  for (const page of [...PAGES, ...ROUTED_PAGES.map(url => ({url}))]) {
    const loc = `${SITE_ORIGIN}${page.url}`;
    const priority = page.url === '/' ? '1.0' : '0.8';
    urls.push([
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>weekly</changefreq>`,
      `    <priority>${priority}</priority>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${loc}"/>`,
      `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${loc}?lang=zh"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}"/>`,
      '  </url>',
    ].join('\n'));
  }
  for (const slug of slugs) {
    const loc = `${SITE_ORIGIN}/people/${slug}/`;
    urls.push([
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>monthly</changefreq>`,
      `    <priority>0.6</priority>`,
      '  </url>',
    ].join('\n'));
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

function buildLlmsTxt(piai, slugs) {
  const products = (piai?.products || []).map(p => p.url
    ? `- [${p.name}](${p.url}): ${seoText(p.line, 'en')}`
    : `- ${p.name} (internal): ${seoText(p.line, 'en')}`);
  const blogs = (piai?.blog || []).map(b => {
    const u = b.url ? seoText(b.url, 'en') : `${SITE_ORIGIN}/blog/`;
    return `- [${seoText(b.title, 'en')}](${u}) (${b.month}): ${seoText(b.summary, 'en')}`;
  });
  const people = (piai?.team || []).filter(m => m.page).map(m => `- [${seoText(m.name, 'en')}](${SITE_ORIGIN}${m.page}): ${seoText(m.title || m.role, 'en')}`);
  const socials = (piai?.social || []).filter(s => s.url).map(s => `- [${seoText(s.label, 'en')} (${s.handle})](${s.url})`);
  return [
    '# πAI Lab',
    '',
    `> ${seoText(piai?.ui?.['meta.home.desc'], 'en')}`,
    '',
    'πAI Lab is a scientific intelligence research laboratory founded in September 2026, part of the International Academy of Phronesis Medicine (Guangdong) and led by Fuchu He (President of the Academy, Academician of the Chinese Academy of Sciences), founded by Zaoqu Liu. Its mission is **Scaling Discovery**: constructing a coherent three-layer scientific intelligence system of Infrastructure, World Models, and Research Agents.',
    '',
    '## Main Pages',
    `- [Home](${SITE_ORIGIN}/): Mission (Scaling Discovery) and the three-layer scientific intelligence architecture`,
    `- [Work](${SITE_ORIGIN}/work/): Products built and operated by πAI Lab`,
    `- [News](${SITE_ORIGIN}/news/): Releases, articles, and papers`,
    `- [Blog](${SITE_ORIGIN}/blog/): Technical reports and research write-ups`,
    `- [Team](${SITE_ORIGIN}/team/): Founder, team members, and collaborators`,
    `- [View](${SITE_ORIGIN}/view/): Live map of where the lab's platforms are being used`,
    `- [Chinese Version](${SITE_ORIGIN}/?lang=zh): Full bilingual Chinese site`,
    `- [Full Context for LLMs](${SITE_ORIGIN}/llms-full.txt): Complete English & Chinese authoritative reference`,
    '',
    '## Products & Sub-sites',
    ...products,
    '',
    '## Technical Reports & Papers',
    ...blogs,
    '',
    '## Team Personal Pages',
    ...people,
    '',
    '## Official Accounts & Contact',
    `- Email: ${piai?.institute?.email || 'liuzaoqu@163.com'}`,
    ...socials,
    '',
  ].join('\n');
}

function buildLlmsFullTxt(piai, slugs) {
  const layers = (piai?.copy?.layers || []).map(l => `- **${seoText(l.name, 'en')} / ${seoText(l.name, 'zh')}**: ${seoText(l.text, 'en')} (${seoText(l.text, 'zh')})`);
  const products = (piai?.products || []).map(p => [
    `### ${p.name}`,
    `- URL: ${p.url || 'Internal to πAI Lab'}`,
    `- EN: ${seoText(p.line, 'en')}`,
    `- ZH: ${seoText(p.line, 'zh')}`,
  ].join('\n'));
  const news = (piai?.news || []).map(n => `- [${n.date || n.venue || n.year}] **${seoText(n.title, 'en')}** (${seoText(n.title, 'zh')})${n.summary ? ` — ${seoText(n.summary, 'en')}` : ''}${newsUrl(n) ? ` (${newsUrl(n)})` : ''}`);
  const blogs = (piai?.blog || []).map(b => [
    `### ${seoText(b.title, 'en')}`,
    `- ZH Title: ${seoText(b.title, 'zh')}`,
    `- Date: ${b.month}`,
    `- EN URL: ${b.url ? seoText(b.url, 'en') : seoText(b.status, 'en')}`,
    b.alt ? `- ZH URL: ${seoText(b.url, 'zh')}` : null,
    `- Summary (EN): ${seoText(b.summary, 'en')}`,
    `- Summary (ZH): ${seoText(b.summary, 'zh')}`,
  ].filter(Boolean).join('\n'));
  const members = (piai?.team || []).map(m => `- **${seoText(m.name, 'en')} (${seoText(m.name, 'zh')})** — ${seoText(m.title || m.role, 'en')} / ${seoText(m.title || m.role, 'zh')}${m.page ? ` · ${SITE_ORIGIN}${m.page}` : ''}`);
  const collabs = (piai?.collaborators || []).map(c => `- **${seoText(c.name, 'en')} (${seoText(c.name, 'zh')})**${c.affiliation ? ` — ${seoText(c.affiliation, 'en')} / ${seoText(c.affiliation, 'zh')}` : ''}`);
  return [
    '# πAI Lab — Complete Authoritative Reference (EN / ZH)',
    '',
    `Canonical URL: ${SITE_ORIGIN}/`,
    `Chinese URL: ${SITE_ORIGIN}/?lang=zh`,
    `Contact: ${piai?.institute?.email || 'liuzaoqu@163.com'}`,
    `Institute: ${seoText(piai?.institute?.line, 'en')} | ${seoText(piai?.institute?.line, 'zh')}`,
    '',
    '## Mission (Scaling Discovery)',
    `- EN: ${seoText(piai?.copy?.mission, 'en')}`,
    `- ZH: ${seoText(piai?.copy?.mission, 'zh')}`,
    '',
    '## Three-Layer Scientific Intelligence System',
    ...layers,
    '',
    '## Products & Sub-sites',
    ...products,
    '',
    '## Blog & Technical Write-ups',
    ...blogs,
    '',
    '## News & Papers',
    ...news,
    '',
    '## Team',
    ...members,
    '',
    '## Collaborators',
    ...collabs,
    '',
  ].join('\n');
}

function buildManifest(site) {
  const icon180 = site.records.get('assets/brand/apple-touch-icon.png')?.url;
  const iconSvg = site.records.get('assets/brand/piai-lab-favicon.svg')?.url;
  const icons = [];
  if (icon180) icons.push({src: icon180, sizes: '180x180', type: 'image/png'});
  if (iconSvg) icons.push({src: iconSvg, sizes: 'any', type: 'image/svg+xml'});
  return JSON.stringify({
    name: 'πAI Lab',
    short_name: 'πAI Lab',
    description: seoText(site.piai?.ui?.['meta.home.desc'], 'en'),
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons,
  }, null, 2) + '\n';
}

// ------------------------------------------------------------------------------------------------ stage, verify, sync
function assemble(site, stage) {
  const write = (rel, bytes) => {
    const file = path.join(stage, rel);
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, bytes);
  };
  const assets = [...site.records.values()].sort((a, b) => (a.out < b.out ? -1 : 1));
  for (const record of assets) write(record.out, record.bytes);
  for (const {page, html} of site.pageRecords) write(page.out, html);
  write('404.html', '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>πAI Lab</title><meta http-equiv="refresh" content="0; url=/"><link rel="canonical" href="/"></head><body><a href="/">πAI Lab</a></body></html>\n');
  write('THIRD_PARTY_NOTICES.txt', site.notices);
  const slugs = buildPersonalPages(posix(path.relative(repository, stage)));
  write('robots.txt', buildRobotsTxt());
  write('sitemap.xml', buildSitemapXml(slugs));
  write('llms.txt', buildLlmsTxt(site.piai, slugs));
  write('llms-full.txt', buildLlmsFullTxt(site.piai, slugs));
  write('manifest.webmanifest', buildManifest(site));
  return {assets: assets.map(r => r.out), slugs};
}

// Checks a written tree. `owned` = relative files the builder wrote (so hand-placed files in docs/ are not judged).
function verifyTree(root, owned, expectedAssets, label) {
  const errors = [];
  const bad = (where, message) => errors.push(`${label} ${where}: ${message}`);
  const exists = rel => { try { return fs.statSync(path.join(root, rel)).isFile(); } catch { return false; } };
  // assets/ is exactly the manifest
  const present = fs.existsSync(path.join(root, 'assets')) ? walk(root, 'assets') : [];
  for (const f of present) if (!expectedAssets.includes(f)) bad(f, 'leftover file in assets/ that the build did not produce');
  for (const f of expectedAssets) {
    if (!present.includes(f)) bad(f, 'missing from assets/');
    if (!HASH_RE.test(f)) bad(f, 'asset name is not content-hashed (nginx serves /assets/ as immutable)');
  }
  // the URL a file can resolve to
  const resolveUrl = (url, from) => {
    const clean = url.split(/[?#]/)[0];
    if (clean === '') return;
    let local = clean;
    if (clean.startsWith(SITE_ORIGIN)) local = clean.slice(SITE_ORIGIN.length) || '/';
    else if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(clean)) return; // external
    if (ROUTED_PAGES.includes(local)) return;
    if (!local.startsWith('/')) return bad(from, `relative URL "${url}" left in the output`);
    const file = local.endsWith('/') ? `${local.slice(1)}index.html` : local.slice(1);
    if (!exists(file)) bad(from, `"${url}" does not resolve to a file in the output`);
    else if (!local.endsWith('/') && !/\.[A-Za-z0-9]+$/.test(local)) bad(from, `"${url}" is a page URL without trailing slash`);
  };
  for (const seoFile of ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'manifest.webmanifest']) {
    if (!exists(seoFile)) bad(seoFile, 'missing required SEO/GEO file');
  }
  for (const rel of owned) {
    const ext = extOf(rel);
    const bytes = fs.readFileSync(path.join(root, rel));
    if (bytes.length === 0) bad(rel, 'empty file');
    if (!rel.startsWith('people/') && DEV_PATH.test(rel) && !/^assets\//.test(rel)) bad(rel, 'development file in the output');
    if (/(^|\/)(shots|frames)\//.test(rel) || /(^|\/)(shoot|frames)\.sh$|README-dev|pshot\.mjs|frames\.mjs/.test(rel)) bad(rel, 'development file in the output');
    // internal host names, network addresses, key files, absolute home paths (binary files too: encoder metadata can hold paths)
    const asText = ext === '.mp4' || ext === '.webp' || ext === '.jpg' || ext === '.png' || ext === '.woff2' ? bytes.toString('latin1') : bytes.toString('utf8');
    for (const [re, what] of FORBIDDEN) {
      const m = re.exec(asText);
      if (m) bad(rel, `contains ${/^[aeiou]/i.test(what) ? 'an' : 'a'} ${what} ("${m[0].slice(0, 40)}")`);
    }
    if (rel.startsWith('people/') || rel === 'THIRD_PARTY_NOTICES.txt' || !TEXT_EXT.has(ext)) continue;
    const text = bytes.toString('utf8');
    if (ext === '.html') {
      for (const m of text.matchAll(/<(?:link|a|img|source|script|video)\b[^>]*>/gi)) {
        const tagName = /^<(\w+)/.exec(m[0])[1].toLowerCase();
        const relAttr = (/\brel\s*=\s*"([^"]*)"/i.exec(m[0]) || [])[1] || '';
        for (const am of m[0].matchAll(/\b([\w:-]+)\s*=\s*"([^"]*)"/g)) {
          const fetches = (['src', 'poster', 'srcset'].includes(am[1]) && tagName !== 'a') || (tagName === 'link' && am[1] === 'href' && REMOTE_LINK_REL.test(relAttr));
          if (fetches && am[1] !== 'srcset' && isRemote(am[2])) bad(rel, `remote resource "${am[2]}" in <${tagName} ${am[1]}>`);
          if (fetches && am[1] === 'srcset') for (const part of am[2].split(',')) if (isRemote(part.trim().split(/\s+/)[0])) bad(rel, `remote resource "${part.trim()}" in <${tagName} srcset>`);
          if (['href', 'src', 'poster'].includes(am[1]) || am[1].startsWith('data-src')) resolveUrl(am[2], rel);
          if (am[1] === 'srcset') for (const part of am[2].split(',')) resolveUrl(part.trim().split(/\s+/)[0], rel);
        }
      }
      for (const m of text.matchAll(/<meta\b[^>]*(?:property|name)="(?:og:image|og:url|twitter:image)"[^>]*content="([^"]*)"/gi)) resolveUrl(m[1], rel);
      const canon = [...text.matchAll(/<link rel="canonical" href="([^"]*)"/g)];
      if (rel !== '404.html' && canon.length !== 1) bad(rel, `expected exactly one canonical link, found ${canon.length}`);
      if (PAGES.some(p => p.out === rel)) {
        const alt = [...text.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)">/g)].map(m => `${m[1]} ${m[2]}`);
        const url = SITE_ORIGIN + PAGES.find(p => p.out === rel).url;
        const want = [`en ${url}`, `zh-CN ${url}?lang=zh`, `x-default ${url}`];
        if (alt.join('|') !== want.join('|')) bad(rel, `hreflang alternates must be exactly: ${want.join(' ; ')} (found ${alt.length ? alt.join(' ; ') : 'none'})`);
        // the language contract: the first-frame script is present once, before every stylesheet, and <html lang="en"> is the default
        const at = text.indexOf(FIRST_FRAME);
        const sheet = text.search(/<link\b[^>]*\brel="stylesheet"|<style\b/i);
        if (at < 0 || text.indexOf(FIRST_FRAME, at + 1) >= 0) bad(rel, 'the language first-frame script must appear exactly once, byte for byte');
        else if (sheet >= 0 && sheet < at) bad(rel, 'the language first-frame script comes after a stylesheet');
        if (!/<html lang="en"[ >]/.test(text)) bad(rel, '<html> must carry lang="en"');
      }
    }
    if (ext === '.css') for (const m of text.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/g)) {
      if (isRemote(m[1])) bad(rel, `remote url(${m[1]}) in CSS`);
      if (!/^(?:data:|#)/.test(m[1])) resolveUrl(m[1], rel);
    }
    if (ext === '.css' && /@import\b/i.test(text)) bad(rel, '@import left in CSS');
    if (ext === '.js' || ext === '.html') {
      for (const m of text.matchAll(/\/assets\/[A-Za-z0-9_.-]+/g)) resolveUrl(m[0], rel);
      for (const m of text.matchAll(/\/people\/[a-z0-9-]+\//g)) resolveUrl(m[0], rel);
      for (const m of text.matchAll(/["'`](\/(?:work|news|blog|team)\/)(?:[?#"'`])/g)) resolveUrl(m[1], rel);
    }
    const bare = stripAbsoluteUrls(text);
    for (const m of bare.matchAll(/(?<![\w/.-])(?:assets|vendor)\/[\w.-]/g)) { bad(rel, `relative asset reference left: "${snip(bare, m.index, 10, 40)}"`); break; }
    for (const m of bare.matchAll(/(?<![\w/-])(?:index|work|news|blog|team)\.html\b/g)) { bad(rel, `.html page link left: "${snip(bare, m.index, 10, 40)}"`); break; }
    if (/\bdocument\s*\.\s*write\s*\(/.test(text)) bad(rel, 'document.write left in the output');
    const scripts = ext === '.js' ? [text] : ext === '.html' ? [...text.matchAll(/<script\b([^>]*)>([^<]+(?:<(?!\/script)[^<]*)*)<\/script>/gi)] : [];
    for (const item of scripts) {
      if (typeof item === 'string') {
        try { new vm.Script(item, {filename: rel}); } catch (error) { bad(rel, `JavaScript does not compile: ${error.message}`); }
      } else {
        const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(item[1])?.[1]?.toLowerCase();
        if (type === 'application/ld+json') {
          try { JSON.parse(item[2]); } catch (error) { bad(rel, `JSON-LD is not valid JSON: ${error.message}`); }
        } else {
          try { new vm.Script(item[2], {filename: rel}); } catch (error) { bad(rel, `JavaScript does not compile: ${error.message}`); }
        }
      }
    }
  }
  return errors;
}

// ------------------------------------------------------------------------------------------------ link-and-asset crawl
// Reads every text file of a written tree and resolves every URL it finds: HTML attributes (href, src, poster, srcset, data-*, action,
// meta og/twitter/refresh), inline and external CSS url(), and URL-looking string literals in JS (/assets/..., /people/<slug>/, page
// links, absolute and mailto: links). Internal URLs must land on a file of the tree; external ones must be on ALLOWED_EXTERNAL_HOSTS
// and are returned for printing. Personal pages (people/) are copied unchanged from client/public/people: their problems are only warnings.
function crawlTree(root, files) {
  const errors = [];
  const warnings = [];
  const external = new Map(); // url -> Set(files)
  const seen = new Set();
  const exists = rel => { try { return fs.statSync(path.join(root, rel)).isFile(); } catch { return false; } };
  const idCache = new Map();
  const idsOf = rel => {
    if (!idCache.has(rel)) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      idCache.set(rel, new Set([...text.matchAll(/\b(?:id|name)\s*=\s*["']([^"']+)["']/g)].map(m => m[1])));
    }
    return idCache.get(rel);
  };
  const hostAllowed = host => ALLOWED_EXTERNAL_HOSTS.some(h => (h.startsWith('*.') ? host.endsWith(h.slice(1)) : host === h));
  const report = (list, from, message) => { const line = `${from}: ${message}`; if (!seen.has(line)) { seen.add(line); list.push(line); } };

  function ref(raw, from, lenient) {
    const out = lenient ? warnings : errors;
    const url = String(raw).trim().replace(/&amp;/g, '&');
    if (url === '' || url.startsWith('#') || /^(?:data|blob):/i.test(url)) return;
    if (/^javascript:/i.test(url)) return report(out, from, `javascript: URL "${url.slice(0, 40)}"`);
    if (/^(?:mailto|tel):/i.test(url)) {
      if (!external.has(url)) external.set(url, new Set());
      external.get(url).add(from);
      return;
    }
    let local = null;
    if (/^(?:https?:)?\/\//i.test(url)) {
      let u;
      try { u = new URL(url.startsWith('//') ? `https:${url}` : url); } catch { return report(out, from, `cannot read URL "${url.slice(0, 60)}"`); }
      if (u.origin === SITE_ORIGIN) local = u.pathname + u.search + u.hash;
      else if (IDENTIFIER_URL.test(url)) return;
      else {
        if (!external.has(url)) external.set(url, new Set());
        external.get(url).add(from);
        if (lenient) return; // personal pages: listed, not judged
        if (!hostAllowed(u.hostname)) report(out, from, `external link to ${u.hostname} ("${url.slice(0, 70)}") is not on ALLOWED_EXTERNAL_HOSTS in build-32.mjs; if the link is intended, add the host there`);
        else if (u.protocol !== 'https:') report(out, from, `external link "${url.slice(0, 70)}" is not https`);
        return;
      }
    } else if (url.startsWith('/')) local = url;
    else if (lenient) { // a personal page's own relative file
      local = '/' + posix(path.normalize(path.join(path.dirname(from), url.split(/[?#]/)[0]))) + (url.match(/[?#].*$/) || [''])[0];
    } else return report(out, from, `relative URL "${url.slice(0, 60)}" left in the output`);
    const [, pathname, query = '', hash = ''] = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(local);
    if (ROUTED_PAGES.includes(pathname)) return;
    const file = pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : pathname.slice(1);
    if (!exists(file)) return report(out, from, `"${url.slice(0, 80)}" does not resolve to a file in the tree`);
    if (!pathname.endsWith('/') && !/\.[A-Za-z0-9]+$/.test(pathname)) report(out, from, `"${url.slice(0, 80)}" is a page URL without the trailing slash`);
    if (hash.length > 1 && file.endsWith('.html') && !file.startsWith('people/') && !['organization', 'website', 'webpage', 'blog', 'article'].includes(hash.slice(1)) && !idsOf(file).has(decodeURIComponent(hash.slice(1)))) {
      report(warnings, from, `"${url.slice(0, 80)}": no element with id "${hash.slice(1)}" in the static HTML of ${pathname} (fine only if a script creates it)`);
    }
  }

  const URL_STRING = /(["'`])((?:https?:)?\/\/[^"'`\s\\$]+|mailto:[^"'`\s\\$]+|tel:[^"'`\s\\$]+|\/(?:assets\/[^"'`\s\\$]+|people\/[a-z0-9-]+\/?[^"'`\s\\$]*|(?:work|news|blog|team)\/?[^"'`\s\\$]*)|\/(?:[?#][^"'`\s\\$]*)?)\1/g;
  const scanStrings = (text, from, lenient) => { for (const m of text.matchAll(URL_STRING)) ref(m[2], from, lenient); };
  const scanCss = (text, from, lenient) => {
    for (const m of text.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']*))\s*\)/gi)) ref(m[1] ?? m[2] ?? m[3] ?? '', from, lenient);
    scanStrings(text, from, lenient);
  };

  for (const rel of files) {
    const ext = extOf(rel);
    if (!['.html', '.css', '.js'].includes(ext)) continue;
    if (rel.startsWith('assets/three.iife-')) continue; // third-party bundle shipped byte for byte; its URLs are documentation links
    const lenient = rel.startsWith('people/');
    const text = fs.readFileSync(path.join(root, rel), 'utf8');
    if (ext === '.css') { scanCss(text, rel, lenient); continue; }
    if (ext === '.js') { scanStrings(text, rel, lenient); continue; }
    for (const tm of text.matchAll(/<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
      const tag = tm[1].toLowerCase();
      const attrs = {};
      for (const am of tm[2].matchAll(/([^\s=\/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[am[1].toLowerCase()] = am[2] ?? am[3];
      for (const [name, value] of Object.entries(attrs)) {
        if (name === 'srcset') { for (const part of value.split(',')) ref(part.trim().split(/\s+/)[0], rel, lenient); }
        else if (['href', 'src', 'poster', 'action'].includes(name) || name.startsWith('data-')) {
          if (name.startsWith('data-') && !/^(?:\/|https?:|mailto:|tel:|\/\/)|^(?:assets|vendor)\//.test(value)) continue; // data-* attributes that are not URLs
          ref(value, rel, lenient);
        } else if (name === 'content' && tag === 'meta') {
          const key = (attrs.property || attrs.name || attrs['http-equiv'] || '').toLowerCase();
          if (/^(?:og:image|og:url|twitter:image)$/.test(key)) ref(value, rel, lenient);
          else if (key === 'refresh') { const m = /url\s*=\s*(\S+)/i.exec(value); if (m) ref(m[1], rel, lenient); }
        } else if (name === 'style') scanCss(value, rel, lenient);
      }
    }
    for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) scanCss(m[1], rel, lenient);
    for (const m of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) scanStrings(m[1], rel, lenient);
    // canonical / alternate hrefs are covered by the href rule above
  }
  return {errors, warnings, external};
}

function externalReport(external) {
  const hostOf = url => (/^(?:mailto|tel):/i.test(url) ? url.split(':')[0] + ':' : new URL(url.startsWith('//') ? `https:${url}` : url).hostname);
  const site = [];
  const people = new Map(); // host -> count of links that only personal pages carry
  for (const [url, from] of [...external].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const own = [...from].filter(f => !f.startsWith('people/')).sort();
    if (own.length) site.push(`  ${url}  <- ${own.join(', ')}`);
    else people.set(hostOf(url), (people.get(hostOf(url)) || 0) + 1);
  }
  const lines = site;
  if (people.size) lines.push(`  (personal pages only, not judged: ${[...people].sort().map(([h, n]) => `${h} x${n}`).join(', ')})`);
  return {count: site.length, lines};
}

function firstLoadReport(site) {
  const lines = [];
  const rows = [];
  for (const {page, html, deps} of site.pageRecords) {
    const seen = new Set();
    const bucket = {css: 0, js: 0, other: 0};
    const deferred = new Set();
    let textGz = gzipSync(html, {level: 6}).length;
    const visit = (rel, kind) => {
      const r = site.records.get(rel);
      if (!r || seen.has(rel) || deferred.has(rel)) return;
      if (kind === 'deferred') {
        deferred.add(rel);
        for (const d of r.deps) visit(d.rel, 'deferred');
        return;
      }
      seen.add(rel);
      if (r.kind === 'css') { bucket.css += r.bytes.length; textGz += gzipSync(r.bytes, {level: 6}).length; }
      else if (r.kind === 'js') { bucket.js += r.bytes.length; textGz += gzipSync(r.bytes, {level: 6}).length; }
      else bucket.other += r.bytes.length;
      for (const d of r.deps) visit(d.rel, r.kind === 'js' ? 'deferred' : d.kind);
    };
    for (const d of deps) visit(d.rel, d.kind);
    const deferredBytes = [...deferred].reduce((n, rel) => n + site.records.get(rel).bytes.length, 0);
    rows.push({page: page.url, html: html.length, ...bucket, total: html.length + bucket.css + bucket.js + bucket.other, textGz, deferred: deferredBytes});
  }
  lines.push('  page           html      css       js     fonts+img  first-load  (text gz)   deferred (JS-loaded, video, data-src)');
  for (const r of rows) lines.push(`  ${r.page.padEnd(10)} ${[r.html, r.css, r.js, r.other, r.total, r.textGz, r.deferred].map(fmtKB).join(' ')}`);
  return lines.join('\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const {outDir, production} = resolveOutput(args);
  const srcDir = path.resolve(args.src || path.join(dir, 'version-32'));
  const site = await buildSite(srcDir);
  if (site.problems.length) {
    console.error(`\nbuild-32: ${site.problems.length} source contract violation(s); nothing was written.\n`);
    site.problems.forEach((p, i) => console.error(`  ${String(i + 1).padStart(2)}. ${p}`));
    console.error('');
    process.exit(1);
  }

  const scratch = path.join(realResolve(repository), '.build-test');
  const stage = path.join(scratch, `.stage-32-${process.pid}`);
  fs.rmSync(stage, {recursive: true, force: true});
  fs.mkdirSync(stage, {recursive: true});
  try {
    const {assets, slugs} = assemble(site, stage);
    const stageFiles = walk(stage);
    let errors = verifyTree(stage, stageFiles, assets, 'stage');
    const crawl = crawlTree(stage, stageFiles);
    errors.push(...crawl.errors.map(e => `crawl ${e}`));
    if (errors.length) {
      console.error(`\nbuild-32: self-check of the staged output failed (${errors.length}); nothing was written to ${path.relative(repository, outDir)}.\n`);
      errors.slice(0, 40).forEach((e, i) => console.error(`  ${String(i + 1).padStart(2)}. ${e}`));
      process.exitCode = 1;
      return; // not process.exit(): the finally block must remove the stage folder
    }

    // ---- publish the stage
    if (production) {
      fs.rmSync(path.join(outDir, 'assets'), {recursive: true, force: true});
      for (const rel of stageFiles) {
        const target = path.join(outDir, rel);
        fs.mkdirSync(path.dirname(target), {recursive: true});
        fs.copyFileSync(path.join(stage, rel), target);
      }
    } else {
      fs.rmSync(outDir, {recursive: true, force: true});
      fs.mkdirSync(path.dirname(outDir), {recursive: true});
      fs.renameSync(stage, outDir);
    }
    errors = verifyTree(outDir, stageFiles, assets, 'output');
    if (errors.length) {
      console.error(`\nbuild-32: self-check of ${path.relative(repository, outDir)} failed (${errors.length}).\n`);
      errors.slice(0, 40).forEach((e, i) => console.error(`  ${String(i + 1).padStart(2)}. ${e}`));
      process.exitCode = 1;
      return;
    }

    // ---- manifest
    const digest = sha(stageFiles.map(rel => `${rel} ${sha(fs.readFileSync(path.join(outDir, rel)))}`).join('\n')).slice(0, 16);
    const assetBytes = assets.reduce((n, rel) => n + fs.statSync(path.join(outDir, rel)).size, 0);
    const totalBytes = stageFiles.reduce((n, rel) => n + fs.statSync(path.join(outDir, rel)).size, 0);
    const biggest = [...assets].map(rel => [rel, fs.statSync(path.join(outDir, rel)).size]).sort((a, b) => b[1] - a[1]).slice(0, 8);
    console.log(`build-32 ${production ? 'production' : 'preview'} -> ${path.relative(repository, outDir)}`);
    console.log(`pages: ${site.pageRecords.map(r => r.page.url).join('  ')}  +404.html  +people/{${slugs.join(',')}}`);
    console.log(`files: ${stageFiles.length} written (${assets.length} hashed assets, ${fmtKB(assetBytes).trim()}; all written files ${fmtKB(totalBytes).trim()}); output digest ${digest}`);
    console.log(firstLoadReport(site));
    console.log('largest assets:');
    for (const [rel, n] of biggest) console.log(`  ${fmtKB(n)}  ${rel}`);
    if (site.warnings.length) console.log('warnings:\n  ' + site.warnings.join('\n  '));
    const ext = externalReport(crawl.external);
    console.log(`external links on the site pages (${ext.count}; every host is on ALLOWED_EXTERNAL_HOSTS, nothing is fetched from another origin at page load):\n${ext.lines.join('\n')}`);
    if (crawl.warnings.length) console.log(`crawl warnings (${crawl.warnings.length}):\n  ${crawl.warnings.join('\n  ')}`);
    console.log('self-check: ok (every URL resolves; assets/ == manifest; hreflang and first-frame script in place; no dev files, hosts, addresses, key names or home paths)');
  } finally {
    fs.rmSync(stage, {recursive: true, force: true});
    try { fs.rmdirSync(scratch); } catch { /* not empty or already gone */ }
  }
}

main().catch(error => { console.error(error.message || error); process.exit(1); });
