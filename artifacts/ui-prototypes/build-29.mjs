// v29 candidate: light-only site, English by default (?lang=zh for Chinese). Default: isolated preview; --production: prebuilt docs/ for both hosts.
// Adapted from build-25.mjs (same portrait plugin, fonts and notices; new entry, copy and head script).
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {buildPersonalPages} from '../../scripts/build-founder-profile.mjs';

const dir = import.meta.dirname;
const repository = path.resolve(dir, '../..');
if (process.argv.slice(2).some(arg => arg !== '--production')) throw new Error('Usage: build-29.mjs [--production]');
const production = process.argv.includes('--production');
const preview = production ? path.join(repository, 'docs') : path.join(dir, 'version-29/preview');
const assets = path.join(preview, 'assets');
const discoveryData = path.join(dir, 'discovery-data.json');
const portraitFiles = new Map();
const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 16);

// Keep the roster and original image bytes intact; only replace embedded asset URLs.
const localPortraits = {
  name: 'v29-local-portraits',
  setup(builder) {
    builder.onLoad({filter: /discovery-data\.json$/}, args => {
      if (path.resolve(args.path) !== discoveryData) return;
      const data = JSON.parse(fs.readFileSync(args.path, 'utf8'));
      for (const [key, value] of Object.entries(data.assets)) {
        const match = /^data:(image\/(?:png|webp|jpeg));base64,([\s\S]+)$/.exec(value);
        if (!match) throw new Error(`Expected an embedded portrait for ${key}`);
        const bytes = Buffer.from(match[2], 'base64');
        const extension = match[1] === 'image/jpeg' ? 'jpg' : match[1].slice(6);
        const filename = `portrait-${hash(bytes)}.${extension}`;
        portraitFiles.set(filename, bytes);
        data.assets[key] = `/assets/${filename}`;
      }
      return {contents: JSON.stringify(data), loader: 'json'};
    });
  },
};

const result = await build({
  entryPoints: [path.join(dir, 'version-29/app.tsx')],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  jsx: 'automatic',
  outdir: assets,
  entryNames: 'app',
  assetNames: '[name]-[hash]',
  publicPath: '/assets',
  alias: {'@': path.resolve(repository, 'client/src')},
  define: {'process.env.NODE_ENV': '"production"'},
  legalComments: 'inline',
  loader: {'.css': 'empty', '.svg': 'text', '.png': 'dataurl', '.webp': 'file', '.jpg': 'file', '.mp4': 'file'},
  plugins: [localPortraits],
});

// Local Latin faces from the approved base; Chinese subset regenerated for v29 copy (make-cjk-subset.mjs).
const latinFonts = fs.readFileSync(path.join(dir, 'discovery-fonts.css'), 'utf8')
  .replace(/@font-face\s*\{[^}]*font-family:\s*'Noto Sans SC'[^}]*\}/g, '');
const css = latinFonts + '\n' + [
  'version-29/cjk-fonts.css',
  'version-29/site.css',
  'version-29/hero.css',
].map(file => fs.readFileSync(path.join(dir, file), 'utf8')).join('\n');
if (/@import\s|url\(\s*["']?(?:https?:)?\/\//i.test(css)) {
  throw new Error('Site CSS must not depend on remote runtime styles or assets');
}

const script = result.outputFiles.find(file => file.path.endsWith('/app.js'));
const scriptName = production ? `app-${hash(script.contents)}.js` : 'app.js';
const styleName = production ? `site-${hash(css)}.css` : 'site.css';

const favicon = fs.readFileSync(path.join(repository, 'client/public/brand/piai-lab-favicon.svg'), 'utf8');
const description = 'πAI Lab’s mission is Scaling Discovery: to build a system in which scientific discovery iterates autonomously and advances by leaps, and to make major original discoveries at the frontier of science, especially in biomedicine';
// English by default; only ?lang=zh paints Chinese, so the first paint already carries the page's language.
const languageScript = `(function(){if(new URLSearchParams(location.search).get('lang')==='zh')document.documentElement.lang='zh-CN'})()`;
const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#ffffff">
<title>πAI Lab · Scaling Discovery</title>
<meta name="description" content="${description}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(favicon).toString('base64')}">
<script>${languageScript}</script>
<link rel="stylesheet" href="/assets/${styleName}">
</head>
<body>
<!-- πAI Lab v29. Local dependencies; see THIRD_PARTY_NOTICES.txt. -->
<div id="root"></div>
<script src="/assets/${scriptName}"></script>
</body>
</html>
`;

const notices = fs.readFileSync(path.join(dir, 'THIRD_PARTY_NOTICES.txt'));

const profileSlugs = buildPersonalPages(path.relative(repository, preview));
fs.mkdirSync(assets, {recursive: true});
for (const output of result.outputFiles) {
  fs.writeFileSync(output === script ? path.join(assets, scriptName) : output.path, output.contents);
}
for (const [filename, bytes] of portraitFiles) fs.writeFileSync(path.join(assets, filename), bytes);
fs.writeFileSync(path.join(assets, styleName), css);
fs.writeFileSync(path.join(preview, 'index.html'), html);
if (production) {
  fs.writeFileSync(path.join(preview, '404.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>πAI Lab</title><meta http-equiv="refresh" content="0; url=/"><link rel="canonical" href="/"></head><body><a href="/">πAI Lab</a></body></html>\n');
}
fs.writeFileSync(path.join(preview, 'THIRD_PARTY_NOTICES.txt'), notices);
const bytesIn = directory => fs.readdirSync(directory, {withFileTypes: true})
  .reduce((total, entry) => {
    const file = path.join(directory, entry.name);
    return total + (entry.isDirectory() ? bytesIn(file) : fs.statSync(file).size);
  }, 0);
console.log(JSON.stringify({
  mode: production ? 'production' : 'preview',
  output: path.relative(repository, preview),
  scriptName,
  styleName,
  scriptBytes: script.contents.length,
  cssBytes: Buffer.byteLength(css),
  portraitCount: portraitFiles.size,
  totalBytes: bytesIn(preview),
  profileSlugs,
}, null, 2));
