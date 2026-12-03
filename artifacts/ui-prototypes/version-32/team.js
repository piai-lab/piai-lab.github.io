/* πAI Lab · Team page. Classic script; needs content.js and site.js first. Renders #page-body from window.PIAI. */
(function () {
  var P = window.PIAI;
  var mount = document.getElementById('page-body');
  if (!P || !mount) return;
  var esc = P.esc;
  function personal(m) { return esc(m.page) + '?lang=' + P.lang + '&amp;theme=light'; }   // the person's own page on this site, in the same tab, in the reader's language

  /* ---------- Framing ----------
     The member portraits differ in head size and position. Each person has three measurements, read off the source photo
     (fractions of the image): e = eye line height, d = eye-to-mouth distance, x = face centre. frame() picks a window of the photo
     so that the eye-to-mouth distance and the eye line come out the same in every tile. It only crops and shifts, never retouches.
     Headroom above the photo is allowed (up to .05) because every backdrop is the same flat ivory as the tile. */
  var FACE = {
    'ronghao-chen':   { e: .325, d: .110, x: .54 },
    'yushuai-wu':     { e: .375, d: .120, x: .51 },
    'jingkuan-yang':  { e: .280, d: .125, x: .52 },
    'zhihao-xu':      { e: .335, d: .098, x: .51 },
    'mingyang-yan':   { e: .300, d: .098, x: .53 },
    'qiuran-ren':     { e: .304, d: .128, x: .52 },
    'wenjun-li':      { e: .322, d: .094, x: .49 },
    'rongfeng-zheng': { e: .358, d: .115, x: .50 },
    'kezhao-lai':     { e: .358, d: .142, x: .50 }
  };
  var IMG_AR = 1.25;                       // source height / width (all member portraits are 4:5)
  function frame(f, a, targetD, targetE) {   // a = tile height / tile width
    var u = Math.min(1, f.d * IMG_AR / (a * targetD));        // window width, in image widths
    var h = u * a / IMG_AR;                                     // window height, in image heights
    var left = Math.max(0, Math.min(1 - u, f.x - u / 2));
    var top = Math.max(-.05, Math.min(1 - h, f.e - targetE * h));
    return { w: 100 / u, l: -left / u * 100, t: -top / h * 100 };
  }
  function framedImg(f, src, alt, lazy) {
    var A = frame(f, 1.25, .125, .36), B = frame(f, 1, .2, .42);   // A: portrait tile, B: round thumbnail on phones
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async" style="' +
      '--w:' + A.w.toFixed(2) + '%;--l:' + A.l.toFixed(2) + '%;--t:' + A.t.toFixed(2) + '%;' +
      '--w2:' + B.w.toFixed(2) + '%;--l2:' + B.l.toFixed(2) + '%;--t2:' + B.t.toFixed(2) + '%">';
  }

  /* Collaborator portraits come with mismatched backgrounds, sizes and framing. Each is cropped to a round face window:
     cx, cy = face centre as a fraction of the source image, w = shown width as a fraction of the source width, ar = source height / width. */
  var CROP = {
    'guangyu-cao': { ar: 1.40, cx: .50, cy: .36, w: 1.0 },
    'huacan-wang': { ar: 1.44, cx: .50, cy: .41, w: 1.0 },
    'jingping-liu': { ar: 1.333, cx: .485, cy: .21, w: .40 },
    'shuo-zhang': { ar: 1.333, cx: .50, cy: .375, w: .90 },
    'tingyu-wu': { ar: 1.0, cx: .50, cy: .45, w: .90 },
    'yifan-zhou': { ar: 1.442, cx: .51, cy: .31, w: .8 }
  };
  function faceImg(c, src) {
    var cy = Math.max(c.w / c.ar / 2, Math.min(1 - c.w / c.ar / 2, c.cy));
    var cx = Math.max(c.w / 2, Math.min(1 - c.w / 2, c.cx));
    var left = (.5 - cx / c.w) * 100, top = (.5 - cy * c.ar / c.w) * 100, width = 100 / c.w;
    return '<img src="' + esc(src) + '" alt="" loading="lazy" decoding="async" style="width:' + width.toFixed(2) + '%;left:' + left.toFixed(2) + '%;top:' + top.toFixed(2) + '%">';
  }

  var lead = P.team.filter(function (m) { return m.lead; })[0];
  var members = P.team.filter(function (m) { return !m.lead; });
  var arrow = P.icon('arrow-up-right', 13);
  function alias(m, cls) { return P.lang === 'zh' ? '<span class="' + cls + '" lang="en">' + esc(m.name.en) + '</span>' : ''; }   // the English name, small, under the Chinese one
  function portrait(m) { return P.t('team.portrait', { name: P.txt(m.name) }); }

  function view() {
    var html = '';

    /* 1. Founder & Lead: portrait flush to the card edge, words beside it */
    if (lead) {
      html +=
      '<section class="tm-section tm-section--lead" aria-labelledby="tm-lead-name"><div class="tm-narrow">' +
        '<article class="tm-feature card card--feature" data-reveal data-anchor="card">' +
          '<figure class="tm-feature-photo"><img src="' + esc(lead.photo) + '" alt="' + esc(portrait(lead)) + '" width="900" height="1125" decoding="async"></figure>' +
          '<div class="tm-feature-body">' +
            '<p class="tm-eyebrow tm-in" style="--i:1">' + P.html(lead.role) + '</p>' +
            '<h2 class="tm-feature-name tm-in" style="--i:2" id="tm-lead-name">' + P.html(lead.name) + '</h2>' +
            alias(lead, 'tm-feature-alias tm-in') +
            '<p class="tm-feature-title tm-in" style="--i:3">' + P.html(lead.title) + '</p>' +
            '<p class="t-calm tm-feature-bio tm-in" style="--i:4">' + P.th('team.bio') + '</p>' +
            (lead.page ? '<a class="text-link is-out tm-feature-link tm-in" style="--i:5" href="' + personal(lead) + '">' + P.th('team.personal') + ' ' + P.icon('arrow-up-right', 16) + '</a>' : '') +
          '</div>' +
        '</article>' +
      '</div></section>';
    }

    /* 2. Members: one even grid, one tile size, one eye line */
    html +=
    '<section class="tm-section" aria-labelledby="tm-members"><div class="tm-narrow">' +
      '<h2 class="sec-h" id="tm-members" data-reveal>' + P.th('team.members') + '</h2>' +
      '<ul class="tm-grid" data-anchor="band">' + members.map(function (m, i) {
        var f = FACE[m.id], alt = portrait(m);
        var photo = f ? framedImg(f, m.photo, alt, true)
                      : '<img src="' + esc(m.photo) + '" alt="' + esc(alt) + '" loading="lazy" style="--w:100%;--l:0%;--t:0%;--w2:100%;--l2:0%;--t2:0%">';
        var role = m.role ? P.txt(m.role) : '';
        var inner =
          '<span class="tm-photo">' + photo + '</span>' +
          '<span class="tm-text"><span class="tm-person"><span class="tm-name">' + P.html(m.name) + (m.page ? '<span class="tm-go">' + arrow + '</span>' : '') + '</span>' + alias(m, 'tm-alias') + '</span>' +
          '<span class="tm-position">' + esc(role) + '</span></span>';
        var label = [P.txt(m.name), role, P.t('team.personal').toLowerCase()].filter(Boolean).join(P.t('list.sep'));
        var tag = m.page ? '<a class="tm-card is-link" href="' + personal(m) + '" aria-label="' + esc(label) + '">' : '<div class="tm-card">';
        return '<li class="tm-item" data-reveal style="--d:' + ((i % 3) * .09).toFixed(2) + 's">' + tag + inner + (m.page ? '</a>' : '</div>') + '</li>';
      }).join('') + '</ul>' +
    '</div></section>';

    /* 3. Collaborators: smaller, calmer, set apart */
    html +=
    '<section class="tm-section tm-section--collab" aria-labelledby="tm-collab"><div class="tm-narrow">' +
      '<h2 class="sec-h" id="tm-collab" data-reveal>' + P.th('team.collab') + '</h2>' +
      '<ul class="tm-collab">' + P.collaborators.map(function (c, i) {
        var crop = CROP[c.id];
        return '<li class="tm-collab-item' + (c.affiliation ? '' : ' is-solo') + '" data-reveal style="--d:' + ((i % 3) * .07).toFixed(2) + 's">' +
          '<span class="tm-face">' + (crop ? faceImg(crop, c.photo) : '<img src="' + esc(c.photo) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">') + '</span>' +
          '<span class="tm-collab-text"><span class="tm-person tm-person--sm">' + P.html(c.name) + '</span>' + alias(c, 'tm-alias') +
          (c.affiliation ? '<span class="tm-affil">' + P.html(c.affiliation).replace(/\b(\w+-\w+)\b/g, '<span class="nowrap">$1</span>') + '</span>' : '') + '</span></li>';
      }).join('') + '</ul>' +
    '</div></section>';
    return html;
  }
  P.view(mount, view);
})();
