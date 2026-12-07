/* πAI Lab · Blog: a feed to scroll, newest first. The newest entry is the lead card (figure left, words right); the rest are list cards
   (words left, a small figure right). Phones put the figure on top. A card that opens a document is one link (the title link covers the card);
   a small link to the other language sits on top of it. An entry not yet public shows its status and is not a link. Data: PIAI.blog (content.js). */
(function () {
  'use strict';
  var P = window.PIAI, mount = document.getElementById('page-body');
  if (!P || !mount) return;
  var esc = P.esc;

  function ym(e) { return e.month || ''; }
  function nb(v) { return P.html(v).replace(/(^|>)([^<]*)/g, function (m, a, t) { return a + t.replace(/([A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)/g, '<span class="nb">$1</span>'); }); }   // a hyphenated word never breaks at its hyphen (text only, never inside a tag)
  var posts = P.blog.slice().sort(function (a, b) { return ym(a) < ym(b) ? 1 : ym(a) > ym(b) ? -1 : 0; });

  function postHtml(e, lead, anchor) {   // anchor: the page's light fields hang on the first two cards (site.css), as on Work, News and Team
    var url = P.tr(e.url), alt = P.tr(e.alt), tags = P.tr(e.tags) || [], status = P.tr(e.status);
    var title = url ? '<a class="bl-link" ' + P.ext(url) + '>' + nb(e.title) + P.newTab() + '</a>' : nb(e.title);
    var foot = '';
    if (tags.length) foot += '<ul class="bl-tags" aria-label="' + esc(P.t('blog.tags')) + '">' + tags.map(function (t) { return '<li>#' + esc(t) + '</li>'; }).join('') + '</ul>';
    if (alt) foot += '<a class="bl-alt" ' + P.ext(alt.url) + ' hreflang="' + alt.lang + '" lang="' + alt.lang + '">' + esc(alt.label) + P.icon('arrow-up-right', 14) + P.newTab() + '</a>';
    else if (status) foot += '<span class="bl-status">' + esc(status) + '</span>';
    return '<div data-reveal' + (anchor ? ' data-anchor="' + anchor + '"' : '') + '><article class="bl-post card' + (lead ? ' card--feature bl-post--lead' : '') + (url ? ' card--link' : '') + '">' +   // the reveal sits on a wrapper so it never fights the card's hover lift
      '<div class="bl-fig"><img src="' + P.tr(e.image) + '" width="' + e.imageW + '" height="' + e.imageH + '"' + (lead ? '' : ' loading="lazy"') + ' decoding="async" alt="' + esc(P.txt(e.imageAlt)) + '"></div>' +
      '<div class="bl-body">' +
        '<p class="bl-meta"><span>' + P.html(e.kind) + '</span><time datetime="' + e.month + '">' + esc(P.fmtMonth(e.month)) + '</time></p>' +
        '<h2 class="bl-title">' + title + '</h2>' +
        (e.summary ? '<p class="bl-sum">' + nb(e.summary) + '</p>' : '') +
        (foot ? '<div class="bl-foot">' + foot + '</div>' : '') +
      '</div>' +
    '</article></div>';
  }
  function view() {
    return '<div class="wrap"><div class="bl-feed">' + posts.map(function (e, i) { return postHtml(e, i === 0, i === 0 ? 'card' : i === 1 ? 'band' : ''); }).join('') + '</div>' +
      '<div class="end-link" data-reveal><a class="text-link" href="news.html">' + P.th('link.news') + P.icon('arrow-right', 18) + '</a></div></div>';
  }
  P.view(mount, view);
  if (P.reveal) P.reveal();
})();
