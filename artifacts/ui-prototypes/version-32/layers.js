/* The three layers: three tiers of a levitating precision instrument on one axis.
   Infrastructure: a platform with a ring of data blocks that slide and re-index.  World models: a lattice sphere with a living core inside armillary rings.
   Research agents: small bright bodies on changing orbits.  A beam rises on the axis; pulses spiral back down the outside.
   Materials are opaque satin ceramic, satin metal and anodised blue metal (no glass). Every frame is a pure function of `secs` (?freeze=S draws exactly that moment, for verification).
   WebGL through the local three.js bundle, classic script, no network; everything is built in code. */
(function () {
  'use strict';
  var P = window.PIAI, root = document.getElementById('layers');
  if (!P || !root) return;
  var HM = P.studio;                                // studio.js: one clock, one pointer, one studio (shared with the other figures)
  var layers = P.copy.layers;                       // top to bottom: agents, models, infra
  var reduced = P.reducedMotion;
  var CHIP = ['#a9c6f4', '#a9c6f4', '#a9c6f4'];

  /* ---------------------------------------------------------------- markup */
  P.view(root, function () {
    var rows = layers.map(function (l, i) {
      return '<li data-layer="' + l.id + '" style="--d:' + (0.25 + i * 0.12).toFixed(2) + 's;--chip:' + CHIP[i] + '"><h3 class="ls-name">' + P.html(l.name) + '</h3><p class="ls-text">' + P.html(l.text) + '</p></li>';
    }).join('');
    return '<div class="ls">' +
      '<header class="ls-head wrap" data-reveal><h2>' + P.th('layers.h') + '</h2></header>' +
      '<div class="ls-stage">' +
        '<div class="ls-fig" data-keep role="img" aria-label="' + P.esc(P.t('layers.fig')) + '"><canvas class="ls-canvas" aria-hidden="true"></canvas></div>' +
        '<ol class="ls-rows">' + rows + '</ol>' +
      '</div>' +
    '</div>';
  });
  var stage = root.querySelector('.ls-stage'), fig = root.querySelector('.ls-fig'), canvas = root.querySelector('.ls-canvas');

  /* ---------------------------------------------------------------- load three.js only when the figure is near; any failure leaves the three layers as a plain list */
  function fail() { stage.classList.add('no-gl'); stage.classList.add('is-ready'); }
  HM.lazyScene(root, { margin: '900px 0px' }, init, fail);

  /* ---------------------------------------------------------------- scene */
  function init() {
    var THREE = window.THREE;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    var KIT = HM.kit(THREE); KIT.setup(renderer);

    var TAU = Math.PI * 2;
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(16, 1, 10, 140);
    var machine = new THREE.Group(); scene.add(machine);
    var YF = [0, 2.8, 5.6];                           // tier floors: infrastructure, world models, agents
    var CY = [0.3, YF[1] + 1.35, YF[2] + 1.35];       // visual centres of the tiers' contents
    var BEAM0 = 0.3, BEAM1 = YF[2] + 2.5, YG = -1.0;
    function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    function wrapPi(a) { return a - TAU * Math.floor((a + Math.PI) / TAU); }

    /* the studio (environment, key light, fill) is shared with the other figures: studio.js */
    KIT.studio(renderer, scene);

    /* ---------------------------------------------------------------- geometry */
    function ringProfile(rIn, rOut, h, b, gr) {
      var pts = [], glow = [], E = 0.003, N = 5, hh = h / 2;
      function add(x, y, g) { pts.push(new THREE.Vector2(x, y)); glow.push(g || 0); }
      function arc(cx, cy, a0, a1) { for (var i = 1; i <= N; i++) { var a = a0 + (a1 - a0) * i / N; add(cx + Math.cos(a) * b, cy + Math.sin(a) * b); } }
      var disc = rIn <= 0;
      add(disc ? 0 : rIn + b, -hh);
      if (gr.bot) { var g = gr.bot; add(g[0] - g[1] / 2, -hh); add(g[0] - g[1] / 2 + E, -hh + g[2], 1); add(g[0] + g[1] / 2 - E, -hh + g[2], 1); add(g[0] + g[1] / 2, -hh); }
      add(rOut - b, -hh);
      arc(rOut - b, -hh + b, -Math.PI / 2, 0);
      if (gr.out) { var o = gr.out; add(rOut, o[0] - o[1] / 2); add(rOut - o[2], o[0] - o[1] / 2 + E, 1); add(rOut - o[2], o[0] + o[1] / 2 - E, 1); add(rOut, o[0] + o[1] / 2); }
      add(rOut, hh - b);
      arc(rOut - b, hh - b, 0, Math.PI / 2);
      if (gr.top) { var t = gr.top; add(t[0] + t[1] / 2, hh); add(t[0] + t[1] / 2 - E, hh - t[2], 1); add(t[0] - t[1] / 2 + E, hh - t[2], 1); add(t[0] - t[1] / 2, hh); }
      if (gr.top2) { var t2 = gr.top2; add(t2[0] + t2[1] / 2, hh); add(t2[0] + t2[1] / 2 - E, hh - t2[2], 1); add(t2[0] - t2[1] / 2 + E, hh - t2[2], 1); add(t2[0] - t2[1] / 2, hh); }
      if (disc) add(0, hh);
      else { add(rIn + b, hh); arc(rIn + b, hh - b, Math.PI / 2, Math.PI); add(rIn, -hh + b); arc(rIn + b, -hh + b, Math.PI, Math.PI * 1.5); }
      return { pts: pts, glow: glow };
    }
    function ringGeo(rIn, rOut, h, b, gr, seg) {
      var pr = ringProfile(rIn, rOut, h, b, gr || {}), g = new THREE.LatheGeometry(pr.pts, seg || 160);
      var n = pr.pts.length, cnt = g.attributes.position.count, a = new Float32Array(cnt);
      for (var i = 0; i < cnt; i++) a[i] = pr.glow[i % n];
      g.setAttribute('aGlow', new THREE.BufferAttribute(a, 1));
      return g;
    }
    function hullGeo(rTop, rBot, h) {                 // a smooth bowl hanging under a tier
      var pts = [new THREE.Vector2(0, -h), new THREE.Vector2(rBot * 0.5, -h)], i, n = 18;
      for (i = 0; i <= n; i++) { var u = i / n, e = Math.pow(u, 0.62); pts.push(new THREE.Vector2(rBot * 0.5 + (rTop - rBot * 0.5) * e, -h + h * u)); }
      pts.push(new THREE.Vector2(0, 0));
      var g = new THREE.LatheGeometry(pts, 96), c = g.attributes.position.count; g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(c), 1)); return g;
    }
    function rrShape(w, d, r) {
      var s = new THREE.Shape(), x = -w / 2, y = -d / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
      s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
      s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
      s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
      return s;
    }
    function extrude(shape, h, bev, segs) {           // plan shape extruded up (y), centred, bevelled
      var g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: segs || 4, curveSegments: 12 });
      g.rotateX(-Math.PI / 2); g.computeBoundingBox();
      g.translate(0, -(g.boundingBox.min.y + g.boundingBox.max.y) / 2, 0);
      var flat = g.attributes.normal.array.slice(0);
      g = THREE.Addons.BufferGeometryUtils.toCreasedNormals(g, 0.75);
      var nn = g.attributes.normal.array;
      for (var i = 0; i < nn.length; i += 3) { var ay = Math.abs(flat[i + 1]); if (ay > 0.9999 || ay < 0.0001) { nn[i] = flat[i]; nn[i + 1] = flat[i + 1]; nn[i + 2] = flat[i + 2]; } }
      g.attributes.normal.needsUpdate = true;
      return g;
    }

    /* ---------------------------------------------------------------- materials: satin white ceramic (main), brushed anodised blue (thin accents), luminous inlays and a fine dial scale in the shader */
    var UT = { value: 0 };
    var ringMats = [[], [], []], waveMats = [[], [], []];                      // per tier, for the glow boost
    var ceramic = KIT.ceramic, anodised = KIT.anodised, satin = KIT.satin;
    function inlay(m, o, tier) {                      // o: spd, count, gain, base, tick, tickAmt, tr:[r0,r1], col
      var u = { uT: UT, uSpd: { value: o.spd || 0 }, uCount: { value: o.count == null ? 2 : o.count }, uGain: { value: o.gain == null ? 1.5 : o.gain }, uBase: { value: o.base == null ? 0.38 : o.base },
        uBoost: { value: 1 }, uGc: { value: new THREE.Color(o.col || 0x2f7bff) }, uTick: { value: o.tick || 0 }, uTickAmt: { value: o.tickAmt == null ? 0.2 : o.tickAmt }, uTR: { value: new THREE.Vector2(o.tr ? o.tr[0] : 0, o.tr ? o.tr[1] : 0) }, uGr: { value: o.gr || 0 }, uWr: { value: -1 }, uWa: { value: 0 } };
      m.userData.u = u;
      m.customProgramCacheKey = function () { return 's3ring2'; };
      m.onBeforeCompile = function (sh) {
        for (var k in u) sh.uniforms[k] = u[k];
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;varying float vG;varying float vAng;varying vec3 vLn;varying vec3 vLp;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aGlow;vAng=atan(position.z,position.x);vLn=normal;vLp=position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;varying float vAng;varying vec3 vLn;varying vec3 vLp;\n' +
          'uniform float uT,uSpd,uCount,uGain,uBase,uBoost,uTick,uTickAmt,uGr,uWr,uWa;uniform vec3 uGc;uniform vec2 uTR;\n' +
          'float s3pulse(float a){float s=0.;for(int k=0;k<4;k++){if(float(k)>=uCount)break;float h=uT*uSpd+float(k)*6.2831853/uCount;float d=mod(a-h+3.1415927,6.2831853)-3.1415927;s+=d<0.?exp(d/.7):exp(-d*d/.008);}return s;}')
          .replace('#include <color_fragment>', '#include <color_fragment>\n' +
            'if(uTick>.5){float tf=smoothstep(.85,.95,abs(vLn.y));float rr=length(vLp.xz);float band=smoothstep(uTR.x-.01,uTR.x,rr)*(1.-smoothstep(uTR.y,uTR.y+.01,rr));' +
            'float x=vAng*uTick/6.2831853;float fw=fwidth(x);float fade=1.-smoothstep(.09,.2,fw);float w=min(fw,.2);float dd=abs(fract(x+.5)-.5);float ln=1.-smoothstep(0.,w*1.2+.15,dd);' +
            'float x5=x/5.;float w5=min(fwidth(x5),.2);float d5=abs(fract(x5+.5)-.5);float mj=1.-smoothstep(0.,w5*1.2+.025,d5);' +
            'float tm=tf*band*(ln*.5+mj*.7)*fade;if(uTickAmt<0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.82,1.),tm*-uTickAmt);else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.27,.66),tm*uTickAmt);}')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' +
            '{float I=uBase+uGain*s3pulse(vAng);I*=uBoost;vec3 gc=mix(uGc,vec3(.62,.86,1.),clamp((I-1.1)*.45,0.,.8));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.12,.45),vG*.9);totalEmissiveRadiance+=vG*gc*min(I,2.2)*.8;if(uGr>0.){float rg=length(vLp.xz);float hal=exp(-pow((rg-uGr)/.16,2.))*smoothstep(.85,.95,abs(vLn.y));totalEmissiveRadiance+=hal*gc*I*.1;}if(uWr>=0.){float rg2=length(vLp.xz);float wv=exp(-pow((rg2-uWr)/.12,2.))*uWa*smoothstep(.85,.95,abs(vLn.y));totalEmissiveRadiance+=wv*vec3(.35,.68,1.)*1.1;}}');
      };
      if (tier != null) ringMats[tier].push(m);
      if (tier != null && o.wave) waveMats[tier].push(m);
      return m;
    }
    function put(parent, geo, mat, x, y, z, cast) {
      var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = cast !== false; m.receiveShadow = true; parent.add(m); return m;
    }

    /* ---------------------------------------------------------------- tiers */
    var tg = YF.map(function (y) { var g = new THREE.Group(); g.position.y = y; machine.add(g); return g; });
    var gimbals = [];                                 // tilting, spinning rings
    function gimbal(tier, cy, R, wd, ht, mat, o) {
      var tilt = new THREE.Group(); tilt.position.y = cy - YF[tier]; tg[tier].add(tilt);
      var geo = ringGeo(R - wd / 2, R + wd / 2, ht, Math.min(ht * 0.4, wd * 0.34), { top: [R, wd * 0.28, 0.025], bot: [R, wd * 0.28, 0.025] });
      var ring = put(tilt, geo, mat, 0, 0, 0);
      var g = { tilt: tilt, ring: ring, ax: o.ax, az: o.az, ea: o.ea || 0.1, eb: o.eb || 0.1, w1: o.w1 || 0.31, w2: o.w2 || 0.27, p: o.p || 0, spin: o.spin || 0.3, R: R };
      gimbals.push(g); return g;
    }
    function satellite(g, ang, r, mat) { var s = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat); s.position.set(Math.cos(ang) * g.R, 0, Math.sin(ang) * g.R); s.castShadow = true; g.ring.add(s); return s; }
    function glossBlue() { return new THREE.MeshPhysicalMaterial({ color: 0x1a5bd8, roughness: 0.2, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1, emissive: new THREE.Color(0x3c86ff), emissiveIntensity: 0.35 }); }
    function pearl() { return new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }); }

    /* a platform: white ceramic outer ring with a luminous inlay and a blue dial scale, a thin anodised pinstripe, an inner plate, a hub where the beam passes */
    function platform(tier, R, o) {
      var g = tg[tier];
      put(g, ringGeo(R - 0.6, R, 0.26, 0.08, { top: [R - 0.34, 0.1, 0.06], top2: [R - 0.46, 0.03, 0.04] }), inlay(ceramic(), { spd: o.spd, count: 3, gain: 2.0, base: 1.0, tick: o.tick, tickAmt: 0.85, tr: [R - 0.22, R - 0.09], gr: R - 0.34, col: 0x1f7bff, wave: true }, tier), 0, 0, 0);
      put(g, ringGeo(R - 0.8, R - 0.62, 0.18, 0.04, { top: [R - 0.71, 0.03, 0.02] }), inlay(anodised(), { spd: -o.spd * 1.5, count: 3, gain: 2.2, base: 0.55, col: 0x39a0ff }, tier), 0, 0, 0);
      put(g, ringGeo(0, R - 0.82, 0.14, 0.04, { top: [R - 1.1, 0.05, 0.03], top2: [o.pr, 0.04, 0.03] }), inlay(satin(), { spd: -o.spd * 0.8, count: 2, gain: 1.8, base: 0.7, col: 0x2f8cff, wave: true }, tier), 0, -0.03, 0);
      return g;
    }

    /* ---- tier 0: infrastructure ---- */
    var blocks = [], slats = [];
    var R0 = 2.9, R1 = 2.5, R2 = 2.0;
    (function () {
      var g = platform(0, R0, { spd: 0.55, tick: 144, pr: 0.8 });
      put(g, ringGeo(1.18, 1.98, 0.1, 0.03, {}), anodised(), 0, 0.085, 0);
      put(g, ringGeo(0, 0.4, 0.24, 0.05, { top: [0.2, 0.05, 0.04] }), inlay(ceramic(), { spd: 1.2, count: 3, gain: 1.0, base: 0.8 }, 0), 0, 0.17, 0);
      var bg = extrude(rrShape(0.56, 0.3, 0.07), 0.46, 0.04, 4), sg = extrude(rrShape(0.26, 0.13, 0.045), 0.46, 0.03, 3);
      function instanced(geo, mat, n) {
        var gg = geo.clone(); var attr = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); attr.setUsage(THREE.DynamicDrawUsage); gg.setAttribute('aHot', attr);
        mat.customProgramCacheKey = function () { return 's3hot'; };
        mat.onBeforeCompile = function (sh) {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHot;varying float vHot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHot=aHot;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHot;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vHot*vec3(.16,.42,1.)*.95;');
        };
        var im = new THREE.InstancedMesh(gg, mat, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); return im;
      }
      var NB = 30, NW = 24, nBlue = 0, i;
      for (i = 0; i < NB; i++) if (i % 6 === 2) nBlue++;
      var white = instanced(bg, ceramic(), NB - nBlue), blue = instanced(bg, anodised(), nBlue), slat = instanced(sg, ceramic(), NW);
      var wi = 0, bi = 0;
      for (i = 0; i < NB; i++) { var isB = i % 6 === 2; blocks.push({ i: i, mesh: isB ? blue : white, k: isB ? bi++ : wi++ }); }
      for (i = 0; i < NW; i++) slats.push({ i: i });
      blocks.meshes = [white, blue]; blocks.slat = slat;
    })();

    /* ---- tier 1: world models ---- */
    var sphereMesh, sphereU, SR = 0.84;
    (function () {
      var g = platform(1, R1, { spd: -0.5, tick: 120, pr: 0.6 });
      put(g, ringGeo(0, 0.36, 0.2, 0.04, { top: [0.2, 0.04, 0.03] }), inlay(ceramic(), { spd: 1.0, count: 3, gain: 1.0, base: 0.8 }, 1), 0, 0.15, 0);
      var gA = gimbal(1, CY[1], 1.34, 0.12, 0.09, inlay(ceramic(), { spd: 1.1, count: 2, gain: 2.0, base: 0.55, tick: 96, tickAmt: 0.5, tr: [1.28, 1.4], col: 0x2a8cff }, 1), { ax: 0.6, az: 0.14, spin: 0.26, p: 0.4, w1: 0.31, w2: 0.24 });
      var gB = gimbal(1, CY[1], 1.1, 0.09, 0.075, inlay(satin(), { spd: -1.3, count: 2, gain: 2.0, base: 0.9, col: 0x2a8cff }, 1), { ax: -0.55, az: 0.95, spin: -0.38, p: 1.7, w1: 0.27, w2: 0.36 });
      var gC = gimbal(1, CY[1], 0.97, 0.09, 0.08, inlay(ceramic(), { spd: 1.5, count: 2, gain: 2.0, base: 0.5 }, 1), { ax: 1.3, az: -0.55, spin: 0.5, p: 3.1, w1: 0.4, w2: 0.3 });
      satellite(gA, 0.8, 0.095, pearl()); satellite(gB, 2.6, 0.07, glossBlue()); satellite(gC, 4.4, 0.06, pearl()); satellite(gA, 3.9, 0.055, glossBlue());
      /* the living field: a frosted satin shell lit from within; flowing domain-warped contour lines run over it like a field being learned */
      sphereU = { uT: UT, uCam: { value: new THREE.Vector3() }, uBoost: { value: 0 } };
      var sm = new THREE.ShaderMaterial({
        uniforms: sphereU,
        vertexShader: 'varying vec3 vO;varying vec3 vNw;void main(){vO=position;vNw=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'uniform float uT,uBoost;uniform vec3 uCam;varying vec3 vO;varying vec3 vNw;',
          'vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}',
          'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);float a=dot(h33(i),vec3(1.)),b=dot(h33(i+vec3(1,0,0)),vec3(1.)),c=dot(h33(i+vec3(0,1,0)),vec3(1.)),d=dot(h33(i+vec3(1,1,0)),vec3(1.));float e=dot(h33(i+vec3(0,0,1)),vec3(1.)),f2=dot(h33(i+vec3(1,0,1)),vec3(1.)),g=dot(h33(i+vec3(0,1,1)),vec3(1.)),h=dot(h33(i+vec3(1,1,1)),vec3(1.));return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,f2,f.x),mix(g,h,f.x),f.y),f.z)/3.;}',
          'float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}',
          'void main(){',
          '  vec3 N=normalize(vNw);vec3 n=normalize(vO);vec3 L=normalize(vec3(-.45,.78,.5));vec3 V=normalize(uCam-vO);',
          '  float ndv=max(dot(n,V),0.);',
          '  vec3 p=n*1.7;',
          '  vec3 w=vec3(fbm(p+vec3(0.,uT*.1,0.)),fbm(p+vec3(5.2,1.3,0.)-vec3(uT*.08,0.,0.)),fbm(p+vec3(9.1,4.,2.)+vec3(0.,0.,uT*.07)));',
          '  float f=fbm(p*1.2+w*2.0+vec3(0.,-uT*.16,0.));',
          '  float k=f*9.;float fw=fwidth(k);float c=abs(fract(k)-.5)*2.;',
          '  float line=smoothstep(.78-fw,.96,c)*(1.-smoothstep(.3,.8,fw));',
          '  float fil=smoothstep(.25,.85,f);',
          '  float breath=.5+.5*sin(uT*.9);',
          '  float inner=pow(ndv,1.25)*(.5+.5*fil)*(.88+.12*breath)+uBoost*.3*ndv;',
          '  vec3 cer=vec3(.97,.978,.995);float lam=max(dot(N,L),0.);vec3 shell=cer*(.62+.38*(.3+.7*lam));',
          '  vec3 glow=mix(vec3(.15,.4,.9),vec3(.38,.76,.97),fil);glow+=vec3(.55,.78,1.)*pow(ndv,7.)*.55;',
          '  vec3 col=mix(shell,glow,clamp(inner*1.05,0.,.95));',
          '  col=mix(col,vec3(.16,.4,.9),line*.4*(1.-inner));col=mix(col,vec3(.82,.95,1.),line*.7*inner);',
          '  vec3 Hh=normalize(L+V);float spec=pow(max(dot(N,Hh),0.),90.)*.45;float fres=pow(1.-ndv,3.);',
          '  col+=spec;col=mix(col,vec3(.86,.93,1.),fres*.45);',
          '  gl_FragColor=vec4(col,1.);',
          '}'
        ].join('\n')
      });
      sphereMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), sm); sphereMesh.scale.setScalar(SR); sphereMesh.position.set(0, CY[1] - YF[1], 0); sphereMesh.castShadow = true; g.add(sphereMesh);
    })();

    /* ---- tier 2: research agents ---- */
    var agents = [];
    (function () {
      var g = platform(2, R2, { spd: 0.6, tick: 96, pr: 0.5 });
      put(g, ringGeo(0, 0.32, 0.2, 0.04, { top: [0.18, 0.04, 0.03] }), inlay(ceramic(), { spd: 1.0, count: 3, gain: 1.0, base: 0.8 }, 2), 0, 0.15, 0);
      gimbal(2, CY[2], 1.22, 0.11, 0.085, inlay(ceramic(), { spd: -1.0, count: 2, gain: 2.0, base: 0.55, tick: 84, tickAmt: 0.5, tr: [1.16, 1.28], col: 0x2a8cff }, 2), { ax: 0.5, az: -0.12, spin: -0.3, p: 0.9, w1: 0.33, w2: 0.26 });
      gimbal(2, CY[2], 1.0, 0.085, 0.07, inlay(satin(), { spd: 1.2, count: 2, gain: 2.0, base: 0.9, col: 0x2a8cff }, 2), { ax: -0.45, az: 0.95, spin: 0.4, p: 2.4, w1: 0.37, w2: 0.3 });
      put(g, ringGeo(0, 0.3, 0.07, 0.025, { top: [0.12, 0.04, 0.02] }), inlay(ceramic(), { spd: 1.0, count: 3, gain: 1.0, base: 0.9 }, 2), 0, BEAM1 - YF[2] + 0.05, 0);
      var sp = [   // radius per plan, speed, phase, tilt a, tilt b (two plans), size
        { r: [0.92, 0.66, 0.84], w: 1.35, ph: 0.0, a: [0.5, 1.2, -0.7], b: [0.2, -0.6, 0.9], s: 0.2 },
        { r: [0.66, 0.9, 0.58], w: -1.6, ph: 1.8, a: [-0.9, 0.4, 1.1], b: [0.8, 0.1, -0.5], s: 0.17 },
        { r: [1.0, 0.76, 0.92], w: 1.05, ph: 3.5, a: [1.3, -0.4, 0.3], b: [-0.5, 1.0, 0.4], s: 0.18 },
        { r: [0.54, 0.8, 0.5], w: -1.9, ph: 5.0, a: [0.1, 0.9, -1.2], b: [-0.9, -0.2, 0.7], s: 0.15 }
      ];
      sp.forEach(function (s, k) {
        var mat = new THREE.MeshPhysicalMaterial({ color: k % 2 ? 0x8cc8ff : 0x9db8ff, roughness: 0.16, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(k % 2 ? 0x1f8cff : 0x2f5cff), emissiveIntensity: 1.15, envMapIntensity: 1.1 });
        var m = new THREE.Mesh(new THREE.SphereGeometry(s.s, 40, 28), mat); m.castShadow = true; machine.add(m);
        agents.push({ s: s, m: m, trail: null });
      });
    })();

    /* ---- the soft floor: a real shadow and a faint pool of light beneath the instrument ---- */
    var floorS = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShadowMaterial({ opacity: 0.15, color: 0x16295e }));
    floorS.material.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFp=position.xy;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFp;').replace('#include <dithering_fragment>', 'gl_FragColor.a*=1.-smoothstep(1.2,3.1,length(vFp));\n#include <dithering_fragment>'); };
    floorS.rotation.x = -Math.PI / 2; floorS.position.y = YG; floorS.receiveShadow = true; machine.add(floorS);
    var pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vP;uniform float uT;void main(){float r=length(vP);float a=.15*pow(1.-smoothstep(0.,3.6,r),2.2);gl_FragColor=vec4(mix(vec3(.5,.7,1.),vec3(.3,.5,.95),smoothstep(0.,3.6,r)),a);}',
      uniforms: { uT: UT }
    }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = YG + 0.01; pool.renderOrder = -1; machine.add(pool);

    /* ---------------------------------------------------------------- light: the rising column, the return helix, halos */
    var beamMat = function (pw, a, k, w) {
      return new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { uT: UT, uA: { value: a }, uP: { value: pw }, uK: { value: k } },
        vertexShader: 'varying vec3 vN;varying vec3 vV;varying float vY;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vY=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*mv;}',
        fragmentShader: 'uniform float uT,uA,uP,uK;varying vec3 vN;varying vec3 vV;varying float vY;void main(){float f=abs(dot(normalize(vN),normalize(vV)));float prof=pow(f,uP);float bands=0.;for(int k=0;k<3;k++){float yp=fract(uT/6.0+float(k)/3.)*(' + (BEAM1 - BEAM0 + 3).toFixed(2) + ')+' + (BEAM0 - 1.5).toFixed(2) + ';float d=(vY-yp)/.55;bands+=exp(-d*d);}' +
          'float endf=smoothstep(' + BEAM0.toFixed(2) + ',' + (BEAM0 + 0.5).toFixed(2) + ',vY)*(1.-smoothstep(' + (BEAM1 - 0.8).toFixed(2) + ',' + BEAM1.toFixed(2) + ',vY));' +
          'vec3 col=mix(vec3(.2,.5,1.),vec3(.66,.9,1.),clamp(bands,0.,1.));gl_FragColor=vec4(col,prof*(uA+uK*bands)*endf);}'
      });
    };
    var beamGeo = new THREE.CylinderGeometry(1, 1, BEAM1 - BEAM0, 40, 1, true);
    [[0.05, 1.0, 0.55, 0.46], [0.2, 2.0, 0.21, 0.22], [0.7, 1.6, 0.08, 0.09]].forEach(function (c) {
      var b = new THREE.Mesh(beamGeo, beamMat(c[1], c[2], c[3])); b.scale.set(c[0], 1, c[0]); b.position.y = (BEAM0 + BEAM1) / 2; b.renderOrder = 3; machine.add(b);
    });

    /* the return helix: one continuous ribbon of light that leaves the top tier and lands on the base; packets of light run down it */
    var HY0 = YF[2] + 1.9, HY1 = 0.32, HTURNS = 2.0, HA0 = 0.5, HPER = 12, NHEAD = 3;
    var HK = [[0, 3.2], [YF[1], 2.8], [YF[2], 2.28], [HY0 + 1.5, 2.05]];
    function hxR(y) {
      for (var i = 0; i < HK.length - 1; i++) if (y <= HK[i + 1][0]) { var f = sstep(0, 1, (y - HK[i][0]) / (HK[i + 1][0] - HK[i][0])); return HK[i][1] + (HK[i + 1][1] - HK[i][1]) * f; }
      return HK[HK.length - 1][1];
    }
    function hxPos(u, out) { var y = HY0 + (HY1 - HY0) * u, a = HA0 + u * HTURNS * TAU, r = hxR(y); return out.set(Math.cos(a) * r, y, Math.sin(a) * r); }
    function helixGeo(rad, N, sides) {
      var geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * sides * 3), nor = new Float32Array((N + 1) * sides * 3), au = new Float32Array((N + 1) * sides), idx = [];
      var a = new THREE.Vector3(), b = new THREE.Vector3(), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), c = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
      for (var i = 0; i <= N; i++) {
        var u = i / N; hxPos(u, c); hxPos(Math.max(0, u - 0.002), a); hxPos(Math.min(1, u + 0.002), b);
        T.copy(a).sub(b).normalize(); A.crossVectors(T, UPV).normalize(); B.crossVectors(T, A);
        for (var s = 0; s < sides; s++) {
          var th = s / sides * TAU, cx = Math.cos(th), sx = Math.sin(th), v = (i * sides + s) * 3;
          nor[v] = A.x * cx + B.x * sx; nor[v + 1] = A.y * cx + B.y * sx; nor[v + 2] = A.z * cx + B.z * sx;
          pos[v] = c.x + nor[v] * rad; pos[v + 1] = c.y + nor[v + 1] * rad; pos[v + 2] = c.z + nor[v + 2] * rad; au[i * sides + s] = u;
          if (i < N) { var q0 = i * sides + s, q1 = i * sides + (s + 1) % sides, q2 = (i + 1) * sides + s, q3 = (i + 1) * sides + (s + 1) % sides; idx.push(q0, q2, q1, q1, q2, q3); }
        }
      }
      geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('aU', new THREE.BufferAttribute(au, 1));
      return geo;
    }
    function helixMat(a, k, st, pw, wd) {
      return new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { uT: UT, uA: { value: a }, uK: { value: k }, uS: { value: st }, uW: { value: wd } },
        vertexShader: 'attribute float aU;varying float vU;varying float vF;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=pow(abs(dot(n,normalize(-mv.xyz))),' + pw + ');vU=aU;gl_Position=projectionMatrix*mv;}',
        fragmentShader: 'uniform float uT,uA,uK,uS,uW;varying float vU;varying float vF;void main(){float pulse=0.;for(int k=0;k<3;k++){float h=fract(uT/' + HPER.toFixed(1) + '+float(k)/3.);float d=h-vU;pulse+=d>=0.?exp(-d/(.075*uW)):exp(d/.006);}' +
          'float sr=pow(.5+.5*sin(vU*260.-uT*2.2),5.)*(.5+.5*sin(vU*37.+uT*.5));float env=smoothstep(0.,.07,vU)*(1.-smoothstep(.93,1.,vU));' +
          'float al=(uA+uK*pulse+uS*sr)*env*vF;vec3 col=mix(vec3(.18,.46,1.),vec3(.74,.93,1.),clamp(pulse*.9,0.,1.));gl_FragColor=vec4(col,clamp(al,0.,1.));}'
      });
    }
    var helixCore = new THREE.Mesh(helixGeo(0.034, 420, 6), helixMat(0.3, 0.8, 0.6, '1.0', 1.0)); helixCore.frustumCulled = false; helixCore.renderOrder = 5; machine.add(helixCore);
    var helixHalo = new THREE.Mesh(helixGeo(0.15, 420, 8), helixMat(0.05, 0.38, 0.15, '2.0', 1.4)); helixHalo.frustumCulled = false; helixHalo.renderOrder = 4; machine.add(helixHalo);
    var heads = [];
    for (var hi = 0; hi < NHEAD; hi++) heads.push({ bead: new THREE.Mesh(new THREE.SphereGeometry(0.085, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1, emissive: new THREE.Color(0x4a92ff), emissiveIntensity: 1.1 })) });
    heads.forEach(function (h) { machine.add(h.bead); });

    /* a tapered ribbon of light that follows a path (head at sample 0): crisp edges, fades out along its length */
    function makeTrail(n, sides, col) {
      var geo = new THREE.BufferGeometry(), pos = new Float32Array(n * sides * 3), nor = new Float32Array(n * sides * 3), al = new Float32Array(n * sides), wh = new Float32Array(n * sides), idx = [];
      for (var i = 0; i < n - 1; i++) for (var s = 0; s < sides; s++) { var a = i * sides + s, b = i * sides + (s + 1) % sides, c = (i + 1) * sides + s, d = (i + 1) * sides + (s + 1) % sides; idx.push(a, c, b, b, c, d); }
      geo.setIndex(idx);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('aA', new THREE.BufferAttribute(al, 1).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('aW', new THREE.BufferAttribute(wh, 1).setUsage(THREE.DynamicDrawUsage));
      var mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(col) } },
        vertexShader: 'attribute float aA;attribute float aW;varying float vA;varying float vW;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);float f=abs(dot(n,normalize(-mv.xyz)));vA=aA*smoothstep(.0,.5,f);vW=aW;gl_Position=projectionMatrix*mv;}',
        fragmentShader: 'uniform vec3 uC;varying float vA;varying float vW;void main(){gl_FragColor=vec4(mix(uC,vec3(.8,.93,1.),vW),vA);}'
      });
      var mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 6; machine.add(mesh);
      var T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), UPX = new THREE.Vector3(1, 0, 0);
      var pts = []; for (var j = 0; j < n; j++) pts.push(new THREE.Vector3());
      return {
        mesh: mesh,
        update: function (fn, rad, aMax) {              // fn(i, out): position of sample i (0 = head)
          var j2, s2;
          for (j2 = 0; j2 < n; j2++) fn(j2, pts[j2]);
          for (j2 = 0; j2 < n; j2++) {
            var a0 = pts[Math.max(0, j2 - 1)], a1 = pts[Math.min(n - 1, j2 + 1)];
            T.copy(a0).sub(a1); if (T.lengthSq() < 1e-10) T.set(0, 1, 0); T.normalize();
            A.crossVectors(T, Math.abs(T.y) > 0.95 ? UPX : UPV).normalize(); B.crossVectors(T, A);
            var q = j2 / (n - 1), r = rad * Math.pow(1 - q, 0.8) * (0.25 + 0.75 * Math.min(1, (j2 + 1) / 3));
            for (s2 = 0; s2 < sides; s2++) {
              var th = s2 / sides * TAU, cx = Math.cos(th), sx = Math.sin(th), v = (j2 * sides + s2) * 3;
              nor[v] = A.x * cx + B.x * sx; nor[v + 1] = A.y * cx + B.y * sx; nor[v + 2] = A.z * cx + B.z * sx;
              pos[v] = pts[j2].x + nor[v] * r; pos[v + 1] = pts[j2].y + nor[v + 1] * r; pos[v + 2] = pts[j2].z + nor[v + 2] * r;
              al[j2 * sides + s2] = aMax * Math.pow(1 - q, 0.5); wh[j2 * sides + s2] = Math.pow(1 - q, 3);
            }
          }
          geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.attributes.aA.needsUpdate = true; geo.attributes.aW.needsUpdate = true;
        }
      };
    }
    agents.forEach(function (a, k) { a.trail = makeTrail(84, 6, k % 2 ? 0x1b9cff : 0x2a62e8); });

    /* soft halos: one Points object (agents' bodies and the helix heads), compact, not a bloom */
    var NH = agents.length + NHEAD, hPos = new Float32Array(NH * 3), hSize = new Float32Array(NH), hA = new Float32Array(NH);
    var hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3).setUsage(THREE.DynamicDrawUsage));
    hGeo.setAttribute('aSize', new THREE.BufferAttribute(hSize, 1).setUsage(THREE.DynamicDrawUsage));
    hGeo.setAttribute('aA', new THREE.BufferAttribute(hA, 1).setUsage(THREE.DynamicDrawUsage));
    var hU = { uScale: { value: 600 } };
    var halos = new THREE.Points(hGeo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: true, uniforms: hU,
      vertexShader: 'uniform float uScale;attribute float aSize;attribute float aA;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aSize*uScale/(-mv.z);vA=aA;}',
      fragmentShader: 'varying float vA;void main(){vec2 c=gl_PointCoord*2.-1.;float r=length(c);if(r>1.)discard;float f=pow(1.-r,2.4);gl_FragColor=vec4(vec3(.32,.6,1.),f*vA);}'
    }));
    halos.frustumCulled = false; halos.renderOrder = 7; machine.add(halos);

    /* ---------------------------------------------------------------- one frame: a pure function of time */
    var tmp = new THREE.Object3D(), pv = new THREE.Vector3(), pw = new THREE.Vector3();
    function agentPos(a, t, out, thOff) {             // an orbit whose plane, size and centre change between plans
      var s = a.s, cyc = 6, u = t / cyc + s.ph * 0.13, i0 = Math.floor(u), f = sstep(0.35, 1, u - i0), i1 = i0 + 1;
      function pick(arr, i) { var m = ((i % 3) + 3) % 3; return arr[m]; }
      var r = pick(s.r, i0) * (1 - f) + pick(s.r, i1) * f, ta = pick(s.a, i0) * (1 - f) + pick(s.a, i1) * f, tb = pick(s.b, i0) * (1 - f) + pick(s.b, i1) * f;
      var conv = Math.exp(-Math.pow(((t / 12 + s.ph * 0.07) % 1 - 0.5) * 6, 2) * 1.0); r *= 1 - 0.38 * conv;
      var th = s.w * t + s.ph + (thOff || 0), x = Math.cos(th) * r, z = Math.sin(th) * r * 0.82, y = 0;
      var cx = Math.cos(ta), sx = Math.sin(ta), cz = Math.cos(tb), sz = Math.sin(tb);
      var y1 = y * cx - z * sx, z1 = y * sx + z * cx;
      var x2 = x * cz - y1 * sz, y2 = x * sz + y1 * cz;
      return out.set(x2, CY[2] + y2 * 0.9, z1);
    }
    var boosts = [0, 0, 0];
    function frame(T) {
      UT.value = T;
      var k, i;
      /* ascending pulses: tier boosts */
      boosts[0] = boosts[1] = boosts[2] = 0;
      for (k = 0; k < 3; k++) {
        var yp = ((T / 6 + k / 3) % 1) * (BEAM1 - BEAM0 + 3) + BEAM0 - 1.5;
        for (i = 0; i < 3; i++) { var dd = (yp - CY[i]) / 0.55; boosts[i] += Math.exp(-dd * dd); }
      }
      /* returning packets */
      var hh = [];
      for (k = 0; k < NHEAD; k++) {
        var h = ((T / HPER + k / NHEAD) % 1 + 1) % 1; hh.push(h);
        var hy = HY0 + (HY1 - HY0) * h, henv = sstep(0.0, 0.07, h) * (1 - sstep(0.93, 0.99, h));
        for (i = 0; i < 3; i++) { var dy = (hy - CY[i]) / 0.9; boosts[i] += 0.8 * Math.exp(-dy * dy) * henv; }
        boosts[0] += sstep(0.82, 0.97, h) * (1 - sstep(0.97, 1.0, h)) * 0.9;
      }
      for (k = 0; k < 3; k++) ringMats[k].forEach(function (m) { m.userData.u.uBoost.value = 1 + 0.9 * Math.min(1.5, boosts[k]); });
      sphereU.uBoost.value = Math.min(1.4, boosts[1]);

      var RMAX = [R0 + 0.1, R1 + 0.1, R2 + 0.1], HH = BEAM1 - BEAM0 + 3;
      for (i = 0; i < 3; i++) {
        var pi = (CY[i] - BEAM0 + 1.5) / HH, qm = 9;
        for (k = 0; k < 3; k++) { var pk = (T / 6 + k / 3) % 1, q = (((pk - pi) % 1) + 1) % 1; if (q < qm) qm = q; }
        var pr = qm / 0.2, on = pr < 1;
        waveMats[i].forEach(function (m) { m.userData.u.uWr.value = on ? pr * RMAX[i] : -1; m.userData.u.uWa.value = on ? Math.pow(1 - pr, 1.1) * Math.min(1, pr * 8) : 0; });
      }
      /* levitation: each tier floats on its own slow bob and a slight precession */
      for (k = 0; k < 3; k++) { tg[k].position.y = YF[k] + 0.05 * Math.sin(T * HM.W * 2 + k * 2.1); tg[k].rotation.set(0.022 * Math.sin(T * HM.W * 1.5 + k * 2.0), 0, 0.022 * Math.sin(T * HM.W * 1.25 + k * 1.3)); }

      /* tier 0: data blocks slide and re-index */
      var NB = blocks.length, c1 = T * 0.6, c2 = T * 0.6 + Math.PI * 0.62;
      blocks.forEach(function (b) {
        var ang = b.i / NB * TAU + T * 0.08, ro = 0.09 * Math.sin(ang * 3 - T * 1.0), r = 1.58 + ro;
        var hot = Math.exp(-Math.pow(wrapPi(ang - c1) / 0.2, 2)) + 0.7 * Math.exp(-Math.pow(wrapPi(ang - c2) / 0.16, 2));
        var vis = 0.15 + 0.09 * (0.5 + 0.5 * Math.sin(ang * 2 + T * 0.6)) + 0.22 * hot;
        tmp.position.set(Math.cos(ang) * r, 0.135 + vis - 0.23, Math.sin(ang) * r); tmp.rotation.set(0, -ang, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix();
        b.mesh.setMatrixAt(b.k, tmp.matrix); b.mesh.geometry.attributes.aHot.array[b.k] = Math.min(1, hot);
      });
      blocks.meshes.forEach(function (m) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aHot.needsUpdate = true; });
      slats.forEach(function (s) {
        var ang = s.i / slats.length * TAU - T * 0.14, vis = 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(ang * 3 + T * 0.9));
        tmp.position.set(Math.cos(ang) * 0.94, 0.05 + vis - 0.23, Math.sin(ang) * 0.94); tmp.rotation.set(0, -ang, 0); tmp.updateMatrix(); blocks.slat.setMatrixAt(s.i, tmp.matrix);
      });
      blocks.slat.instanceMatrix.needsUpdate = true;

      /* gimbals */
      gimbals.forEach(function (g) {
        g.tilt.rotation.set(g.ax + g.ea * Math.sin(T * g.w1 + g.p), 0, g.az + g.eb * Math.sin(T * g.w2 + g.p * 1.7));
        g.ring.rotation.y = T * g.spin;
      });

      /* agents */
      var bob2 = tg[2].position.y - YF[2];
      agents.forEach(function (a, i2) {
        agentPos(a, T, pv); a.m.position.set(pv.x, pv.y + bob2, pv.z);
        var w = a.s.w;
        a.trail.update(function (j, out) { agentPos(a, T, out, -w * j * 0.052); out.y += bob2; }, a.s.s * 0.36, 1.0);
        hPos[i2 * 3] = a.m.position.x; hPos[i2 * 3 + 1] = a.m.position.y; hPos[i2 * 3 + 2] = a.m.position.z; hSize[i2] = 0.8; hA[i2] = 0.32;
      });
      /* helix heads */
      heads.forEach(function (hd, i2) {
        var h = hh[i2], env = sstep(0, 0.06, h) * (1 - sstep(0.94, 0.99, h));
        hxPos(h, pw); hd.bead.position.copy(pw); hd.bead.scale.setScalar(Math.max(0.001, env));
        var j3 = agents.length + i2; hPos[j3 * 3] = pw.x; hPos[j3 * 3 + 1] = pw.y; hPos[j3 * 3 + 2] = pw.z; hSize[j3] = 0.5; hA[j3] = 0.32 * env;
      });
      hGeo.attributes.position.needsUpdate = true; hGeo.attributes.aSize.needsUpdate = true; hGeo.attributes.aA.needsUpdate = true;
    }

    /* ---------------------------------------------------------------- sizing, camera, row alignment */
    var W = 0, H = 0, lastSecs = 0, VIEWW = 7.5;
    var TARGET = new THREE.Vector3(0, 3.55, 0), ELEV = 21 * Math.PI / 180;
    function placeCamera(yaw, elev) {
      var asp = camera.aspect, D = (VIEWW / 2) / (Math.tan(camera.fov * Math.PI / 360) * asp);
      camera.position.set(TARGET.x + D * Math.sin(yaw) * Math.cos(elev), TARGET.y + D * Math.sin(elev), TARGET.z + D * Math.cos(yaw) * Math.cos(elev));
      camera.lookAt(TARGET); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    }
    function resize() {
      var r = fig.getBoundingClientRect(); if (!r.width || !r.height) return false;
      W = Math.round(r.width); H = Math.round(r.height);
      renderer.setPixelRatio(P.dpr(2)); renderer.setSize(W, H, false);
      camera.aspect = W / H;
      hU.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
      placeCamera(0, ELEV);
      var v = new THREE.Vector3();
      Array.prototype.forEach.call(root.querySelectorAll('.ls-rows li'), function (li, i) {
        v.set(0, CY[2 - i], 0).project(camera); li.style.setProperty('--y', ((1 - v.y) / 2 * 100).toFixed(2) + '%');
      });
      return true;
    }
    var dead = false;
    function draw(secs) {
      if (!W || dead) return;
      lastSecs = secs;
      try {
        var T = secs + HM.B;
        frame(T);
        var cam = HM.camera(T, fig, reduced);
        placeCamera(cam.yaw, ELEV + cam.pitch);
        scene.environmentRotation.set(0, T * HM.W * 0.5, 0);
        scene.updateMatrixWorld(true);
        sphereMesh.worldToLocal(sphereU.uCam.value.copy(camera.position));
        renderer.render(scene, camera);
      } catch (err) { dead = true; if (window.console) console.warn('scene stopped', err); fail(); }
    }

    var REST = 9.0;
    function start() {
      if (!resize()) { requestAnimationFrame(start); return; }
      fig.classList.add('is-ready'); stage.classList.add('is-ready');
      if (reduced) draw(REST); else draw(isFinite(P.freezeAt) ? P.freezeAt : 0);
      P.animate(fig, function (now, dt, secs) {
        draw(reduced ? REST : secs);
      }, { rootMargin: '60px' });
      P.onReducedChange(function (r) { reduced = r; if (r) draw(REST); });
    }
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (resize()) draw(reduced ? REST : lastSecs); }, 80); });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    canvas.addEventListener('webglcontextrestored', function () { draw(lastSecs); });
    start();
  }
})();
