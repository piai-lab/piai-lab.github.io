/* πAI Lab · shared shell and helpers. Classic script, no network, works straight from the folder.
   Needs content.js first (window.PIAI). Renders the nav, the mobile menu and the footer, measures the anchors the page canvas hangs on,
   and extends window.PIAI with helpers.
   Page markup it expects:  <body data-page="home|work|news|blog|team">  <div data-shell="nav"></div> ... <div data-shell="footer"></div> */
(function () {
  var P = window.PIAI;
  if (!P) { console.error('site.js: content.js must load first'); return; }
  var doc = document, root = doc.documentElement;

  /* ------------------------------------------------ helpers (public API) */
  var mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reducedListeners = [];
  P.reducedMotion = mqReduced.matches;
  function onReducedChange(fn) { reducedListeners.push(fn); }
  (mqReduced.addEventListener ? mqReduced.addEventListener.bind(mqReduced, 'change') : mqReduced.addListener.bind(mqReduced))(function (e) {
    P.reducedMotion = e.matches; reducedListeners.forEach(function (f) { f(e.matches); });
  });
  P.onReducedChange = onReducedChange;

  P.params = new URLSearchParams(location.search);
  // ?freeze=SECONDS draws a figure at exactly that moment, once (for verification). NaN when absent.
  P.freezeAt = P.params.has('freeze') ? parseFloat(P.params.get('freeze')) : NaN;

  P.dpr = function (max) { return Math.min(window.devicePixelRatio || 1, max || 2); };
  P.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ------------------------------------------------ language
     English is the default, always. Chinese shows only when the URL carries ?lang=zh (the first-frame script in every <head> has already set <html lang>).
     No storage, no browser language. Every string lives in content.js as an {en, zh} pair; pages ask these helpers and never keep a copy.
       P.t(key, vars) / P.th(key, vars)   interface string, as plain text / as safe HTML
       P.tr(field)                        the current language's value of a record field
       P.txt(field, vars) / P.html(field, vars)   the same value as plain text / as safe HTML (⟦x⟧ runs become <span lang="en">, ⟪x⟫ runs never break)
       P.view(el, make)                   render make() into el now, and patch it in place on every language change
       P.onLang(fn)                       run fn after a language change (text and attributes are already patched) */
  P.lang = root.lang === 'zh-CN' ? 'zh' : 'en';
  var langFns = [];
  P.onLang = function (fn) { langFns.push(fn); };
  P.tr = function (v) { return v && typeof v === 'object' && !Array.isArray(v) && 'en' in v ? (v[P.lang] != null ? v[P.lang] : v.en) : v; };
  function fill(s, vars) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; }); }
  P.txt = function (v, vars) { return fill(P.tr(v), vars).replace(/[⟦⟧⟪⟫]/g, '').replace(/\n/g, ''); };   // a \n in a string is a chosen line break (P.html makes it a <br>)
  // An English run inside Chinese keeps the Han character before it and the next few after it (with their spaces), so a line never ends or starts on a lone particle.
  var HAN = '[\\u3400-\\u9fff]';
  var RUN = new RegExp('(?:(' + HAN + ') )?⟦([^⟧]*)⟧(?: (' + HAN + '{1,3}))?', 'g');
  P.html = function (v, vars) {
    return P.esc(fill(P.tr(v), vars)).replace(/\n/g, '<br>').replace(RUN, function (m, a, run, z) {
      var el = '<span lang="en">' + run + '</span>';
      return a || z ? '<span class="nowrap">' + (a ? a + ' ' : '') + el + (z ? ' ' + z : '') + '</span>' : el;
    }).replace(/⟪([^⟫]*)⟫/g, '<span class="nowrap">$1</span>');
  };
  P.t = function (key, vars) { return P.ui[key] ? P.txt(P.ui[key], vars) : key; };
  P.th = function (key, vars) { return P.ui[key] ? P.html(P.ui[key], vars) : P.esc(key); };
  P.enAttr = function () { return P.lang === 'zh' ? ' lang="en"' : ''; };   // for an element whose whole text is English (a name, a product) on a Chinese page

  /* Static markup keeps its English text as the no-script default; elements marked data-t="key" (text), data-th="key" (text with the table's markup) or data-t-attr="attr:key;attr:key" are filled from the table. */
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function retext(scope) {
    each(scope.querySelectorAll('[data-t]'), function (el) { el.textContent = P.t(el.getAttribute('data-t')); });
    each(scope.querySelectorAll('[data-th]'), function (el) { el.innerHTML = P.th(el.getAttribute('data-th')); });
    each(scope.querySelectorAll('[data-t-attr]'), function (el) {
      el.getAttribute('data-t-attr').split(';').forEach(function (pair) { var i = pair.indexOf(':'); if (i > 0) el.setAttribute(pair.slice(0, i), P.t(pair.slice(i + 1))); });
    });
  }

  /* Patch live DOM into the shape of freshly built markup without replacing nodes that are already right: text and the text-bearing attributes below are updated,
     everything else (classes, state, handlers, canvases, video) stays. An element marked data-keep keeps its children (a canvas, a film). A node whose kind differs is replaced. */
  var TEXT_ATTRS = ['alt', 'aria-label', 'title', 'href', 'lang', 'datetime', 'content', 'poster'];
  function syncAttrs(a, b) {
    TEXT_ATTRS.forEach(function (n) {
      var v = b.getAttribute(n);
      if (v == null) { if (a.hasAttribute(n)) a.removeAttribute(n); } else if (a.getAttribute(n) !== v) a.setAttribute(n, v);
    });
    if ((a.tagName === 'IMG' || a.tagName === 'VIDEO') && b.getAttribute('src') != null && a.getAttribute('src') !== b.getAttribute('src')) a.setAttribute('src', b.getAttribute('src'));   // a film per language: the new cut loads, a playing film stops
  }
  function adopt(n) {   // a node that enters the page during a language change appears settled, not animating in
    if (n.nodeType === 1) { each([n].concat(Array.prototype.slice.call(n.querySelectorAll('[data-reveal]'))), function (e) { if (e.hasAttribute('data-reveal')) { e.setAttribute('data-reveal-seen', ''); e.classList.add('is-in'); } }); }
    return n;
  }
  function patchKids(a, b) {
    var bc = Array.prototype.slice.call(b.childNodes), i, x, y;
    for (i = 0; i < bc.length; i++) {
      x = a.childNodes[i]; y = bc[i];
      if (!x) a.appendChild(adopt(y));
      else if (x.nodeType === 3 && y.nodeType === 3) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; }
      else if (x.nodeType === 1 && y.nodeType === 1 && x.tagName === y.tagName) patchEl(x, y);
      else a.replaceChild(adopt(y), x);
    }
    while (a.childNodes.length > bc.length) a.removeChild(a.lastChild);
  }
  function patchEl(a, b) { syncAttrs(a, b); if (!a.hasAttribute('data-keep')) patchKids(a, b); }
  function build(html) { var t = doc.createElement('template'); t.innerHTML = html; return t.content; }
  P.view = function (el, make) {
    el.innerHTML = make();
    P.carry(el);
    P.onLang(function () { patchKids(el, build(make())); });
  };

  /* Every internal page link carries the language: while Chinese, ?lang=zh; in English, none. (Personal pages are written with their own ?lang=.) */
  P.carry = function (scope) {
    each((scope || doc).querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href');
      if (!h || h.charAt(0) === '#' || /^[a-z][a-z0-9+.-]*:/i.test(h) || h.indexOf('/people/') === 0 || a.hasAttribute('download')) return;
      var i = h.indexOf('#'), hash = i < 0 ? '' : h.slice(i), rest = i < 0 ? h : h.slice(0, i), q = rest.indexOf('?');
      var path = q < 0 ? rest : rest.slice(0, q), parts = q < 0 ? [] : rest.slice(q + 1).split('&').filter(function (p) { return p && p.indexOf('lang=') !== 0; });
      if (P.lang === 'zh') parts.push('lang=zh');
      var next = path + (parts.length ? '?' + parts.join('&') : '') + hash;
      if (next !== h) a.setAttribute('href', next);
    });
  };

  /* Switching: the reading position is kept, the Chinese font is ready before the words change, the URL follows (replaceState), nothing reloads. */
  var fontReady = null;
  function zhFont() {
    if (!fontReady) fontReady = (doc.fonts && doc.fonts.load)
      ? Promise.race([Promise.all([doc.fonts.load('400 16px "Noto Sans SC"', '中'), doc.fonts.load('500 16px "Noto Sans SC"', '中')]), new Promise(function (r) { setTimeout(r, 900); })])
      : Promise.resolve();
    return fontReady;
  }
  function readingAnchor() {
    if ((window.scrollY || 0) < 2) return null;
    var best = null, bd = 1e9;
    each(doc.querySelectorAll('main h1, main h2, main h3, main p'), function (e) {
      var r = e.getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > window.innerHeight) return;
      var d = Math.abs(r.top - 120); if (d < bd) { bd = d; best = e; }
    });
    return best ? { el: best, top: best.getBoundingClientRect().top } : null;
  }
  var switching = false;
  P.setLang = function (lang, keepUrl) {
    if (lang === P.lang || switching) return;
    switching = true;
    (lang === 'zh' ? zhFont() : Promise.resolve()).then(function () {
      var anchor = readingAnchor();
      P.lang = lang; root.lang = lang === 'zh' ? 'zh-CN' : 'en';
      retext(doc);
      langFns.forEach(function (f) { f(lang); });
      P.carry(doc);
      if (!keepUrl) {
        var u = new URL(location.href);
        if (lang === 'zh') u.searchParams.set('lang', 'zh'); else u.searchParams.delete('lang');
        try { history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {}
      }
      if (anchor && doc.contains(anchor.el)) { var dy = anchor.el.getBoundingClientRect().top - anchor.top; if (Math.abs(dy) > 1) window.scrollTo({ top: (window.scrollY || 0) + dy, behavior: 'instant' }); }
      switching = false;
    });
  };
  doc.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.lang-switch'); if (b) P.setLang(P.lang === 'zh' ? 'en' : 'zh'); });
  window.addEventListener('popstate', function () { P.setLang(new URLSearchParams(location.search).get('lang') === 'zh' ? 'zh' : 'en', true); });

  /* Icons: 24x24, stroke 1.8, round caps (one family). */
  var ICONS = {
    'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    'qr': '<rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5z" fill="currentColor" stroke="none"/><path d="M20 14v1M14 20h1"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'check': '<path d="m6 12.5 4 4 8-9"/>',
    'close': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'play': '<path d="M8 5.2v13.6a.9.9 0 0 0 1.4.75l10.6-6.8a.9.9 0 0 0 0-1.5L9.4 4.45A.9.9 0 0 0 8 5.2z" fill="currentColor" stroke="none"/>'
  };
  P.icon = function (name, size, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + (ICONS[name] || '') + '</svg>';
  };
  P.symbolSvg = function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + P.brand.symbolViewBox + '" aria-hidden="true" focusable="false"><path d="' + P.brand.symbolPath + '"/></svg>'; };
  P.lockup = function () { return '<span class="brand-lockup"><span class="brand-symbol" aria-hidden="true">' + P.symbolSvg() + '</span><span class="brand-name">' + P.esc(P.brand.name) + '</span></span>'; };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  P.fmtDate = function (iso, short) {   // 'YYYY-MM-DD', or 'YYYY-MM' when only the month is known
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso || ''); if (!m) return '';
    if (!m[3]) return P.fmtMonth(m[1] + '-' + m[2], short);
    if (P.lang === 'zh') return m[1] + ' 年 ' + (+m[2]) + ' 月 ' + (+m[3]) + ' 日';
    return (short ? MON3 : MONTHS)[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  };
  P.fmtMonth = function (ym, short) {
    var m = /^(\d{4})-(\d{2})$/.exec(ym || ''); if (!m) return '';
    return P.lang === 'zh' ? m[1] + ' 年 ' + (+m[2]) + ' 月' : (short ? MON3 : MONTHS)[+m[2] - 1] + ' ' + m[1];
  };
  /* An external link opens in a new tab: P.ext(url) gives its attributes, P.newTab(zhOnly) goes inside it as a screen-reader note (the visible text stays the link's name).
     Own *.piailab.cn sub-sites use rel="noopener" (no noreferrer) so referral attribution and topical authority flow cleanly across the lab ecosystem;
     third-party links keep rel="noopener noreferrer". zhOnly: the page it leads to is Chinese only; an English page says so quietly, in the accessible name. */
  P.isSubsite = function (url) { return /^https:\/\/[a-z0-9-]+\.piailab\.cn(?:\/|$)/i.test(String(url || '')); };
  P.ext = function (url) { return 'href="' + P.esc(url) + '" target="_blank" rel="' + (P.isSubsite(url) ? 'noopener' : 'noopener noreferrer') + '"'; };
  P.newTab = function (zhOnly) { return '<span class="sr-only">' + P.esc(P.t(zhOnly ? 'link.newTabCn' : 'link.newTab')) + '</span>'; };
  P.productIcon = function (p, size) {   // HTML of the product icon tile
    return '<span class="app-icon' + (p.iconKind === 'tile' ? ' is-tile' : '') + '" style="--s:' + (size || 56) + 'px"><img src="' + p.icon + '" alt="" width="' + (size || 56) + '" height="' + (size || 56) + '"></span>';
  };

  /* Load a classic script once (deduped); cb(ok) fires after it has run. P.withThree(cb) loads vendor/three.iife.js on demand. */
  var scriptWaiters = {};
  P.loadScript = function (src, cb) {
    var w = scriptWaiters[src];
    if (w === true) return cb && cb(true);
    if (w === false) return cb && cb(false);
    if (w) { if (cb) w.push(cb); return; }
    w = scriptWaiters[src] = cb ? [cb] : [];
    var s = doc.createElement('script'); s.src = src;
    function fin(ok) { var q = w; scriptWaiters[src] = ok; q.forEach(function (f) { f(ok); }); }
    s.onload = function () { fin(true); }; s.onerror = function () { fin(false); };
    doc.head.appendChild(s);
  };
  P.withThree = function (cb) { if (window.THREE) return cb(true); P.loadScript('vendor/three.iife.js', cb); };

  /* Run a draw loop only while `el` is on screen, the tab is visible and motion is allowed. tick(nowMs, dtMs, secs).
     secs = seconds of running time, so write your draw as a pure function of secs. With ?freeze=S it draws one frame at S and stops.
     With reduced motion it never runs: draw your settled state yourself (check PIAI.reducedMotion at init). */
  P.animate = function (el, tick, opts) {
    opts = opts || {};
    var raf = 0, last = 0, secs = 0, vis = false, on = true, frozen = isFinite(P.freezeAt), done = false;
    function frame(t) {
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(t - last, 64) : 16; last = t; secs += dt / 1000; tick(t, dt, secs);
    }
    function sync() {
      var allowed = vis && !doc.hidden && on && !P.reducedMotion;
      if (frozen) {
        if (vis && !done) { done = true; secs = P.freezeAt; tick(performance.now(), 16, secs); }
        return;
      }
      if (allowed && !raf) { last = 0; raf = requestAnimationFrame(frame); if (opts.onStart) opts.onStart(); }
      else if (!allowed && raf) { cancelAnimationFrame(raf); raf = 0; if (opts.onStop) opts.onStop(); }
    }
    var io = new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; sync(); }, { rootMargin: opts.rootMargin || '80px' });
    io.observe(el);
    doc.addEventListener('visibilitychange', sync);
    onReducedChange(sync);
    return {
      start: function () { on = true; sync(); }, stop: function () { on = false; sync(); },
      reset: function () { secs = 0; last = 0; },
      destroy: function () { io.disconnect(); doc.removeEventListener('visibilitychange', sync); if (raf) cancelAnimationFrame(raf); raf = 0; },
      get running() { return !!raf; }, get seconds() { return secs; }
    };
  };

  /* Reveal on scroll: any [data-reveal] gets .is-in once it enters the viewport. [data-reveal-stagger] on a parent staggers its children.
     New nodes are picked up automatically (MutationObserver), so pages can render later. */
  var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  function scanReveal(scope) {
    var nodes = (scope || doc).querySelectorAll('[data-reveal]:not([data-reveal-seen])');
    Array.prototype.forEach.call(nodes, function (n) {
      n.setAttribute('data-reveal-seen', '');
      var st = n.closest('[data-reveal-stagger]');
      if (st && !n.style.getPropertyValue('--d')) { var i = Array.prototype.indexOf.call(st.children, n.closest('[data-reveal-stagger] > *') || n); n.style.setProperty('--d', Math.max(0, i) * 0.07 + 's'); }
      if (revealIO && !P.reducedMotion) revealIO.observe(n); else n.classList.add('is-in');
    });
  }
  P.reveal = scanReveal;

  /* ------------------------------------------------ anchors for the page canvas
     The atmosphere (site.css, home.css) hangs on the page's blocks: every [data-anchor="name"] block writes the height of its centre, from the top of the page,
     to --y-name on <html>; --y-end is the page's end. Measured again whenever the page changes size. */
  var anchored = {};
  function anchors() {
    var top = root.getBoundingClientRect().top, seen = {};
    Array.prototype.forEach.call(doc.querySelectorAll('[data-anchor]'), function (e) {
      var k = e.getAttribute('data-anchor'), r = e.getBoundingClientRect();
      if (seen[k] != null || !r.height) return;
      seen[k] = Math.round(r.top - top + r.height / 2);
    });
    if (seen.card != null && seen.band == null) seen.band = seen.card + 500;   // a page with one block: the second field trails it
    Object.keys(anchored).forEach(function (k) { if (seen[k] == null) { root.style.removeProperty('--y-' + k); delete anchored[k]; } });
    Object.keys(seen).forEach(function (k) { root.style.setProperty('--y-' + k, seen[k] + 'px'); anchored[k] = 1; });
    root.style.setProperty('--y-end', (doc.body.scrollHeight || root.scrollHeight) + 'px');
  }
  P.anchors = anchors;
  var anchorTimer = 0, anchorRaf = 0;
  function anchorsLater() { clearTimeout(anchorTimer); anchorTimer = setTimeout(anchors, 60); }
  function anchorsSoon() { if (!anchorRaf) anchorRaf = requestAnimationFrame(function () { anchorRaf = 0; anchors(); }); }
  window.addEventListener('load', anchors);
  window.addEventListener('resize', anchorsLater);
  if (window.ResizeObserver) new ResizeObserver(anchorsLater).observe(doc.body);

  /* ------------------------------------------------ shell */
  var page = doc.body.getAttribute('data-page') || '';

  function linkHtml(n, cls) {
    return '<a href="' + n.href + '"' + (n.id === page ? ' aria-current="page"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + P.th(n.key) + '</a>';
  }
  function switchHtml(cls) {   // the language switch names the language it leads to
    return '<button type="button" class="lang-switch' + (cls ? ' ' + cls : '') + '" lang="' + P.t('lang.code') + '" aria-label="' + P.esc(P.t('lang.label')) + '">' + P.th('lang.text') + '</button>';
  }
  function navMarkup() {
    return '<a class="skip-link" href="#main">' + P.th('nav.skip') + '</a>' +
    '<header class="site-nav" id="site-nav"><div class="nav-inner">' +
      '<a class="brand" href="index.html" aria-label="' + P.esc(P.t('nav.brand')) + '">' + P.lockup() + '</a>' +
      '<nav class="nav-links" aria-label="' + P.esc(P.t('nav.main')) + '">' + P.nav.map(function (n) { return linkHtml(n); }).join('') + '</nav>' +
      '<div class="nav-actions"><a class="nav-contact" href="#contact">' + P.th('nav.contact') + '</a>' + switchHtml() +
        '<button type="button" class="menu-btn" aria-label="' + P.esc(P.t('nav.open')) + '" aria-expanded="false" aria-controls="site-menu"><span class="menu-bars" aria-hidden="true"><i></i><i></i></span></button></div>' +
    '</div></header>' +
    '<div class="menu-scrim" data-menu-close></div>' +
    '<aside class="site-menu" id="site-menu" aria-label="' + P.esc(P.t('nav.menu')) + '" inert>' +
      '<div class="site-menu-head"><a class="brand" href="index.html" aria-label="' + P.esc(P.t('nav.brand')) + '">' + P.lockup() + '</a>' +
        '<button type="button" class="site-menu-close" aria-label="' + P.esc(P.t('nav.close')) + '" data-menu-close>' + P.icon('close', 20) + '</button></div>' +
      '<nav aria-label="' + P.esc(P.t('nav.menuNav')) + '">' + P.nav.map(function (n) { return linkHtml(n); }).join('') + '<a href="#contact" data-menu-close>' + P.th('nav.contact') + '</a></nav>' +
      '<div class="site-menu-foot">' + switchHtml('lang-switch--menu') + '</div>' +
    '</aside>';
  }

  /* Platform marks: Simple Icons (CC0), each in its own brand colour */
  var BRAND = {"wechat": {"c": "#07C160", "d": "M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"}, "xiaohongshu": {"c": "#FF2442", "d": "M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"}, "x": {"c": "#000000", "d": "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"}, "github": {"c": "#181717", "d": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"}};
  function brandMark(id) {
    var b = BRAND[id]; if (!b) return '';
    var open = '<svg class="social-mark" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">';
    if (id === 'xiaohongshu') return open + '<rect width="24" height="24" rx="6" fill="' + b.c + '"/><path fill="#fff" transform="translate(3.6 3.6) scale(.7)" d="' + b.d + '"/></svg>';
    return open + '<path fill="' + b.c + '" d="' + b.d + '"/></svg>';
  }
  var S = P.social, I = P.institute;
  function socialBar() {
    return '<ul class="social-bar" aria-label="' + P.esc(P.t('foot.social')) + '">' + S.map(function (s) {
        var label = P.txt(s.label);
        var text = brandMark(s.id) + '<span class="social-text"><b>' + P.esc(label) + '</b><span class="h">' + P.esc(s.handle) + '</span></span>';
        if (!s.qr) {
          return '<li><a class="social-cell" ' + P.ext(s.url) + '>' + text + P.icon('arrow-up-right', 16) + P.newTab() + '</a></li>';
        }
        var pop = '<span class="social-pop" role="tooltip" id="pop-' + s.id + '"><img src="' + s.qr + '" width="148" height="148" alt="' + P.esc(P.txt(s.qrAlt)) + '" loading="lazy" decoding="async"><em>' + P.th('foot.scan') + '</em></span>';
        var cell = s.url
          ? '<a class="social-cell" ' + P.ext(s.url) + ' aria-describedby="pop-' + s.id + '">' + text + P.icon('qr', 18) + P.newTab() + '</a>'
          : '<button type="button" class="social-cell" aria-expanded="false" aria-controls="pop-' + s.id + '" aria-label="' + P.esc(P.t('foot.qr', { name: label, handle: s.handle })) + '">' + text + P.icon('qr', 18) + '</button>';
        return '<li class="has-qr">' + cell + pop + '</li>';
      }).join('') + '</ul>';
  }
  /* The social accounts are on the home page only */
  function footMarkup() {
    return '<footer class="site-footer" id="contact"><div class="wrap">' +
      (doc.body.getAttribute('data-page') === 'home' ? socialBar() : '') +
      '<div class="foot-meta">' +
        '<div class="foot-brand">' + P.lockup() + '<span>© 2026 ' + P.esc(I.name) + '</span></div>' +
        '<a class="foot-icp" ' + P.ext(I.icp.url) + ' lang="zh-CN">' + I.icp.number + P.newTab() + '</a>' +
        '<a class="foot-mail" href="mailto:' + I.email + '">' + I.email + '</a>' +
      '</div>' +
    '</div></footer>';
  }

  /* Social QR: hover and keyboard focus are pure CSS; a tap on a QR-only cell toggles it */
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button.social-cell');
    doc.querySelectorAll('.social-bar li.is-open').forEach(function (li) {
      if (!btn || li !== btn.parentNode) { li.classList.remove('is-open'); var b = li.querySelector('button'); if (b) b.setAttribute('aria-expanded', 'false'); }
    });
    if (btn) { var on = btn.parentNode.classList.toggle('is-open'); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); if (!on) btn.blur(); }
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    doc.querySelectorAll('.social-bar li.is-open').forEach(function (li) { li.classList.remove('is-open'); });
    var a = doc.activeElement; if (a && a.classList && a.classList.contains('social-cell')) a.blur();
  });

  /* The shell is built from the language table like every page, and patched in place when the language changes. */
  var shell = [];
  function mount(name, make, where) {
    var slot = doc.querySelector('[data-shell="' + name + '"]'), frag = build(make()), nodes = Array.prototype.slice.call(frag.childNodes);
    if (slot) { slot.replaceWith(frag); }
    else if (where === 'start') { doc.body.insertBefore(frag, doc.body.firstChild); }
    else { doc.body.appendChild(frag); }
    shell.push({ nodes: nodes, make: make });
  }
  mount('nav', navMarkup, 'start');
  mount('footer', footMarkup, 'end');
  P.onLang(function () {
    shell.forEach(function (sh) {
      Array.prototype.slice.call(build(sh.make()).childNodes).forEach(function (f, i) { var n = sh.nodes[i]; if (n && n.nodeType === 1 && f.nodeType === 1 && n.tagName === f.tagName) patchEl(n, f); });
    });
    syncMenuLabel();
  });
  retext(doc); P.carry(doc);

  /* nav: scrolled state */
  var nav = doc.getElementById('site-nav');
  function onScroll() { nav.classList.toggle('is-scrolled', (window.scrollY || 0) > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var btn = doc.querySelector('.menu-btn'), menu = doc.getElementById('site-menu');
  function syncMenuLabel() { btn.setAttribute('aria-label', P.t(root.classList.contains('is-menu-open') ? 'nav.close' : 'nav.open')); }
  function setMenu(open) {
    root.classList.toggle('is-menu-open', open); doc.body.classList.toggle('is-locked', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false'); syncMenuLabel();
    if (open) { menu.removeAttribute('inert'); var f = menu.querySelector('nav a'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60); }
    else { menu.setAttribute('inert', ''); }
  }
  btn.addEventListener('click', function () { var open = !root.classList.contains('is-menu-open'); setMenu(open); if (!open) btn.focus(); });
  doc.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-menu-close]'); if (c) { setMenu(false); if (c.classList.contains('site-menu-close') || c.classList.contains('menu-scrim')) btn.focus(); }
  });
  doc.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-menu-open')) return;
    if (e.key === 'Escape') { setMenu(false); btn.focus(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(menu.querySelectorAll('a,button')); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && root.classList.contains('is-menu-open')) setMenu(false); });

  /* page to page: fade out briefly on an internal link, fade in on arrival (css). Safari/Chrome back-forward restores the page, so undo on pageshow. */
  window.addEventListener('pageshow', function () { doc.body.classList.remove('is-leaving'); });
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    var h = a.getAttribute('href');
    if (!/^(\.\/|\/)?(news\/)?[\w-]*(\.html|\/)?(\?[^#]*)?(#.*)?$/.test(h) || !h.split(/[?#]/)[0] || /^#/.test(h) || P.reducedMotion) return;
    var to = new URL(a.href, location.href), cur = location.pathname;
    if (to.origin !== location.origin || to.pathname === cur || to.pathname.indexOf('/people/') === 0) return;
    e.preventDefault(); doc.body.classList.add('is-leaving');
    setTimeout(function () { location.href = a.href; }, 190);
  });

  /* reveal */
  scanReveal(); anchors();
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { scanReveal(); anchorsSoon(); break; } });
    mo.observe(doc.body, { childList: true, subtree: true });
  }
})();
