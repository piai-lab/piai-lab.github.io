// v29 (live 2026-11-28 to 2026-12-03, superseded by build-32.mjs). Light-only single-page site, English by default (?lang=zh for Chinese). Isolated preview only: --production is refused, docs/ is built by build-32.mjs.
// Adapted from build-25.mjs (same portrait plugin, fonts and notices; new entry, copy and head script).
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {buildPersonalPages} from '../../scripts/build-founder-profile.mjs';

const dir = import.meta.dirname;
const repository = path.resolve(dir, '../..');
if (process.argv.includes('--production')) { console.error('build-29.mjs is history and no longer builds docs/. Use build-32.mjs (pnpm build:site).'); process.exit(1); }
if (process.argv.slice(2).some(arg => arg !== '--production')) throw new Error('Usage: build-29.mjs [--production]');
const production = process.argv.includes('--production');
const preview = production ? path.join(repository, 'docs') : path.join(dir, 'version-29/preview');
const assets = path.join(preview, 'assets');
const discoveryData = path.join(dir, 'discovery-data.json');
const webpPortraitsDir = path.join(dir, 'version-29/media/portraits');
const webpPortraitsManifest = JSON.parse(fs.readFileSync(path.join(webpPortraitsDir, 'manifest.json'), 'utf8'));
const portraitFiles = new Map();
const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 16);

// Externalize portraits as hashed WebP/JPEG assets while keeping discovery-data.json untouched for historical builds.
const localPortraits = {
  name: 'v29-local-portraits',
  setup(builder) {
    builder.onLoad({filter: /discovery-data\.json$/}, args => {
      if (path.resolve(args.path) !== discoveryData) return;
      const data = JSON.parse(fs.readFileSync(args.path, 'utf8'));
      for (const [key, value] of Object.entries(data.assets)) {
        let bytes, extension;
        if (webpPortraitsManifest[key]) {
          bytes = fs.readFileSync(path.join(webpPortraitsDir, webpPortraitsManifest[key]));
          extension = 'webp';
        } else {
          const match = /^data:(image\/(?:png|webp|jpeg));base64,([\s\S]+)$/.exec(value);
          if (!match) throw new Error(`Expected an embedded portrait for ${key}`);
          bytes = Buffer.from(match[2], 'base64');
          extension = match[1] === 'image/jpeg' ? 'jpg' : match[1].slice(6);
        }
        const filename = `portrait-${hash(bytes)}.${extension}`;
        portraitFiles.set(filename, bytes);
        data.assets[key] = `/assets/${filename}`;
      }
      return {contents: JSON.stringify(data), loader: 'json'};
    });
  },
};

const rawCss = [
  'version-29/fonts.css',
  'version-29/site.css',
  'version-29/hero.css',
].map(file => fs.readFileSync(path.join(dir, file), 'utf8')).join('\n');
if (/@import\s|url\(\s*["']?(?:https?:)?\/\//i.test(rawCss)) {
  throw new Error('Site CSS must not depend on remote runtime styles or assets');
}

const cssEntryPlugin = {
  name: 'v29-css-entry',
  setup(builder) {
    builder.onResolve({filter: /^virtual:v29-site\.css$/}, () => ({
      path: path.join(dir, 'version-29/_virtual-site.css'),
    }));
    builder.onLoad({filter: /_virtual-site\.css$/}, () => ({
      contents: rawCss,
      loader: 'css',
      resolveDir: path.join(dir, 'version-29'),
    }));
  },
};

const result = await build({
  entryPoints: {
    app: path.join(dir, 'version-29/app.tsx'),
    site: 'virtual:v29-site.css',
  },
  bundle: true,
  write: false,
  minify: true,
  metafile: true,
  format: 'iife',
  jsx: 'automatic',
  outdir: assets,
  entryNames: '[name]',
  assetNames: '[name]-[hash]',
  publicPath: '/assets',
  alias: {'@': path.resolve(repository, 'client/src')},
  define: {'process.env.NODE_ENV': '"production"'},
  legalComments: 'inline',
  loader: {'.svg': 'text', '.png': 'dataurl', '.webp': 'file', '.jpg': 'file', '.mp4': 'file', '.woff2': 'file'},
  plugins: [localPortraits, cssEntryPlugin],
});

const norm = p => p.replace(/\\/g, '/');
const script = result.outputFiles.find(file => norm(file.path).endsWith('/app.js'));
const style = result.outputFiles.find(file => norm(file.path).endsWith('/site.css'));
const scriptName = production ? `app-${hash(script.contents)}.js` : 'app.js';
const styleName = production ? `site-${hash(style.contents)}.css` : 'site.css';

const findAssetUrl = suffix => {
  for (const [outPath, meta] of Object.entries(result.metafile.outputs)) {
    const inputs = Object.keys(meta.inputs || {}).map(norm);
    if (inputs.some(inp => inp.endsWith(suffix))) {
      return '/assets/' + path.posix.basename(norm(outPath));
    }
  }
  throw new Error(`Missing built asset for ${suffix}`);
};
const posterDesktopUrl = findAssetUrl('version-29/media/poster-desktop.jpg');
const posterMobileUrl = findAssetUrl('version-29/media/poster-mobile.jpg');
const inter600Url = findAssetUrl('version-29/fonts/inter-600-latin.woff2');
const inter500Url = findAssetUrl('version-29/fonts/inter-500-latin.woff2');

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
<link rel="preload" href="${inter600Url}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${inter500Url}" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" href="${posterDesktopUrl}" media="not all and (max-aspect-ratio: 9/10)" fetchpriority="high">
<link rel="preload" as="image" href="${posterMobileUrl}" media="(max-aspect-ratio: 9/10)" fetchpriority="high">
<link rel="stylesheet" href="/assets/${styleName}">
<script defer src="/assets/${scriptName}"></script>
</head>
<body>
<!-- πAI Lab v29. Local dependencies; see THIRD_PARTY_NOTICES.txt. -->
<div id="root"></div>
</body>
</html>
`;

const notices = fs.readFileSync(path.join(dir, 'THIRD_PARTY_NOTICES.txt'));

const profileSlugs = buildPersonalPages(path.relative(repository, preview));
fs.rmSync(assets, {recursive: true, force: true});
fs.mkdirSync(assets, {recursive: true});
for (const output of result.outputFiles) {
  const dest = output === script
    ? path.join(assets, scriptName)
    : output === style
      ? path.join(assets, styleName)
      : output.path;
  fs.writeFileSync(dest, output.contents);
}
for (const [filename, bytes] of portraitFiles) fs.writeFileSync(path.join(assets, filename), bytes);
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
  cssBytes: style.contents.length,
  portraitCount: portraitFiles.size,
  totalBytes: bytesIn(preview),
  profileSlugs,
}, null, 2));
