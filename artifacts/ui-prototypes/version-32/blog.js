/* πAI Lab · Blog. The newest entry of PIAI.blog as an editorial cover: one satin-ceramic slab, a levitating code-rendered object on its left,
   the words on its right, then the four "inside" points as one quiet ceramic bar. The object is a knowledge core: a stack of thin ceramic leaves
   (documents) threaded on a deep-blue spine, one leaf lifted off the stack; a paragraph on the lifted leaf and the same paragraph on the leaf below
   are lit in blue, one above the other: a claim and its numbered source. It is lit by the shared studio (studio.js), moves on the same clock, and is
   a pure function of `secs`. Earlier entries follow as a dated list. Classic script, local files only. */
(function () {
  'use strict';
  var P = window.PIAI, mount = document.getElementById('page-body');
  if (!P || !mount) return;
  var esc = P.esc, doc = document;

/* ---------------------------------------------------------------- data */
  function when(e) { return e.date ? P.fmtDate(e.date) : P.fmtMonth(e.month); }
  function ym(e) { return (e.date || e.month || '0000').slice(0, 7); }
  var posts = P.blog.slice();
  posts.sort(function (a, b) { return ym(a) < ym(b) ? 1 : -1; });
  function product(e) { return e.product ? P.products.filter(function (p) { return p.id === e.product; })[0] : null; }
  function nb(t) { return P.html(t).replace(/([A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)/g, '<span class="nb">$1</span>'); }   // a hyphenated word never breaks at its hyphen
  function meta(e) { return [when(e), P.tr(e.byline)].concat(P.tr(e.meta) || []).filter(Boolean).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('<i></i>'); }
  function titleHtml(v) {   // "Name: subtitle" (Chinese: "Name：subtitle") is set as a name and a line under it; one heading, read as written
    var t = P.tr(v), sep = P.lang === 'zh' ? '：' : ': ', i = t.indexOf(sep);
    if (i < 0) return P.html(t);
    return P.html(t.slice(0, i)) + '<span class="sr-only">' + sep + '</span><span class="bl-title-sub">' + P.html(t.slice(i + sep.length)) + '</span>';
  }

  /* ---------------------------------------------------------------- the still: the same object drawn flat, for no WebGL (it is the 3D camera's view, in the same 559 x 519 frame) */
  function flatSvg() {
    var UX = 1.25, UY = 0.175, VX = -0.43, VY = 0.53, W = 142, D = 198;   // a leaf's local x and y axes in the picture
    function pt(ox, oy, x, y) { return (ox + UX * x + VX * y).toFixed(1) + ',' + (oy + UY * x + VY * y).toFixed(1); }
    function leafPath(ox, oy, dy) {   // a rounded page as a path in picture space
      var r = 9, k = [[r, 0], [W - r, 0], [W, r], [W, D - r], [W - r, D], [r, D], [0, D - r], [0, r]], c = [[W, 0], [W, D], [0, D], [0, 0]], d = '', i;
      function q(a) { return pt(ox, oy + dy, a[0], a[1]); }
      d = 'M' + q(k[0]) + ' L' + q(k[1]) + ' Q' + q(c[0]) + ' ' + q(k[2]) + ' L' + q(k[3]) + ' Q' + q(c[1]) + ' ' + q(k[4]) + ' L' + q(k[5]) + ' Q' + q(c[2]) + ' ' + q(k[6]) + ' L' + q(k[7]) + ' Q' + q(c[3]) + ' ' + q(k[0]) + 'Z';
      return d;
    }
    function lines(ox, oy) {   // the page's text: grey lines, one paragraph in blue
      var o = '', y, i, hot, spec = [[23, 5, 0], [30.5, 3, 0], [47, 6, 0], [74, 5, 0], [101, 4, 1], [132, 5, 0]], ws = [.95, .98, .94, .97, .93, .5];
      function ln(x, y, w, h, col) { var a = pt(ox, oy, x, y), b = pt(ox, oy, x + w, y); return '<path d="M' + a + ' L' + b + '" stroke="' + col + '" stroke-width="' + h + '" stroke-linecap="round"/>'; }
      o += ln(24, 24, 52, 1.6, '#aebfdd') + ln(24, 31, 30, .9, '#cbd7ea');
      [[47, 6, 0], [76, 5, 0], [104, 4, 1], [133, 5, 0]].forEach(function (g) {
        var pitch = g[2] ? 6.6 : 5.3, n = g[1], j, wv;
        if (g[2]) o += '<path d="M' + pt(ox, oy, 6, g[0] - 4) + ' L' + pt(ox, oy, W - 8, g[0] - 4) + ' L' + pt(ox, oy, W - 8, g[0] + n * pitch - 1) + ' L' + pt(ox, oy, 6, g[0] + n * pitch - 1) + 'Z" fill="#e4edfd"/>' + ln(11, g[0] + 4, 1.2, n * pitch - 8, '#5b8be8').replace('stroke-width="' + (n * pitch - 8) + '"', 'stroke-width="1.3"');
        for (j = 0; j < n; j++) { wv = (W - 38) * (j === n - 1 ? .5 : .95); o += ln(24, g[0] + j * pitch, wv, g[2] ? 1.9 : 1.4, g[2] ? '#5b8be8' : '#cdd8ec'); }
      });
      return o;
    }
    var sh = '<path d="' + leafPath(236, 212, 78) + '" fill="rgba(22,41,94,.2)" filter="url(#bf-blur)"/>';
    var o = '<svg viewBox="0 0 559 519" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' +
      '<filter id="bf-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>' +
      '<linearGradient id="bf-rod" x1="0" x2="1"><stop offset="0" stop-color="#2f62d0"/><stop offset=".35" stop-color="#1d4cb4"/><stop offset="1" stop-color="#0d3585"/></linearGradient>' +
      '<linearGradient id="bf-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcff"/><stop offset="1" stop-color="#b9c8e6"/></linearGradient></defs>' + sh;
    var i, oy;
    for (i = 0; i < 9; i++) {   // the stack, bottom leaf first
      oy = 191 + (8 - i) * 10.6;
      var top = i === 8;
      o += '<path d="' + leafPath(240 - (8 - i) * .8, oy, 6) + '" fill="' + (top ? '#7aa0ec' : '#d6e1f5') + '"/>';
      o += '<path d="' + leafPath(240 - (8 - i) * .8, oy, 0) + '" fill="#f5f7fd" stroke="#cbd8ee" stroke-width="1.1"/>';
      if (top) o += lines(240, oy);
    }
    o += '<rect x="203" y="168" width="14" height="82" rx="6" fill="url(#bf-rod)"/><ellipse cx="210" cy="251" rx="13" ry="5" fill="url(#bf-cap)" stroke="#b7c6e4" stroke-width=".8"/>';
    o += '<path d="' + leafPath(230, 64, 6) + '" fill="#7aa0ec"/><path d="' + leafPath(230, 64, 0) + '" fill="#f5f7fd" stroke="#cbd8ee" stroke-width="1.1"/>' + lines(230, 64);
    o += '<rect x="203" y="53" width="14" height="60" rx="6" fill="url(#bf-rod)"/><ellipse cx="210" cy="112" rx="13" ry="5" fill="url(#bf-cap)" stroke="#b7c6e4" stroke-width=".8"/>';
    o += '<path d="M197 52 Q197 44 210 44 Q223 44 223 52 L223 56 Q223 60 210 60 Q197 60 197 56Z" fill="url(#bf-cap)" stroke="#b7c6e4" stroke-width=".8"/></svg>';
    return o;
  }

  /* ---------------------------------------------------------------- markup */
  function coverHtml(e) {
    var p = product(e), links = P.tr(e.links) || [{ label: P.t('blog.read'), url: e.url }];
    var h = '<article class="bl-feature">' +
      '<div class="bl-card card card--feature" data-reveal data-anchor="card">' +
        '<figure class="bl-art" data-keep role="img" aria-label="' + esc(P.t('blog.art')) + '">' +
          '<span class="bl-still" aria-hidden="true">' + flatSvg() + '</span>' +
          '<canvas class="bl-canvas" aria-hidden="true"></canvas>' +
        '</figure>' +
        '<div class="bl-copy">' +
          '<p class="bl-kind">' + (p ? P.productIcon(p, 26) : '') + '<span>' + P.html(e.kind) + '</span></p>' +
          '<h2 class="bl-title">' + titleHtml(e.title) + '</h2>' +
          (e.summary ? '<p class="bl-sum">' + P.html(e.summary) + '</p>' : '') +
          '<p class="bl-meta">' + meta(e) + '</p>' +
          '<div class="bl-actions">' + links.map(function (l, i) {
            return '<a class="btn' + (i ? ' btn--ceramic' : '') + '" ' + P.ext(l.url) + '>' + esc(l.label) + P.icon('arrow-up-right', 17) + P.newTab() + '</a>';
          }).join('') + '</div>' +
        '</div>' +
      '</div>';
    if (e.inside && e.inside.length) {
      h += '<section class="bl-inside" data-reveal aria-labelledby="bl-inside-h"><h3 class="sec-h" id="bl-inside-h">' + P.th('blog.inside') + '</h3>' +
        '<ul class="bl-band card card--feature" data-anchor="band">' + e.inside.map(function (x) { return '<li class="bl-pt"><h4>' + nb(x.h) + '</h4><p>' + nb(x.p) + '</p></li>'; }).join('') + '</ul></section>';
    }
    return h + '</article>';
  }
  function rowHtml(e) {
    return '<a class="bl-row row-link" ' + P.ext(e.url) + '>' +
      '<span class="bl-row-when">' + esc(when(e)) + '</span>' +
      '<span class="bl-row-body"><span class="bl-row-title">' + P.html(e.title) + '</span>' + (e.summary ? '<span class="bl-row-sum">' + P.html(e.summary) + '</span>' : '') +
        '<span class="bl-row-meta">' + esc([P.txt(e.kind)].concat(P.tr(e.meta) || []).filter(Boolean).join(' · ')) + '</span></span>' +
      '<span class="bl-row-go">' + P.icon('arrow-up-right', 18) + '</span>' + P.newTab() + '</a>';
  }
  function view() {
    var html = '<div class="wrap">', rest = posts.slice(1);
    if (posts.length) html += coverHtml(posts[0]);
    if (rest.length) {
      var year = null;
      html += '<div class="bl-list wrap-narrow">';
      rest.forEach(function (e) { var y = ym(e).slice(0, 4); if (y !== year) { year = y; html += '<h2 class="group-h"><span>' + y + '</span></h2>'; } html += rowHtml(e); });
      html += '</div>';
    }
    return html + '<div class="end-link" data-reveal><a class="text-link" href="news.html">' + P.th('link.news') + P.icon('arrow-right', 18) + '</a></div></div>';
  }
  P.view(mount, view);
  if (P.reveal) P.reveal();

  /* ---------------------------------------------------------------- the object */
  var art = mount.querySelector('.bl-art'), canvas = mount.querySelector('.bl-canvas'), card = mount.querySelector('.bl-card');
  if (!art || !canvas) return;
  function fail() { art.classList.add('is-flat'); }
  P.studio.lazyScene(art, { margin: '500px', idle: true }, init, fail);

  function init() {
    var THREE = window.THREE, HM = P.studio, TAU = Math.PI * 2, reduced = P.reducedMotion;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'default' });
    var KIT = HM.kit(THREE); KIT.setup(renderer);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(16, 1, 10, 140), machine = new THREE.Group(); scene.add(machine);
    var L = KIT.studio(renderer, scene, { shadow: 1536, sx: 3.2, sy: 3.4 });
    L.key.target.position.set(0, 0.6, 0); L.key.position.set(-1.8, 11.0, 4.0);
    L.key.shadow.radius = 2; L.key.shadow.normalBias = 0.02; L.key.shadow.bias = -0.0003;
    var maxAniso = renderer.capabilities.getMaxAnisotropy();

    /* ---- dimensions (scene units): a leaf is a page, 1.42 x 1.98 ---- */
    var LW = 1.42, LD = 1.98, LT = 0.058, PITCH = 0.1, N = 9, ROD_X = -LW / 2 + 0.2, STEP = 1.5 * Math.PI / 180;
    var TOP_Y = (N - 1) * PITCH, LIFT_Y = TOP_Y + 1.12, FLOOR_Y = -0.62, BASE_YAW = -0.5;

    /* ---- the pages: pale lines of greeked text on satin white; one paragraph in blue with a bar in the margin.
       The lifted leaf and the top of the stack are the same page, so the lit paragraph is the same paragraph on both. ---- */
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function pageCanvases(seed, marked, CW) {
      var u = CW / 1024, CH = Math.round(CW * LD / LW), X0 = 176 * u, X1 = CW - 120 * u, SQ = marked ? 0.5 : 0.7;   // SQ: the page is seen at a slant, so the texture is stored squashed (drawn at full size, kept half as tall): its mip levels then blur evenly in both directions and the lines stay crisp
      var col = doc.createElement('canvas'), em = marked ? doc.createElement('canvas') : null; col.width = CW; col.height = Math.round(CH * SQ);
      var c = col.getContext('2d'), e = null, r = rng(seed); c.scale(1, SQ);
      c.fillStyle = '#f6f8fd'; c.fillRect(0, 0, CW, CH);
      // the page's own edge, printed into the texture: a soft continuous line the filter keeps smooth (the 3D chamfer is thinner than a pixel at the far side)
      var ins = 0.021 / LW * CW, lw = 0.014 / LW * CW; c.strokeStyle = '#cbd8ee'; c.lineWidth = lw; c.beginPath();
      if (c.roundRect) c.roundRect(ins, ins * LW / LD, CW - 2 * ins, CH - 2 * ins * LW / LD, 0.07 / LW * CW); else c.rect(ins, ins, CW - 2 * ins, CH - 2 * ins); c.stroke();
      if (em) { em.width = CW; em.height = Math.round(CH * SQ); e = em.getContext('2d'); e.scale(1, SQ); e.fillStyle = '#000'; e.fillRect(0, 0, CW, CH); }
      function pill(g, x, y, w, h, fill) { g.fillStyle = fill; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, h / 2); else g.rect(x, y, w, h); g.fill(); }
      pill(c, X0, 168 * u, (330 + r() * 140) * u, 32 * u, '#aebfdd'); pill(c, X0, 224 * u, (190 + r() * 90) * u, 14 * u, '#cbd7ea');
      var y = 330 * u, paras = [6, 5, marked ? 4 : 5, 5], k, i, LH = marked ? 21 * u : 14 * u;
      for (k = 0; k < paras.length; k++) {
        var hot = marked && k === 2, n = paras[k], top = y;
        if (hot) {   // a clean tinted band under the paragraph, no haze
          var bh = n * 48 * u + 14 * u; c.fillStyle = '#e4edfd'; c.beginPath(); if (c.roundRect) c.roundRect(X0 - 130 * u, y - 28 * u, X1 - X0 + 164 * u, bh, 30 * u); else c.rect(X0 - 130 * u, y - 28 * u, X1 - X0 + 164 * u, bh); c.fill();
        }
        for (i = 0; i < n; i++) {
          var w = (X1 - X0) * (i === n - 1 ? 0.42 + r() * 0.26 : 0.93 + r() * 0.07);
          pill(c, X0, y, w, hot ? LH : 14 * u, hot ? '#1b5bd0' : '#c2cee4');
          if (hot) pill(e, X0, y, w, LH, '#5b98ff');
          y += (hot ? 48 : 38) * u;
        }
        if (hot) {   // a margin bar marks the paragraph
          pill(c, X0 - 96 * u, top - 4 * u, 9 * u, n * 48 * u - 26 * u, '#1b5bd0'); pill(e, X0 - 96 * u, top - 4 * u, 9 * u, n * 48 * u - 26 * u, '#5b98ff');
        }
        y += 52 * u;
      }
      return { col: col, em: em };
    }
    function tex(cv, srgb) { var t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1 / LW, 1 / LD); t.offset.set(0.5, 0.5); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
    function faceMat(cv, lit) {
      var m = KIT.ceramic();
      m.map = tex(cv.col, true); m.color.set(0xffffff);
      if (lit) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = tex(cv.em, true); m.emissiveIntensity = 0.5; }
      return m;
    }
    var pageMarked = pageCanvases(41, true, 2048);
    var matPlain = [faceMat(pageCanvases(11, false, 1024)), faceMat(pageCanvases(23, false, 1024))], matSource = faceMat(pageMarked, true), matLifted = faceMat(pageMarked, true);
    var matSide = KIT.ceramic(), matRim = KIT.anodised(); matSide.color.set(0xd6e3f8); matRim.color.set(0xffffff); matRim.vertexColors = true; matRim.roughness = 0.4; matRim.metalness = 0.35;   // the rim: a mid-blue band that fades to the page's own pale edge (vertex colours, set in leafGeo)
    var matChamfer = new THREE.MeshBasicMaterial({ color: 0xeff4fd, toneMapped: false }), matRimC = new THREE.MeshBasicMaterial({ color: 0xeff4fd, toneMapped: false });   // the upper chamfer is as thin as a pixel at the far edge: it takes the page's own tone, so it can never speckle

    /* ---- one leaf: a rounded page with a hole for the spine, a bevelled edge, UVs in page units ---- */
    var HOLE = 0.047;
    function leafGeo() {
      var s = new THREE.Shape(), r = 0.085, x = LW / 2, y = LD / 2;
      s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
      s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
      var h = new THREE.Path(); h.absarc(ROD_X, 0, HOLE, 0, TAU, true); s.holes.push(h);
      var b = 0.012, g = new THREE.ExtrudeGeometry(s, { depth: LT - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 24 });
      g.translate(0, 0, -(LT - 2 * b) / 2); g.rotateX(-Math.PI / 2);
      g = splitBevel(g);
      var pos = g.attributes.position, col = new Float32Array(pos.count * 3), q, f, a = [0.70, 0.82, 0.96], z = [0.10, 0.32, 0.80];   // top of the wall: pale blue; foot of the wall: a mid-blue (#1f57c8 range), never navy
      for (q = 0; q < pos.count; q++) { f = Math.min(1, Math.max(0, (LT / 2 - pos.getY(q)) / LT)); f = f * f * (3 - 2 * f); col[q * 3] = a[0] + (z[0] - a[0]) * f; col[q * 3 + 1] = a[1] + (z[1] - a[1]) * f; col[q * 3 + 2] = a[2] + (z[2] - a[2]) * f; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      return g;
    }
    /* the extrusion puts the walls and the chamfers in one group; give the chamfers their own so each takes its own material (0 faces, 1 walls and lower chamfers, 2 upper chamfers) */
    function splitBevel(g) {
      var nor = g.attributes.normal, tri = nor.count / 3, lists = [[], [], []], t, k, ny, out = new THREE.BufferGeometry();
      for (t = 0; t < tri; t++) {
        for (k = 0; k < g.groups.length; k++) if (t * 3 >= g.groups[k].start && t * 3 < g.groups[k].start + g.groups[k].count) break;
        if (g.groups[k].materialIndex === 0) { lists[0].push(t); continue; }
        ny = Math.abs(nor.getY(t * 3) + nor.getY(t * 3 + 1) + nor.getY(t * 3 + 2)) / 3;
        lists[ny > 0.12 && (nor.getY(t * 3) + nor.getY(t * 3 + 1) + nor.getY(t * 3 + 2)) > 0 ? 2 : 1].push(t);   // only the upper chamfers get their own group
      }
      for (k = 0; k < lists[1].length; k++) for (t = 0; t < 3; t++) {   // a lower chamfer shades like the wall: no thin dark line between two leaves
        var vi = lists[1][k] * 3 + t, ax = nor.getX(vi), az = nor.getZ(vi), l = Math.hypot(ax, az) || 1; nor.setXYZ(vi, ax / l, 0, az / l);
      }
      ['position', 'normal', 'uv'].forEach(function (name) {
        var a = g.attributes[name], n = a.itemSize, arr = new Float32Array(tri * 3 * n), o = 0, m, j, v, c;
        for (m = 0; m < 3; m++) for (j = 0; j < lists[m].length; j++) for (v = 0; v < 3; v++) for (c = 0; c < n; c++) arr[o++] = a.array[(lists[m][j] * 3 + v) * n + c];
        out.setAttribute(name, new THREE.BufferAttribute(arr, n));
      });
      var start = 0; lists.forEach(function (l, m) { out.addGroup(start, l.length * 3, m); start += l.length * 3; });
      g.dispose(); return out;
    }
    var geo = leafGeo();
    function leaf(mat, y, ang, side, recv) {
      var g = new THREE.Group(), m = new THREE.Mesh(geo, side ? [mat, side, side === matRim ? matRimC : matChamfer] : [mat, matSide, matChamfer]);
      m.position.x = -ROD_X; m.castShadow = true; m.receiveShadow = !!recv; g.add(m);
      g.position.set(ROD_X, y, 0); g.rotation.y = ang; machine.add(g); return g;
    }
    var i, mid = (N - 1) / 2;
    for (i = 0; i < N; i++) leaf(i === N - 1 ? matSource : matPlain[i % 2], i * PITCH, (i - mid) * STEP, i === N - 1 ? matRim : null, i === N - 1);
    var lifted = leaf(matLifted, LIFT_Y, (N - 1 - mid) * STEP + 0.07, matRim, false);
    var LIFT_ANG = lifted.rotation.y;

    /* ---- the trace: the lifted paragraph and its source share one very faint column of blue light ---- */
    var CW0 = 1024, CH0 = Math.round(CW0 * LD / LW), PX0 = 176, PX1 = CW0 - 120;
    var PX = (PX0 + PX1) / 2 / CW0 - 0.5, PZ = ((330 + 280 + 242 + 96) / CH0 - 0.5) * LD, PW = (PX1 - PX0) / CW0 * LW * 0.96;
    var shaftU = { uA: { value: 0.1 } }, shaftV = new THREE.Vector3();
    var shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: shaftU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float uA;varying vec2 vU;void main(){float e=1.-smoothstep(.12,.5,abs(vU.x-.5));float a=uA*e*pow(1.-vU.y,1.5)*smoothstep(0.,.12,vU.y);gl_FragColor=vec4(.30,.52,.96,a);}'
    }));
    shaft.renderOrder = 4; scene.add(shaft);

    /* ---- the spine: deep-blue anodised rod through every leaf; satin collars clamp the lifted leaf and sit on the stack; a satin finial ---- */
    var rodMat = KIT.anodised(), capMat = KIT.satin();
    rodMat.color.set(0x1d4cb4); rodMat.roughness = 0.3; rodMat.metalness = 0.78; rodMat.envMapIntensity = 1.3; rodMat.clearcoat = 0.7; rodMat.clearcoatRoughness = 0.1;
    capMat.roughness = 0.26; capMat.color.set(0xe4ebf7);
    var RR = 0.041, RB = -0.17, RT = LIFT_Y + 0.5;
    function lathe(pts) { return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 72); }
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, RT - RB, 56), rodMat); rod.position.set(ROD_X, (RT + RB) / 2, 0); rod.castShadow = true; machine.add(rod);
    // finial: a satin button with a rounded shoulder, sitting on the rod end
    var finial = new THREE.Mesh(lathe([[0, 0], [.062, 0], [.066, .005], [.066, .034], [.062, .048], [.05, .06], [.03, .067], [0, .07]]), capMat);
    finial.position.set(ROD_X, RT - 0.012, 0); finial.castShadow = true; machine.add(finial);
    var foot = new THREE.Mesh(lathe([[0, 0], [.052, 0], [.056, .005], [.056, .03], [.05, .04], [.03, .046], [0, .048]]), capMat);
    foot.rotation.x = Math.PI; foot.position.set(ROD_X, RB + 0.012, 0); machine.add(foot);
    // collar: a satin ring with a lit bevel; one clamps each face of the lifted leaf (they travel with it), one sits on the stack and one under it
    var collarGeo = lathe([[.04, 0], [.07, 0], [.078, .006], [.078, .022], [.07, .03], [.04, .03]]);
    function collar(parent, y, flip) {
      var m = new THREE.Mesh(collarGeo, capMat); m.castShadow = true;
      if (flip) { m.rotation.x = Math.PI; m.position.y = y + 0.03; } else m.position.y = y;
      parent.add(m); return m;
    }
    var topSurf = TOP_Y + LT / 2, st = new THREE.Group(); st.position.set(ROD_X, 0, 0); machine.add(st);
    collar(st, topSurf, false); collar(st, -LT / 2 - 0.03, true);
    collar(lifted, LT / 2, false); collar(lifted, -LT / 2 - 0.03, true);   // the leaf is clamped between two collars and slides with them

    /* ---- the floor: two soft contact shadows cast straight down the key light (the stack's, tighter; the lifted leaf's, wider and fainter) and a faint pool ---- */
    var shU = { uC: { value: [new THREE.Vector2(), new THREE.Vector2()] }, uRot: { value: [0, 0] }, uK: { value: [0.1, 0.1] }, uA: { value: [0.3, 0.13] }, uH: { value: new THREE.Vector2(LW / 2, LD / 2) } };
    var shade = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShaderMaterial({
      uniforms: shU, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vF;void main(){vec4 w=modelMatrix*vec4(position,1.);vF=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform vec2 uC[2];uniform float uRot[2];uniform float uK[2];uniform float uA[2];uniform vec2 uH;varying vec2 vF;' +
        'float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}' +
        'void main(){float k=1.;for(int i=0;i<2;i++){vec2 d=vF-uC[i];float c=cos(uRot[i]),s=sin(uRot[i]);vec2 p=vec2(d.x*c-d.y*s,d.x*s+d.y*c);float sd=box(p,uH,.09);float a=uA[i]*(1.-smoothstep(-uK[i]*.6,uK[i]*1.4,sd));k*=1.-a;}gl_FragColor=vec4(.086,.161,.369,1.-k);}'
    }));
    shade.rotation.x = -Math.PI / 2; shade.position.y = FLOOR_Y; shade.renderOrder = 1; scene.add(shade);
    var fall = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vF;void main(){vF=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vF;void main(){vec2 q=(vF-vec2(.15,-.1))*vec2(.82,1.);float r=length(q);gl_FragColor=vec4(.086,.161,.369,.12*(1.-smoothstep(.15,1.55,r)));}'
    }));
    fall.rotation.x = -Math.PI / 2; fall.position.y = FLOOR_Y - 0.004; scene.add(fall);
    var KD = new THREE.Vector3().subVectors(L.key.position, L.key.target.position).normalize();   // toward the key light
    function castShadow(slot, yRel, rot, k, a) {   // the leaf's footprint slides along the light down to the floor
      var h = yRel - FLOOR_Y;
      shU.uC.value[slot].set(-KD.x / KD.y * h, -KD.z / KD.y * h); shU.uRot.value[slot] = rot;
      shU.uK.value[slot] = k + h * 0.05; shU.uA.value[slot] = a;
    }

    /* ---- one frame, a pure function of time ---- */
    var W = 0, H = 0, lastSecs = 0, lastSettled = false, hov = 0, hovT = 0;
    var TARGET = new THREE.Vector3(0.05, 0.86, 0), ELEV = 27 * Math.PI / 180, VIEWH = 3.9;
    function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    function placeCamera(yaw, elev) {
      var D = (VIEWH / 2) / Math.tan(camera.fov * Math.PI / 360);
      camera.position.set(TARGET.x + D * Math.sin(yaw) * Math.cos(elev), TARGET.y + D * Math.sin(elev), TARGET.z + D * Math.cos(yaw) * Math.cos(elev));
      camera.lookAt(TARGET); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    }
    function draw(secs, settled) {
      if (!W) return;
      lastSecs = secs; lastSettled = !!settled;
      var Tt = secs + HM.B, bw = settled ? 0 : 1, ph = Tt * TAU / HM.B;
      lifted.position.y = LIFT_Y + bw * 0.04 * Math.sin(ph) + hov * 0.14;
      lifted.rotation.y = LIFT_ANG + bw * 0.022 * Math.sin(Tt * HM.W * 2) - hov * 0.04;
      var y0 = TOP_Y + LT / 2 + 0.01, y1 = lifted.position.y - LT / 2 - 0.01;
      var glow = 0.5 + bw * 0.14 * Math.sin(ph) + hov * 0.18;
      matSource.emissiveIntensity = matLifted.emissiveIntensity = glow;
      machine.rotation.y = BASE_YAW + bw * 0.03 * Math.sin(Tt * HM.W * 1.5);
      machine.position.y = bw * 0.035 * Math.sin(Tt * HM.W * 2 + 1);
      castShadow(0, machine.position.y + TOP_Y * 0.5, machine.rotation.y, 0.11, 0.21);
      castShadow(1, machine.position.y + lifted.position.y, machine.rotation.y + lifted.rotation.y, 0.2, 0.08);
      var cam = HM.camera(Tt, art, settled || reduced);
      placeCamera(cam.yaw, ELEV + cam.pitch);
      scene.environmentRotation.set(0, Tt * HM.W * 0.5, 0);
      scene.updateMatrixWorld(true);
      shaftV.set(-ROD_X + PX * LW, 0, PZ); lifted.localToWorld(shaftV);
      shaft.position.set(shaftV.x, machine.position.y + (y0 + y1) / 2, shaftV.z); shaft.scale.set(PW, y1 - y0, 1);
      shaft.rotation.y = Math.atan2(camera.position.x - shaftV.x, camera.position.z - shaftV.z);
      shaftU.uA.value = 0.1 + bw * 0.02 * Math.sin(ph) + hov * 0.04;
      shaft.updateMatrixWorld(true);
      renderer.render(scene, camera);
    }
    function resize() {
      var r = art.getBoundingClientRect(); if (!r.width || !r.height) return false;
      W = Math.round(r.width); H = Math.round(r.height);
      renderer.setPixelRatio(P.dpr(2) >= 2 ? 3 : 2);   // supersampled: a 1x screen gets the browser's exact 2:1 box downscale, a 2x screen 3:2; thin leaf edges and the lit lines stay crisp
      renderer.setSize(W, H, false);
      camera.aspect = W / H; VIEWH = Math.max(3.9, 3.0 / camera.aspect);
      placeCamera(0, ELEV);
      draw(lastSecs, lastSettled);
      return true;
    }

    /* ---- run ---- */
    var anim = null;
    function runMotion() {
      if (anim || reduced) return;
      anim = P.animate(art, function (now, dt, secs) { hov += (hovT - hov) * (1 - Math.exp(-dt / 320)); draw(secs, false); }, { rootMargin: '60px' });
    }
    if (card && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      card.addEventListener('pointerenter', function () { hovT = 1; });
      card.addEventListener('pointerleave', function () { hovT = 0; });
    }
    function begin() {
      if (!resize()) { requestAnimationFrame(begin); return; }
      art.classList.add('is-gl');
      if (reduced) draw(0, true); else { draw(isFinite(P.freezeAt) ? P.freezeAt : 0, false); runMotion(); }
    }
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(art); else window.addEventListener('resize', resize);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }, false);
    canvas.addEventListener('webglcontextrestored', function () { draw(lastSecs, lastSettled); }, false);
    P.onReducedChange(function (red) {
      reduced = red;
      if (red) { if (anim) anim.stop(); draw(0, true); } else { draw(lastSecs, false); if (anim) anim.start(); else runMotion(); }
    });
    begin();
  }
})();
