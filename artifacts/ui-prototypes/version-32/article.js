/* A news article on the site itself: /news/<id>/. The builder writes one page per record of articles.js and puts its id on <body data-article>;
   opened straight from the source folder, article.html?id=<id> shows the same page. */
(function () {
  var P = window.PIAI, mount = document.getElementById('page-body');
  if (!P || !mount) return;
  var esc = P.esc, id = document.body.getAttribute('data-article') || P.params.get('id');
  function byId(list) { return list.filter(function (x) { return x.id === id; })[0]; }
  var art = byId(P.articles), item = byId(P.news);
  if (!art || !item) return;

  function rich(v) {   // **emphasis** and [text](url) on top of the shared markup
    return P.html(v).replace(/π-HuB/g, '<span class="nowrap">π-HuB</span>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((https:[^)\s]+|\/news\/[\w-]+\/)\)/g, function (m, t, u) { return '<a ' + (u[0] === '/' ? 'href="' + u + '"' : P.ext(u)) + '>' + t + '</a>'; });
  }
  function caption(b) { return b.caption ? '<figcaption>' + P.html(b.caption) + '</figcaption>' : ''; }
  function img(i, lazy) { return '<img src="' + P.tr(i.src) + '" width="' + i.w + '" height="' + i.h + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async" alt="' + esc(P.txt(i.alt)) + '">'; }

  /* A bar chart: groups of rows, widths against max. */
  function value(b, v) { return v.toFixed(b.digits || 2) + (b.unit == null ? '%' : b.unit); }
  function width(b, v) { return (v / (b.max || 100) * 100).toFixed(2) + '%'; }
  function meter(b) {
    var rows = b.bars.reduce(function (n, g) { return n + g.rows.length; }, 0);
    return '<div class="ar-meter' + (rows > 6 ? ' ar-meter--dense' : '') + '"><p class="ar-sheet-t">' + P.html(b.title) + '</p><p class="ar-sheet-n">' + P.html(b.note) + '</p>' + b.bars.map(function (g) {
      return '<div class="ar-group">' + (P.tr(g.label) ? '<p>' + P.html(g.label) + '</p>' : '') + '<ul>' + g.rows.map(function (r) {
        return '<li' + (r.own ? ' class="is-own"' : '') + '><span>' + P.html(r.name) + '</span><em>' + value(b, r.value) + '</em><i aria-hidden="true"><b style="width:' + width(b, r.value) + '"></b></i></li>';
      }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }

  /* A story: the text runs past one picture that stays in view and changes with the step being read.
     On a wide screen every scene is a layer of the stage and article.css shows the one marked .is-on; on a narrow screen each step carries its own scene above its text. */
  function scene(s, all) {
    if (s.round) return '<div class="ar-eye">' + img(s.round, true) + '</div>' + meter(s.meter);
    if (s.img) return img(s.img, true);
    if (s.meter) return meter(s.meter);
    if (s.margin) return '<div class="ar-margin"><p class="ar-sheet-t">' + P.html(s.margin) + '</p><div class="ar-cols" aria-hidden="true"><i class="is-own" style="--v:' + s.yes + '%"></i><i style="--v:' + s.no + '%"></i></div><p class="ar-cols-n"><span>' + P.th('article.yes') + '</span><span>' + P.th('article.no') + '</span></p><p class="ar-say">' + P.html(s.say) + '</p></div>';
    if (s.answers) return '<div class="ar-answers"><p class="ar-sheet-t">' + P.html(s.answers) + '</p><ul>' + s.rows.map(function (r) { return '<li' + (r[2] ? ' class="is-yes"' : '') + '><span>' + P.html(r[0]) + '</span><b>' + P.html(r[1]) + '</b></li>'; }).join('') + '</ul></div>';
    return '<ul class="ar-process">' + all[0].scene.names.map(function (n, i) { return '<li class="' + (i < s.process ? 'is-done' : i === s.process ? 'is-now' : '') + '">' + '<i aria-hidden="true">' + P.icon('check', 14) + '</i><span>' + P.html(n) + '</span></li>'; }).join('') + '</ul>';
  }
  function kind(s) { return s.round ? 'round' : s.img ? 'img' : s.process != null ? 'process' : 'data'; }
  function story(steps) {
    var tabs = steps.every(function (s) { return s.scene.round; });
    return '<section class="ar-story' + (tabs || steps.some(function (s) { return s.scene.meter && s.scene.meter.bars.length > 3; }) ? ' ar-story--tall' : '') + '"><div class="ar-stage"><div class="ar-card">' +
        (tabs ? '<div class="ar-tabs">' + steps.map(function (s, i) { return '<button type="button" data-to="' + i + '" aria-pressed="' + !i + '">' + P.html(s.scene.round.label) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="ar-layers">' + steps.map(function (s, i) { return '<div class="ar-layer ar-layer--' + kind(s.scene) + (i ? '' : ' is-on') + '">' + scene(s.scene, steps) + '</div>'; }).join('') + '</div></div></div>' +
      '<div class="ar-steps">' + steps.map(function (s) {
        return '<div class="ar-step">' + (s.h ? '<h2>' + P.html(s.h) + '</h2>' : '') +
          '<div class="ar-card ar-card--inline ar-layer--' + kind(s.scene) + '">' + scene(s.scene, steps) + '</div>' +
          (s.t ? '<h3>' + P.html(s.t) + '</h3>' : '') + s.body.map(block).join('') + '</div>';
      }).join('') + '</div></section>';
  }

  var blocks = {
    p: function (b) { return '<p>' + rich(b.p) + '</p>'; },
    h: function (b) { return '<h2>' + P.html(b.h) + '</h2>'; },
    ask: function (b) { return '<p class="ar-ask">' + P.html(b.ask) + '</p>'; },
    paper: function (b) { return '<p class="ar-paper" lang="en">' + esc(b.paper) + '</p>'; },
    figure: function (b) {
      var many = b.figure.length > 1;
      return '<figure class="ar-fig' + (many ? ' ar-fig--set' : '') + '"><div class="ar-panels" style="--n:' + b.figure.length + '">' + b.figure.map(function (i) {
        return '<div class="ar-panel">' + (i.blank ? '<span class="ar-blank" aria-hidden="true"></span>' : img(i, true)) + (i.label ? '<span class="ar-label">' + P.html(i.label) + '</span>' : '') + '</div>';
      }).join('') + '</div>' + caption(b) + '</figure>';
    },
    bars: function (b) { return '<figure class="ar-fig"><div class="ar-sheet">' + meter(b) + '</div>' + caption(b) + '</figure>'; },
    stats: function (b) {
      return '<figure class="ar-fig"><div class="ar-sheet ar-stats" style="--n:' + b.stats.length + '">' + b.stats.map(function (s) { return '<div><b>' + P.html(s.n) + '</b><span>' + P.html(s.label) + '</span></div>'; }).join('') + '</div>' + caption(b) + '</figure>';
    },
    topics: function (b) {
      return '<figure class="ar-fig"><ul class="ar-topics">' + b.topics.map(function (t) { return '<li><b>' + P.html(t.t) + '</b><span>' + P.html(t.d) + '</span></li>'; }).join('') + '</ul>' + caption(b) + '</figure>';
    },
    terms: function (b) { return '<dl class="ar-terms' + (b.cols ? ' ar-terms--cols" style="--n:' + b.cols : '') + '">' + b.terms.map(function (t) { return '<div><dt>' + P.html(t.t) + '</dt><dd>' + P.html(t.d) + '</dd></div>'; }).join('') + '</dl>'; },
    table: function (b) {
      return '<figure class="ar-fig"><div class="ar-sheet"><table class="ar-table"><tbody>' + b.table.map(function (r) { return '<tr><th scope="row">' + P.html(r[0]) + '</th><td>' + P.html(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' + caption(b) + '</figure>';
    },
    story: function (b) { return story(b.story); },
    film: function (b) { return '<figure class="ar-fig"><video data-keep src="' + P.tr(b.film) + '" poster="' + P.tr(b.poster) + '" width="1280" height="720" controls preload="none" playsinline aria-label="' + esc(P.txt(b.label)) + '"></video></figure>'; },
    people: function (b) { return '<ul class="ar-people">' + b.people.map(function (m) { return '<li><img src="' + m.photo + '" width="72" height="72" loading="lazy" decoding="async" alt=""><b>' + P.html(m.name) + '</b><span>' + P.html(m.role) + '</span></li>'; }).join('') + '</ul>'; },
    actions: function (b) { return '<div class="ar-actions">' + b.actions.map(function (a) { return '<a class="btn btn--sm' + (a.quiet ? ' btn--ceramic' : '') + '" ' + P.ext(P.tr(a.url)) + '>' + P.html(a.label) + P.icon('arrow-up-right', 16) + P.newTab() + '</a>'; }).join('') + '</div>'; },
    credits: function (b) { return '<p class="ar-credits">' + P.html(b.credits) + '</p>'; }
  };
  function block(b) { for (var k in blocks) if (b[k]) return blocks[k](b); return ''; }

  function view() {
    return '<article class="ar"><header class="ar-head wrap">' +
        '<h1>' + P.html(art.title || item.title) + '</h1><p class="ar-lede">' + P.html(art.lede || item.summary) + '</p>' +
        '<p class="ar-meta"><a href="news.html">' + P.th('nav.news') + '</a><span>' + P.th('kind.' + item.kind) + '</span><time datetime="' + item.date + '">' + esc(P.fmtDate(item.date)) + '</time></p></header>' +
      (art.cover.inText ? '' : '<div class="ar-cover' + (art.cover.plain ? ' ar-cover--plain' : '') + '" data-anchor="card">' + img(art.cover) + '</div>') +
      '<div class="ar-body">' + art.body.map(block).join('') + '</div></article>' +
      '<div class="wrap end-link"><a class="text-link" href="news.html">' + P.th('news.back') + P.icon('arrow-right', 18) + '</a></div>';
  }
  P.view(mount, view);

  /* The step being read is the last one whose top has passed the middle of the window. */
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function follow() {
    each(mount.querySelectorAll('.ar-story'), function (st) {
      var now = 0;
      each(st.querySelectorAll('.ar-step'), function (s, i) { if (s.getBoundingClientRect().top < window.innerHeight * .5) now = i; });
      each(st.querySelectorAll('.ar-layer'), function (l, i) { l.classList.toggle('is-on', i === now); });
      each(st.querySelectorAll('.ar-tabs button'), function (b, i) { b.setAttribute('aria-pressed', String(i === now)); });
    });
  }
  var queued = false;
  function queue() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; follow(); }); }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  mount.addEventListener('click', function (e) {
    var b = e.target.closest('.ar-tabs button'); if (!b) return;
    var step = b.closest('.ar-story').querySelectorAll('.ar-step')[+b.getAttribute('data-to')];
    window.scrollTo({ top: window.scrollY + step.getBoundingClientRect().top - window.innerHeight * .12, behavior: P.reducedMotion ? 'instant' : 'smooth' });
  });
  follow(); P.onLang(follow);

  function head() {
    document.title = P.txt(item.title) + ' · ' + P.brand.name;
    document.querySelector('meta[name="description"]').setAttribute('content', P.txt(art.desc));
  }
  head(); P.onLang(head);
})();
