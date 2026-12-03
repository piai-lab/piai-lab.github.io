/* πAI Lab · home page, the mission block.
   One calm ceramic surface: the mission as a single paragraph on the left; on the right a Fermat-spiral disc of several thousand very fine
   deep-blue points hovers over a ceramic dish (the instrument's family), stands up in ordered ribbons and settles into the πAI Lab symbol,
   holds it, then releases and begins again. The points are plain soft dots (no shading, no highlight, each about one CSS pixel), dense enough to
   read as one silky matter; the held mark is a smooth solid underneath with only a faint grain moving on it.
   The dish and the solid mark are lit by the same studio as the instrument (studio.js: one environment, one key light, one shadow colour) and
   move on the same clock: the cycle is 24 s = 4 base periods.
   Every frame is a pure function of `secs` (?freeze=S draws exactly that moment, for verification; the loop has no seam); the point motion runs in the vertex shader.
   Classic script, three.js from the local bundle (PIAI.withThree), nothing from the network. Sampling of the symbol: SVG silhouette, blue-noise
   interior (adapted from the early site's ClosingParticleField). */
(function () {
  'use strict';
  var P = window.PIAI, root = document.getElementById('mission');
  if (!P || !root) return;
  var HM = P.studio;

  /* ---------- markup ---------- */
  var copy = P.copy || {};
  function withEm(v) {   // English: one restrained emphasis, on the mission itself. Chinese: one even paragraph, no emphasis.
    var s = P.tr(v), k = 'Scaling Discovery', i = s.indexOf(k);
    return P.lang === 'zh' || i < 0 ? P.html(s) : P.esc(s.slice(0, i)) + '<span class="em">' + k + '</span>' + P.esc(s.slice(i + k.length));
  }
  P.view(root, function () {
    return '<div class="wrap">' +
      '<article class="m-card card card--feature" data-reveal>' +
        '<div class="m-copy"><p class="m-text t-calm">' +
          '<span class="m-long">' + withEm(copy.mission) + '</span>' +
          '<span class="m-short">' + withEm(copy.missionPhone) + '</span>' +
        '</p></div>' +
        '<figure class="m-art" data-keep role="img" aria-label="' + P.esc(P.t('mission.art')) + '">' +
          '<span class="m-still" aria-hidden="true">' + P.symbolSvg() + '</span>' +
          '<canvas class="m-canvas" aria-hidden="true"></canvas>' +
        '</figure>' +
      '</article>' +
    '</div>';
  });
  var art = root.querySelector('.m-art'), canvas = root.querySelector('.m-canvas');
  if (P.reveal) P.reveal();

  /* ---------- timeline (seconds, one cycle = 4 base periods): disc -> ribbon gather -> long hold -> mirrored release ---------- */
  var T = HM.T,
      G0 = 1.5, G_SPREAD = 1.2, G_DUR = 3.0,       // gather: starts at the centre line, reaches the wing tips last (done at 5.7 s)
      R0 = 18.0, R_SPREAD = 1.2, R_DUR = 3.0,      // release: the exact mirror, wing tips leave first (done at 22.2 s)
      FILL_IN = [4.9, 5.7], FILL_OUT = [17.4, 18.2],
      SETTLED = 11;                                // a moment inside the hold, for reduced motion

  /* ---------- sampling the symbol: crisp contour + blue-noise interior (deterministic) ---------- */
  var BOX = P.brand.symbolBox;       // {x:64,y:69,w:896,h:534}
  var CX = BOX.x + BOX.w / 2, CY = BOX.y + BOX.h / 2, HALF = BOX.w / 2;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function sampleSymbol(count) {
    var rand = rng(20261202), D = P.brand.symbolPath;
    var rc = document.createElement('canvas'); rc.width = BOX.w + 2; rc.height = BOX.h + 2;
    var rx = rc.getContext('2d'); rx.setTransform(1, 0, 0, 1, 1 - BOX.x, 1 - BOX.y); rx.fill(new Path2D(D));
    var im = rx.getImageData(0, 0, rc.width, rc.height).data, RW = rc.width;
    function inside(x, y) { var ix = Math.round(x - BOX.x) + 1, iy = Math.round(y - BOX.y) + 1; return ix >= 0 && iy >= 0 && ix < RW && iy < rc.height && im[(iy * RW + ix) * 4 + 3] > 127; }
    var n = 0, step = 4;
    for (var y = BOX.y; y < BOX.y + BOX.h; y += step) for (var x = BOX.x; x < BOX.x + BOX.w; x += step) if (inside(x, y)) n++;
    var area = n * step * step, r = Math.sqrt(0.62 * area / count);
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), el = document.createElementNS(NS, 'path');
    svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    el.setAttribute('d', D); svg.appendChild(el); document.body.appendChild(svg);
    var L = el.getTotalLength(), ne = Math.round(L / (r * 0.92)), pts = [], i;
    for (i = 0; i < ne; i++) { var q = el.getPointAtLength(L * i / ne); pts.push([q.x, q.y, 1]); }
    document.body.removeChild(svg);
    var cell = r / Math.SQRT2, gw = Math.ceil(BOX.w / cell) + 1, gh = Math.ceil(BOX.h / cell) + 1, grid = new Int32Array(gw * gh).fill(-1);
    function gi(p) { return Math.floor((p[1] - BOX.y) / cell) * gw + Math.floor((p[0] - BOX.x) / cell); }
    var all = [], active = [];
    for (i = 0; i < pts.length; i++) { all.push(pts[i]); grid[gi(pts[i])] = i; active.push(i); }
    function ok(p) {
      var cx = Math.floor((p[0] - BOX.x) / cell), cy = Math.floor((p[1] - BOX.y) / cell);
      for (var yy = Math.max(0, cy - 2); yy <= Math.min(gh - 1, cy + 2); yy++) for (var xx = Math.max(0, cx - 2); xx <= Math.min(gw - 1, cx + 2); xx++) {
        var j = grid[yy * gw + xx]; if (j < 0) continue; var dx = all[j][0] - p[0], dy = all[j][1] - p[1];
        if (dx * dx + dy * dy < r * r) return false;
      }
      return true;
    }
    while (active.length) {
      var ai = Math.floor(rand() * active.length), a = all[active[ai]], found = false;
      for (var k = 0; k < 22; k++) {
        var ang = rand() * 6.2831853, rad = r * (1 + rand()), p = [a[0] + Math.cos(ang) * rad, a[1] + Math.sin(ang) * rad, 0];
        if (p[0] >= BOX.x && p[0] <= BOX.x + BOX.w && p[1] >= BOX.y && p[1] <= BOX.y + BOX.h && inside(p[0], p[1]) && ok(p)) { all.push(p); grid[gi(p)] = all.length - 1; active.push(all.length - 1); found = true; break; }
      }
      if (!found) { active[ai] = active[active.length - 1]; active.pop(); }
    }
    return { pts: all, r: r };   // pts: [x, y, onContour]; r: the spacing, in symbol units
  }

  /* ---------- assignment: disc angle <-> symbol angle (rank matched), so every point travels a short, ordered way ---------- */
  function buildParticles(count) {
    var smp = sampleSymbol(count), tgt = smp.pts, n = tgt.length, i, golden = Math.PI * (3 - Math.sqrt(5)), TAU = Math.PI * 2, rand = rng(7);
    var parts = [];
    for (i = 0; i < n; i++) { var t = (i + 0.5) / n, th = (i * golden) % TAU; parts.push({ t: t, th: th, r: Math.sqrt(t), h: rand(), w: rand() }); }
    var tg = tgt.map(function (p) { var x = (p[0] - CX) / HALF, y = (p[1] - CY) / HALF; return { x: x, y: y, e: p[2], a: (Math.atan2(y, x) + TAU) % TAU, r: Math.hypot(x, y) }; });
    parts.sort(function (a, b) { return a.th - b.th; });
    tg.sort(function (a, b) { return a.a - b.a; });
    var M = 40;
    for (var s = 0; s < n; s += M) {
      var pa = parts.slice(s, s + M).sort(function (a, b) { return a.r - b.r; }), ta = tg.slice(s, s + M).sort(function (a, b) { return a.r - b.r; });
      for (var j = 0; j < pa.length; j++) pa[j].g = ta[j];
    }
    var aForm = new Float32Array(n * 4), aTgt = new Float32Array(n * 4);
    for (i = 0; i < n; i++) {
      var q = parts[i], g = q.g;
      aForm[i * 4] = q.t; aForm[i * 4 + 1] = q.th; aForm[i * 4 + 2] = q.h; aForm[i * 4 + 3] = q.w;
      aTgt[i * 4] = g.x; aTgt[i * 4 + 1] = g.y; aTgt[i * 4 + 2] = g.e;
    }
    return { n: n, aForm: aForm, aTgt: aTgt, spacing: smp.r / HALF };   // spacing in half-widths
  }

  /* ---------- the scene ---------- */
  var compact = false;
  function fail() { art.classList.add('is-flat'); }
  HM.lazyScene(art, { margin: '500px', idle: true }, init, fail);

  function init() {
    var THREE = window.THREE, renderer, TAU = Math.PI * 2, reduced = P.reducedMotion;
    compact = window.matchMedia('(max-width: 600px)').matches;
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'default' });
    var KIT = HM.kit(THREE); KIT.setup(renderer);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(16, 1, 10, 140);
    var machine = new THREE.Group(); scene.add(machine);
    function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

    /* the instrument's studio, the same light direction (the key sits where it sits for the instrument, re-aimed at this scene) */
    var L = KIT.studio(renderer, scene, { shadow: 1024, sx: 3.6, sy: 4.6 });
    L.key.target.position.set(0, 1.6, 0); L.key.position.set(-1.6, 11.0, 4.2);

    /* ---- geometry: dimensions in scene units (the platform is 2 R wide) ---- */
    var R = 2.25, SW = 3.8, YC = 2.4, YD = 1.1, FORM_R = 1.85, DEP = 0.16, LEAN = 0.17;   // LEAN: the standing mark leans back ~10 degrees, towards the light
    function ringGeo(rIn, rOut, h, b, seg) {      // a ring (or a disc when rIn = 0) of rectangular section with rounded edges
      var pts = [], hh = h / 2, N = 5, disc = rIn <= 0;
      function add(x, y) { pts.push(new THREE.Vector2(x, y)); }
      function arc(cx, cy, a0, a1) { for (var i = 1; i <= N; i++) { var a = a0 + (a1 - a0) * i / N; add(cx + Math.cos(a) * b, cy + Math.sin(a) * b); } }
      add(disc ? 0 : rIn + b, -hh); add(rOut - b, -hh); arc(rOut - b, -hh + b, -Math.PI / 2, 0); add(rOut, hh - b); arc(rOut - b, hh - b, 0, Math.PI / 2);
      if (disc) add(0, hh); else { add(rIn + b, hh); arc(rIn + b, hh - b, Math.PI / 2, Math.PI); add(rIn, -hh + b); arc(rIn + b, -hh + b, Math.PI, Math.PI * 1.5); }
      return new THREE.LatheGeometry(pts, seg || 160);
    }
    function put(geo, mat, y, cast) { var m = new THREE.Mesh(geo, mat); m.position.y = y || 0; m.castShadow = cast !== false; m.receiveShadow = true; plat.add(m); return m; }
    var plat = new THREE.Group(); machine.add(plat);
    /* the platform: the instrument's tier, white ceramic outer ring with a luminous inlay, an anodised pinstripe, a satin plate and a hub */
    put(ringGeo(R - 0.6, R, 0.3, 0.09), KIT.ceramic(), 0.02);
    put(ringGeo(R - 0.8, R - 0.62, 0.18, 0.04), KIT.anodised(), 0);
    var plateM = KIT.ceramic(); plateM.color.set(0xdfe7f6); plateM.metalness = 0.12; plateM.roughness = 0.42; plateM.clearcoat = 0.35;
    put(ringGeo(0, R - 0.82, 0.14, 0.04), plateM, -0.03);
    put(ringGeo(0, 0.4, 0.2, 0.05), KIT.ceramic(), 0.13);
    var inlayU = { uT: { value: 0 }, uAmt: { value: 0 } };
    var inlay = new THREE.Mesh(new THREE.RingGeometry(R - 0.44, R - 0.31, 192, 1), new THREE.ShaderMaterial({
      uniforms: inlayU,
      vertexShader: 'varying float vAng;void main(){vAng=atan(position.y,position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float uT,uAmt;varying float vAng;float pulse(float a){float s=0.;for(int k=0;k<3;k++){float h=uT*.5+float(k)*2.0943951;float d=mod(a-h+3.1415927,6.2831853)-3.1415927;s+=d<0.?exp(d/.7):exp(-d*d/.008);}return s;}void main(){float I=.5+.4*uAmt+1.0*pulse(vAng)*(.5+.5*uAmt);vec3 c=mix(vec3(.3,.5,.88),vec3(.1,.3,.76),clamp(I*.45,0.,.8));c=mix(c,vec3(.56,.76,.98),clamp((I-1.1)*.5,0.,.5));gl_FragColor=vec4(c,1.);}'
    }));
    inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.174; plat.add(inlay);
    /* the mark's soft contact shadow on the plate (the same key light, the same shadow colour) */
    var plateS = new THREE.Mesh(new THREE.CircleGeometry(R - 0.84, 96), new THREE.ShadowMaterial({ opacity: 0.2, color: 0x16295e }));
    plateS.rotation.x = -Math.PI / 2; plateS.position.y = 0.045; plateS.receiveShadow = true; plat.add(plateS);

    /* ---- the points: several thousand soft dots plus a short comet trail behind each, the whole motion in the vertex shader (a pure function of the cycle time) ---- */
    var data = buildParticles(compact ? 4800 : 9000), n = data.n;
    var PX = P.dpr(2);
    var U = {
      uCyc: { value: 0 }, uFill: { value: 0 }, uFormR: { value: FORM_R }, uSym: { value: SW / 2 }, uPx: { value: PX }, uSz: { value: compact ? 1.35 : 1.5 },
      uYd: { value: YD }, uYc: { value: YC }, uPhi0: { value: 0.1 }, uPhiH: { value: Math.PI / 2 + LEAN }, uZh: { value: DEP / 2 + 0.012 },
      uG: { value: new THREE.Vector3(G0, G_SPREAD, G_DUR) }, uR: { value: new THREE.Vector3(R0, R_SPREAD, R_DUR) },
      uC0: { value: new THREE.Color(0x012e78) }, uC1: { value: new THREE.Color(0x0a52c7) }, uC2: { value: new THREE.Color(0x3d78d8) }
    };
    var VERT =
      'attribute vec4 aForm;attribute vec4 aTgt;attribute float aEnd;varying vec4 vCol;\n' +
      'uniform float uCyc,uFill,uFormR,uSym,uPx,uSz,uYd,uYc,uPhi0,uPhiH,uZh,uTr;uniform vec3 uG,uR;uniform vec3 uC0,uC1,uC2;\n' +
      'float q5(float t){t=clamp(t,0.,1.);return t*t*t*(t*(t*6.-15.)+10.);}\n' +
      /* where this point is at cycle time c: disc (Fermat lattice with a slow ripple) -> ribbons -> the mark; sK is its own progress 0..1 */
      'vec3 place(float c,out float sK){\n' +
      'float rot=(c<12.?c:c-24.)*.26179939,wv=c*.78539816;\n' +
      'vec2 Bt=vec2(aTgt.x,-aTgt.y)*uSym;float rB=length(Bt),aB=atan(Bt.y,Bt.x);\n' +
      'float dsc=sqrt(aForm.x);\n' +
      'float e1=q5((c-(uG.x+dsc*uG.y))/uG.z);float e2=q5((c-(uR.x+(1.-dsc)*uR.y))/uR.z);sK=e1*(1.-e2);\n' +
      'float rD=sqrt(aForm.x)*(1.+(aForm.w-.5)*.07);\n' +
      'float dd=aForm.y-aB;dd-=6.2831853*floor((dd+3.1415927)/6.2831853);\n' +
      'float al=aB+(dd+rot+(aForm.z-.5)*.03/max(rD,.25))*(1.-sK);float rr=mix(rD*uFormR,rB,sK);\n' +
      'float phi=mix(uPhi0,uPhiH,sK);float cp=cos(phi),sp=sin(phi);\n' +
      'vec3 eU=vec3(1.,0.,0.),eV=vec3(0.,sp,cp),eN=vec3(0.,-cp,sp);\n' +
      'float wave=(.62*sin(rD*5.6-wv)+.38*sin(rD*3.3+wv*.7+1.7))*.055*uFormR*(1.-sK);\n' +
      'float ph=c*.26179939;float held=smoothstep(.97,1.,sK);\n' +                  // 2 pi / 24: whole multiples of it keep the loop seamless
      'vec3 p=vec3(0.,mix(uYd,uYc,sK),0.)+rr*cos(al)*eU+rr*sin(al)*eV-wave*eN+eN*uZh*sK;\n' +
      'p+=(eU*sin(ph*6.+aForm.w*40.)+eV*cos(ph*6.+aForm.w*57.))*.0032*held;\n' +    // the faint living grain: under half a pixel
      'return p;}\n' +
      'void main(){\n' +
      'float sK;vec3 ctr=place(uCyc,sK);\n' +
      'if(aEnd>.5){float s2;vec3 tl=place(mod(uCyc-uTr+24.,24.),s2);vec3 dv=tl-ctr;float ln=length(dv);ctr+=dv*min(1.,.03/max(ln,1e-4));}\n' +
      'gl_Position=projectionMatrix*modelViewMatrix*vec4(ctr,1.);\n' +
      'float held=smoothstep(.97,1.,sK);float ph=uCyc*.26179939;\n' +
      'float shim=.5+.5*sin(ph*12.+aTgt.x*5.-aTgt.y*3.2+aForm.w*1.6);\n' +
      'float field=.5+.5*sin(aTgt.x*2.3+aTgt.y*1.7);\n' +
      'float tone=mix(.1+.55*aForm.z,.3+.26*field+.14*aForm.z+.16*shim,sK);\n' +
      'vec3 c=mix(uC0,uC1,tone);c=mix(c,uC2,held*uFill*pow(shim,5.)*.5*aForm.w);\n' +
      'float on=held*uFill;float a=mix(.9,.7,on)*(.88+.12*aForm.w);\n' +
      'a*=1.-.7*on*aTgt.z;\n' +                                                      // once the solid is there the contour points step back: the edge is the solid\'s
      'if(uTr>0.)a*=.22*(1.-aEnd);\n' +                                             // the trail: a short tail that fades out behind the head
      'vCol=vec4(c,a);\n' +
      'gl_PointSize=uSz*(.85+.35*aForm.w)*uPx;\n' +
      '}';
    var FRAG =
      'varying vec4 vCol;uniform float uTr;\n' +
      'void main(){float k=1.;if(uTr<=0.){float d=length(gl_PointCoord-.5)*2.;k=1.-smoothstep(.5,1.,d);if(k<.01)discard;}\n' +
      'gl_FragColor=vec4(vCol.rgb,vCol.a*k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
    function pmat(tr) {
      var u = {}; for (var k in U) u[k] = U[k]; u.uTr = { value: tr };
      return new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: true, vertexShader: VERT, fragmentShader: FRAG });
    }
    function dbl(a, k) { var o = new Float32Array(a.length * 2); o.set(a, 0); o.set(a, a.length); return o; }
    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); pg.setAttribute('aEnd', new THREE.BufferAttribute(new Float32Array(n), 1));
    pg.setAttribute('aForm', new THREE.BufferAttribute(data.aForm, 4)); pg.setAttribute('aTgt', new THREE.BufferAttribute(data.aTgt, 4));
    var dust = new THREE.Points(pg, pmat(0)); dust.frustumCulled = false; dust.renderOrder = 4; machine.add(dust);
    var lg = new THREE.BufferGeometry(), endA = new Float32Array(n * 2); for (var ei = n; ei < n * 2; ei++) endA[ei] = 1;
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); lg.setAttribute('aEnd', new THREE.BufferAttribute(endA, 1));
    lg.setAttribute('aForm', new THREE.BufferAttribute(dbl(data.aForm), 4)); lg.setAttribute('aTgt', new THREE.BufferAttribute(dbl(data.aTgt), 4));
    // two vertices per point: [i] is the head, [n + i] the tail (indices pair them up)
    var li = new Uint32Array(n * 2); for (var ii = 0; ii < n; ii++) { li[ii * 2] = ii; li[ii * 2 + 1] = n + ii; }
    lg.setIndex(new THREE.BufferAttribute(li, 1));
    var trails = new THREE.LineSegments(lg, pmat(0.055)); trails.frustumCulled = false; trails.renderOrder = 3; machine.add(trails);

    /* ---- the solid mark under the points: the symbol in anodised deep-blue metal, a thin smooth plate; it fades in as the points settle ---- */
    var solid = null, solidMat = KIT.anodised();
    (function () {
      var SVGL = THREE.Addons && THREE.Addons.SVGLoader; if (!SVGL) return;
      var doc = new SVGL().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="' + P.brand.symbolPath + '"/></svg>'), shapes = [];
      doc.paths.forEach(function (p) { shapes = shapes.concat(SVGL.createShapes(p)); });
      var k = (SW / 2) / HALF, bv = 0.03 / k;                              // the extrusion is built in symbol units: sizes in scene units are divided by k
      var g = new THREE.ExtrudeGeometry(shapes, { depth: (DEP - 0.06) / k, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 3, curveSegments: 10 });
      g.translate(-CX, -CY, -(DEP - 0.06) / k / 2); g.scale(k, k, k); g.rotateX(Math.PI);
      solidMat.color.set(0x123a8e);
      solidMat.transparent = true; solidMat.opacity = 0;
      solid = new THREE.Mesh(g, solidMat); solid.position.y = YC; solid.rotation.x = -LEAN; solid.renderOrder = 1; solid.castShadow = true; solid.receiveShadow = true; solid.visible = false; machine.add(solid);
    })();

    /* ---- the soft floor: the same real shadow and faint pool of light the instrument stands on ---- */
    var YG = -0.9;
    /* the dish's own soft shadow on the floor: drawn as a falloff (not cast), so the mark's shadow never lands as a stray spot beside the dish */
    var floorS = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vF;void main(){vF=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vF;void main(){vec2 q=vF-vec2(.22,-.12);float r=length(q);gl_FragColor=vec4(.086,.161,.369,.2*(1.-smoothstep(1.55,2.75,r)));}'
    }));
    floorS.rotation.x = -Math.PI / 2; floorS.position.y = YG; scene.add(floorS);
    var pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vP;void main(){float r=length(vP);float a=.15*pow(1.-smoothstep(0.,3.6,r),2.2);gl_FragColor=vec4(mix(vec3(.5,.7,1.),vec3(.3,.5,.95),smoothstep(0.,3.6,r)),a);}'
    }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = YG + 0.01; pool.renderOrder = -1; scene.add(pool);

    /* ---------------------------------------------------------------- one frame: a pure function of time ---------------------------------------------------------------- */
    function smooth(a, b, x) { return sstep(a, b, x); }
    var W = 0, H = 0, lastSecs = 0, lastSettled = false, TARGET = new THREE.Vector3(0, 1.14, 0), ELEV = 21 * Math.PI / 180, VIEWW = 6;
    function placeCamera(yaw, elev) {
      var asp = camera.aspect, D = (VIEWW / 2) / (Math.tan(camera.fov * Math.PI / 360) * asp);
      camera.position.set(TARGET.x + D * Math.sin(yaw) * Math.cos(elev), TARGET.y + D * Math.sin(elev), TARGET.z + D * Math.cos(yaw) * Math.cos(elev));
      camera.lookAt(TARGET); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    }
    function draw(secs, settled) {
      if (!W) return;
      lastSecs = secs; lastSettled = !!settled;
      var cyc = settled ? SETTLED : ((secs % T) + T) % T, Tt = secs + HM.B;
      var fill = smooth(FILL_IN[0], FILL_IN[1], cyc) * (1 - smooth(FILL_OUT[0], FILL_OUT[1], cyc));
      U.uCyc.value = cyc; U.uFill.value = fill;
      if (solid) { solid.visible = fill > 0.004; solidMat.opacity = fill; }
      inlayU.uT.value = Tt; inlayU.uAmt.value = fill * (0.6 + 0.4 * Math.sin(Tt * TAU / HM.B));
      var bw = settled ? 0 : 1;
      machine.position.y = bw * 0.05 * Math.sin(Tt * HM.W * 2);
      machine.rotation.set(bw * 0.022 * Math.sin(Tt * HM.W * 1.5), 0, bw * 0.022 * Math.sin(Tt * HM.W * 1.25));
      var cam = HM.camera(Tt, art, settled || reduced);
      placeCamera(cam.yaw, ELEV + cam.pitch);
      scene.environmentRotation.set(0, Tt * HM.W * 0.5, 0);
      scene.updateMatrixWorld(true);
      renderer.render(scene, camera);
    }
    function resize() {
      var r = art.getBoundingClientRect(); if (!r.width || !r.height) return false;
      W = Math.round(r.width); H = Math.round(r.height);
      renderer.setPixelRatio(P.dpr(2)); renderer.setSize(W, H, false);
      camera.aspect = W / H; VIEWW = Math.max(6.35, 5.9 * camera.aspect);
      placeCamera(0, ELEV);
      draw(lastSecs, lastSettled);
      return true;
    }

    /* ---- run ---- */
    var anim = null;
    function runMotion() {
      if (anim || reduced) return;
      anim = P.animate(art, function (now, dt, secs) { draw(secs, false); }, { rootMargin: '60px' });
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
