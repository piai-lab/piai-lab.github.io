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
    bars: function (b) {
      var max = b.max || 100, digits = b.digits || 2, unit = b.unit == null ? '%' : b.unit;
      return '<figure class="ar-fig"><div class="ar-sheet ar-bars"><p class="ar-sheet-t">' + P.html(b.title) + '</p><p class="ar-sheet-n">' + P.html(b.note) + '</p>' + b.bars.map(function (g) {
        return '<div class="ar-group"><p>' + P.html(g.label) + '</p><ul>' + g.rows.map(function (r) {
          return '<li' + (r.own ? ' class="is-own"' : '') + '><span>' + P.html(r.name) + '</span><i aria-hidden="true"><b style="width:' + (r.value / max * 100).toFixed(2) + '%"></b></i><em>' + r.value.toFixed(digits) + unit + '</em></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div>' + caption(b) + '</figure>';
    },
    stats: function (b) {
      return '<figure class="ar-fig"><div class="ar-sheet ar-stats" style="--n:' + b.stats.length + '">' + b.stats.map(function (s) { return '<div><b>' + P.html(s.n) + '</b><span>' + P.html(s.label) + '</span></div>'; }).join('') + '</div>' + caption(b) + '</figure>';
    },
    topics: function (b) {
      return '<figure class="ar-fig"><ul class="ar-topics">' + b.topics.map(function (t) { return '<li><b>' + P.html(t.t) + '</b><span>' + P.html(t.d) + '</span></li>'; }).join('') + '</ul>' + caption(b) + '</figure>';
    },
    terms: function (b) { return '<dl class="ar-terms">' + b.terms.map(function (t) { return '<div><dt>' + P.html(t.t) + '</dt><dd>' + P.html(t.d) + '</dd></div>'; }).join('') + '</dl>'; },
    table: function (b) {
      return '<figure class="ar-fig"><div class="ar-sheet"><table class="ar-table"><tbody>' + b.table.map(function (r) { return '<tr><th scope="row">' + P.html(r[0]) + '</th><td>' + P.html(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' + caption(b) + '</figure>';
    },
    steps: function (b) { return '<ol class="ar-steps">' + b.steps.map(function (s) { return '<li><b>' + P.html(s.t) + '</b><span>' + P.html(s.d) + '</span></li>'; }).join('') + '</ol>'; },
    film: function (b) { return '<figure class="ar-fig"><video data-keep src="' + P.tr(b.film) + '" poster="' + P.tr(b.poster) + '" width="1280" height="720" controls preload="none" playsinline aria-label="' + esc(P.txt(b.label)) + '"></video></figure>'; },
    people: function (b) { return '<ul class="ar-people">' + b.people.map(function (m) { return '<li><img src="' + m.photo + '" width="72" height="72" loading="lazy" decoding="async" alt=""><b>' + P.html(m.name) + '</b><span>' + P.html(m.role) + '</span></li>'; }).join('') + '</ul>'; },
    actions: function (b) { return '<div class="ar-actions">' + b.actions.map(function (a) { return '<a class="btn btn--sm' + (a.quiet ? ' btn--ceramic' : '') + '" ' + P.ext(P.tr(a.url)) + '>' + P.html(a.label) + P.icon('arrow-up-right', 16) + P.newTab() + '</a>'; }).join('') + '</div>'; },
    credits: function (b) { return '<p class="ar-credits">' + P.html(b.credits) + '</p>'; }
  };
  function block(b) { for (var k in blocks) if (b[k]) return blocks[k](b); return ''; }

  function view() {
    return '<article class="ar"><header class="ar-head wrap">' +
        '<p class="ar-meta"><a href="news.html">' + P.th('nav.news') + '</a><span>' + P.th('kind.' + item.kind) + '</span><time datetime="' + item.date + '">' + esc(P.fmtDate(item.date)) + '</time></p>' +
        '<h1>' + P.html(item.title) + '</h1></header>' +
      '<div class="ar-cover' + (art.cover.plain ? ' ar-cover--plain' : '') + '" data-anchor="card">' + img(art.cover) + '</div>' +
      '<div class="ar-body">' + art.body.map(block).join('') + '</div></article>' +
      '<div class="wrap end-link"><a class="text-link" href="news.html">' + P.th('news.back') + P.icon('arrow-right', 18) + '</a></div>';
  }
  P.view(mount, view);

  function head() {
    document.title = P.txt(item.title) + ' · ' + P.brand.name;
    document.querySelector('meta[name="description"]').setAttribute('content', P.txt(art.desc));
  }
  head(); P.onLang(head);
})();
