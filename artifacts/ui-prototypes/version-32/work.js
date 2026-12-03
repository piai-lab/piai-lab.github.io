/* Work page: products from window.PIAI.products. Groups are derived from the data (live product with a public page / used inside the lab),
   so the list can grow to dozens without touching the layout. */
(function () {
  var P = window.PIAI, mount = document.getElementById('page-body');
  if (!P || !mount) return;
  var esc = P.esc;
  var all = P.products.slice();
  var featured = all[0];
  var live = all.slice(1).filter(function (p) { return p.url; });
  var inside = all.filter(function (p) { return !p.url; });

  function featureHtml(p) {
    return '<section class="wrap w-sec" aria-label="' + esc(p.name) + '">' +
      '<article class="card card--feature wf" data-reveal data-anchor="card">' +
        '<div class="wf-copy">' +
          '<h2 class="wf-name"' + P.enAttr() + '>' + esc(p.name) + '</h2>' +
          '<p class="wf-line">' + P.html(p.line) + '</p>' +
          '<div class="wf-actions"><a class="btn" ' + P.ext(p.url) + '>' + P.html(P.ui['work.open'], { name: p.name }) + P.icon('arrow-up-right', 17) + P.newTab() + '</a><span class="wf-host">' + esc(p.host) + '</span></div>' +
        '</div>' +
        '<div class="wf-art" aria-hidden="true"><span class="wf-halo"></span><img class="wf-logo" src="' + (p.iconFlat || p.icon) + '" alt="" width="260" height="260"></div>' +
      '</article></section>';
  }

  function cardHtml(p) {
    return '<a class="card wp" ' + P.ext(p.url) + '>' +
      '<span class="wp-top">' + P.productIcon(p, 52) + '<span class="wp-go">' + P.icon('arrow-up-right', 18) + '</span></span>' +
      '<h3 class="wp-name"' + P.enAttr() + '>' + esc(p.name) + '</h3>' +
      '<p class="wp-line">' + P.html(p.line) + '</p>' +
      '<span class="wp-host">' + esc(p.host) + '</span>' + P.newTab() + '</a>';
  }

  function rowHtml(p) {
    return '<div class="wp-row">' + P.productIcon(p, 48) +
      '<div class="wp-row-text"><h3 class="wp-name"><span' + P.enAttr() + '>' + esc(p.name) + '</span><span class="wp-row-note">' + P.th('work.used', { name: P.brand.name }) + '</span></h3><p class="wp-line">' + P.html(p.line) + '</p></div></div>';
  }

  function view() {
    var html = featureHtml(featured);
    if (live.length) {
      html += '<section class="wrap w-sec" aria-labelledby="w-live"><h2 class="sec-h" id="w-live">' + P.th('work.more') + '</h2>' +
        '<div class="wp-grid" data-reveal-stagger data-anchor="band">' + live.map(function (p) { return '<div data-reveal>' + cardHtml(p) + '</div>'; }).join('') + '</div></section>';
    }
    if (inside.length) {
      html += '<section class="wrap w-sec" aria-labelledby="w-inside"><h2 class="sec-h" id="w-inside">' + P.th('work.inside') + '</h2>' +
        '<div class="wp-stack" data-reveal-stagger>' + inside.map(function (p) { return '<div data-reveal>' + rowHtml(p) + '</div>'; }).join('') + '</div></section>';
    }
    return html + '<div class="wrap end-link" data-reveal><a class="text-link" href="news.html">' + P.th('link.news') + P.icon('arrow-right', 18) + '</a></div>';
  }
  P.view(mount, view);

  /* pause the float while the art is off screen */
  var art = mount.querySelector('.wf-art');
  if (art && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { art.classList.toggle('is-paused', !es[es.length - 1].isIntersecting); }).observe(art);
  }
})();
