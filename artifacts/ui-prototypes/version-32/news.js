/* News page: one unified list (window.PIAI.news), newest first, grouped by year, with a type filter.
   Items with an image render as feature cards, the rest as rows, so the page keeps working as it grows. */
(function () {
  var P = window.PIAI, mount = document.getElementById('page-body');
  if (!P || !mount) return;
  var esc = P.esc;
  var FILTERS = ['all', 'release', 'article', 'paper'];   // keys; the words are in the language table
  var FILTER_KEY = { all: 'news.all', release: 'news.releases', article: 'news.articles', paper: 'news.papers' };
  var HASH = { release: 'releases', article: 'articles', paper: 'papers' };   // language-neutral #fragments
  function go(it) { return it.page ? 'href="' + it.page + '"' : it.url ? P.ext(it.url) : ''; }   // an article on this site, or a page elsewhere
  function product(it) { return it.product ? P.products.filter(function (p) { return p.id === it.product; })[0] : null; }

  /* newest first: dated items by date, undated ones keep their order after the dated items of the same year */
  var items = P.news.map(function (n, i) { return { n: n, i: i }; }).sort(function (a, b) {
    if (a.n.year !== b.n.year) return b.n.year - a.n.year;
    if (!!a.n.date !== !!b.n.date) return a.n.date ? -1 : 1;
    if (a.n.date && b.n.date && a.n.date !== b.n.date) return a.n.date < b.n.date ? 1 : -1;
    return a.i - b.i;
  }).map(function (x) { return x.n; });

  /* ---------- feature card ---------- */
  var openFilms = {};   // film id -> true while the film replaces the figure
  function playInner(id) { var open = !!openFilms[id]; return '<span class="nf-ico">' + P.icon(open ? 'close' : 'play', open ? 16 : 14) + '</span><span>' + P.th(open ? 'news.filmBack' : 'news.film') + '</span>'; }
  function featureHtml(it, first, flip) {
    var p = product(it), lead = !!it.featured, film = it.film, fid = 'film-' + it.id, actions = '', alt = P.txt(it.imageAlt), src = P.tr(it.image);
    if (go(it)) actions += '<a class="btn btn--sm" ' + go(it) + '>' + P.html(it.urlLabel || P.ui[it.page ? 'news.read' : 'news.more']) + (it.page ? P.icon('arrow-right', 16) : P.icon('arrow-up-right', 16) + P.newTab(it.zhOnly)) + '</a>';
    if (film) actions += '<button type="button" class="btn btn--sm btn--ceramic nf-play" aria-expanded="' + !!openFilms[fid] + '" aria-controls="' + fid + '">' + playInner(fid) + '<i class="nf-dur">' + P.html(film.duration) + '</i></button>';
    return '<article class="card card--feature nf' + (it.photo ? ' nf--photo' : lead ? ' nf--bleed' : ' nf--figure') + (flip ? ' nf--flip' : '') + '" data-kind="' + it.kind + '" data-item' + (first ? ' data-anchor="card"' : '') + '>' +
      '<div class="nf-copy">' +
        (p ? '<span class="nf-icon">' + P.productIcon(p, 44) + '</span>' : '') +
        '<p class="nf-meta"><span>' + P.th('kind.' + it.kind) + '</span><time' + (it.date ? ' datetime="' + it.date + '"' : '') + '>' + esc(P.fmtDate(it.date)) + '</time></p>' +
        '<h3 class="nf-title">' + P.html(it.title) + '</h3>' +
        (it.summary ? '<p class="nf-sum">' + P.html(it.summary) + '</p>' : '') +
        (actions ? '<div class="nf-actions' + (film ? ' nf-actions--stack' : '') + '">' + actions + '</div>' : '') +
      '</div>' +
      '<div class="nf-art"><div class="nf-fig">' + (go(it) ? '<a ' + go(it) + ' tabindex="-1" aria-hidden="true">' : '<span>') + '<img src="' + src + '" width="' + it.imageW + '" height="' + it.imageH + '"' + (first ? '' : ' loading="lazy"') + ' decoding="async" alt="' + esc(alt) + '">' + (go(it) ? '</a>' : '</span>') + '</div>' +
        (film ? '<video class="nf-video" data-keep id="' + fid + '" src="' + P.tr(film.src) + '" controls preload="none" playsinline poster="' + src + '" aria-label="' + esc(P.txt(film.label)) + '"></video>' : '') +
      '</div>' +
    '</article>';
  }

  /* ---------- row ---------- */
  function rowHtml(it) {
    var p = product(it), link = !!it.url;
    var when = it.date ? P.fmtDate(it.date, true) : (it.venue || '');
    var inner =
      '<span class="nr-meta"><b>' + P.th('kind.' + it.kind) + '</b><span' + (it.date ? '' : ' lang="en"') + '>' + esc(when) + '</span></span>' +
      '<span class="nr-body"><span class="nr-title">' + (p ? '<span class="nr-icon">' + P.productIcon(p, 26) + '</span>' : '') + '<span>' + P.html(it.title) + '</span></span>' +
        (it.summary ? '<span class="nr-sum">' + P.html(it.summary) + '</span>' : '') + '</span>' +
      '<span class="nr-go">' + (link ? P.icon('arrow-up-right', 18) : '') + '</span>';
    if (link) return '<a class="nr nr--link row-link" data-kind="' + it.kind + '" data-item ' + P.ext(it.url) + '>' + inner + P.newTab(it.zhOnly) + '</a>';
    return '<div class="nr" data-kind="' + it.kind + '" data-item>' + inner + '</div>';
  }

  /* ---------- build ---------- */
  var current = null, shown = 0;
  function statusText() { return P.t(shown === 1 ? 'news.item' : 'news.items', { n: shown }) + (current && current !== 'all' ? ' · ' + P.t(FILTER_KEY[current]).toLowerCase() : ''); }
  function view() {
    var html = '', year = null, block = null, bandSet = false, featCount = 0;
    function closeBlock() { if (block) { html += '</div>'; block = null; } }
    items.forEach(function (it) {
      if (it.year !== year) { closeBlock(); if (year !== null) html += '</section>'; year = it.year; html += '<section class="n-year" data-year><h2 class="group-h"><span>' + it.year + '</span></h2>'; }
      var t = it.image ? 'feats' : 'rows';
      if (t !== block) { closeBlock(); block = t; html += '<div class="' + (t === 'feats' ? 'n-feats' : 'n-rows') + '" data-block' + (t === 'rows' && !bandSet ? ' data-anchor="band"' : '') + '>'; bandSet = bandSet || t === 'rows'; }
      if (it.image) { html += featureHtml(it, featCount === 0, (featCount % 2) === 1); featCount++; } else html += rowHtml(it);
    });
    closeBlock(); if (year !== null) html += '</section>';
    return '<div class="wrap n-wrap">' +
      '<div class="n-bar"><div class="n-scroll"><div class="filters" role="group" aria-label="' + esc(P.t('news.filter')) + '">' +
        FILTERS.map(function (k) { return '<button type="button" class="filter" data-f="' + k + '" aria-pressed="' + (k === (current || 'all')) + '">' + P.th(FILTER_KEY[k]) + '</button>'; }).join('') +
      '</div></div><p class="n-status" id="n-status" role="status" aria-live="polite">' + esc(statusText()) + '</p></div>' +
      '<div class="n-list" id="n-list">' + html + '</div>' +
      '<p class="n-empty" id="n-empty" hidden>' + P.th('news.empty') + '</p>' +
    '</div>';
  }
  P.view(mount, view);

  /* ---------- filter ---------- */
  var list = document.getElementById('n-list'), status = document.getElementById('n-status'), empty = document.getElementById('n-empty');
  var buttons = Array.prototype.slice.call(mount.querySelectorAll('.filter'));
  var nodes = Array.prototype.slice.call(list.querySelectorAll('[data-item]'));
  var hashKey = {}; Object.keys(HASH).forEach(function (k) { hashKey[HASH[k]] = k; });
  function keyOf(h) { h = (h || '').replace('#', '').toLowerCase(); return hashKey[h] || (FILTERS.indexOf(h) > -1 ? h : 'all'); }

  function apply(key, fromUser) {
    if (key === current) return;
    current = key; shown = 0;
    var enter = 0;
    nodes.forEach(function (n) {
      var on = key === 'all' || n.getAttribute('data-kind') === key, was = !n.hidden;
      n.hidden = !on; n.classList.remove('is-enter'); n.style.removeProperty('--e');
      if (on) { shown++; if (fromUser && !was) { n.style.setProperty('--e', (enter++ * 0.06) + 's'); void n.offsetWidth; n.classList.add('is-enter'); } }
    });
    Array.prototype.forEach.call(list.querySelectorAll('[data-block]'), function (b) {
      var vis = Array.prototype.filter.call(b.children, function (c) { return !c.hidden; });
      b.hidden = !vis.length;
      Array.prototype.forEach.call(b.children, function (c) { c.classList.toggle('is-first', vis[0] === c); });
    });
    Array.prototype.forEach.call(list.querySelectorAll('[data-year]'), function (s) { s.hidden = !s.querySelector('[data-item]:not([hidden])'); });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === key)); });
    status.textContent = statusText();
    empty.hidden = shown > 0;
    if (fromUser) { try { history.replaceState(null, '', location.pathname + location.search + (key === 'all' ? '' : '#' + HASH[key])); } catch (e) {} }
  }
  buttons.forEach(function (b, i) {
    b.addEventListener('click', function () {
      apply(b.getAttribute('data-f'), true);
      var sc = b.closest('.n-scroll'); if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollTo({ left: b.offsetLeft - (sc.clientWidth - b.offsetWidth) / 2, behavior: P.reducedMotion ? 'auto' : 'smooth' });
    });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); var t = buttons[(i + d + buttons.length) % buttons.length]; t.focus(); t.click();
    });
  });
  apply(keyOf(location.hash), false);
  window.addEventListener('hashchange', function () { apply(keyOf(location.hash), true); });

  /* ---------- launch film: the figure and the film share one slot. The film starts only on the reader's own click, never by itself. ---------- */
  mount.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.nf-play'); if (!btn) return;
    var id = btn.getAttribute('aria-controls'), card = btn.closest('.nf'), video = document.getElementById(id), open = !openFilms[id];
    openFilms[id] = open;
    btn.setAttribute('aria-expanded', String(open)); card.classList.toggle('is-film', open);
    btn.innerHTML = playInner(id) + btn.querySelector('.nf-dur').outerHTML;
    if (open) { var r = video.play(); if (r && r.catch) r.catch(function () {}); }
    else video.pause();
  });
})();
