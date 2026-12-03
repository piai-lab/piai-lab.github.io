/* πAI Lab · the studio the three-dimensional figures share (home page and Blog).
   One clock (a base period B = 6 s; every long motion is a whole multiple of it), one pointer and one scroll phase (the same slow
   parallax for every canvas), and one studio: environment, key light and the three materials of the family (satin ceramic, satin metal,
   anodised blue metal). Classic script, loaded after site.js and before the figure scripts. */
(function () {
  'use strict';
  var P = window.PIAI; if (!P) return;
  var TAU = Math.PI * 2;

  var H = P.studio = {
    B: 6,                       // base period, seconds: beam, helix, orbit plans and the symbol's sweep all divide or multiply this
    T: 24,                      // 4 B: one mission cycle, one turn of the camera drift
    W: TAU / 24,                // the drift angular speed everything slow derives from
    ptr: { x: 0, y: 0 },        // smoothed pointer, about -1..1 (same scale for every canvas)
    yawPtr: 0.24, pitchPtr: 0.06, yawDrift: 0.12, pitchDrift: 0.03, yawScroll: 0.1
  };

  /* ---------- pointer: one smoothed value, a tiny rAF loop that only runs while it is still moving ---------- */
  var tx = 0, ty = 0, raf = 0, last = 0;
  function step(t) {
    var dt = last ? Math.min(t - last, 64) : 16; last = t;
    var k = 1 - Math.exp(-dt / 260);
    H.ptr.x += (tx - H.ptr.x) * k; H.ptr.y += (ty - H.ptr.y) * k;
    if (Math.abs(tx - H.ptr.x) + Math.abs(ty - H.ptr.y) > 0.0008) raf = requestAnimationFrame(step); else raf = 0;
  }
  if (!P.reducedMotion && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      tx = Math.max(-1, Math.min(1, (e.clientX - innerWidth / 2) / 700));
      ty = Math.max(-1, Math.min(1, (e.clientY - innerHeight / 2) / 600));
      if (!raf) { last = 0; raf = requestAnimationFrame(step); }
    }, { passive: true });
  }

  /* where an element sits in the viewport: -1 (just below) .. 0 (centred) .. +1 (just above), a gentle scroll phase */
  H.phase = function (el) {
    var r = el.getBoundingClientRect();
    return Math.max(-1.2, Math.min(1.2, ((r.top + r.height / 2) - innerHeight / 2) / innerHeight));
  };
  /* camera for a figure: the same slow drift, the same pointer and scroll response in every scene */
  H.camera = function (T, el, reduced) {
    if (reduced) return { yaw: 0, pitch: 0 };
    return {
      yaw: H.yawDrift * Math.sin(T * H.W) + H.ptr.x * H.yawPtr + H.yawScroll * H.phase(el),
      pitch: H.pitchDrift * Math.sin(T * H.W * 0.72 + 1.2) - H.ptr.y * H.pitchPtr
    };
  };

  /* ---------- the studio: one environment, one key light, three materials ---------- */
  H.kit = function (THREE) {
    var kit = {};
    kit.setup = function (renderer) {
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    };
    kit.studio = function (renderer, scene, o) {
      o = o || {};
      var env = new THREE.Scene();
      env.add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 vP;void main(){float h=vP.y;vec3 top=vec3(.9,.93,.98);vec3 mid=vec3(.62,.69,.83);vec3 bot=vec3(.24,.32,.56);vec3 c=h>0.?mix(mid,top,smoothstep(0.,.8,h)):mix(mid,bot,smoothstep(0.,-.55,h));gl_FragColor=vec4(c,1.);}'
      })));
      function box(x, y, z, w, h, v, tint) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v * tint[0], v * tint[1], v * tint[2]), side: THREE.DoubleSide }));
        m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
      }
      box(-24, 24, 24, 34, 20, 5.0, [1, .99, .97]);   // key softbox, upper left, front
      box(28, 16, 16, 24, 14, 2.6, [.92, .96, 1]);    // fill, right
      box(0, 44, -10, 46, 16, 3.2, [1, 1, 1]);        // top
      box(0, 4, 32, 54, 5, 1.5, [.95, .98, 1]);       // low front strip
      box(-30, 20, 22, 44, 2.4, 14, [1, 1, 1]);       // long strip lights: crisp highlights along rings
      box(34, 12, 10, 34, 1.8, 10, [.9, .95, 1]);
      box(-8, 30, -26, 40, 2, 8, [.95, .97, 1]);
      box(-34, 4, -14, 14, 34, 0.55, [.35, .52, 1]);  // deep-blue flags: give the anodised metal real contrast
      box(36, 2, -10, 14, 30, 0.4, [.3, .5, 1]);
      box(0, 8, -40, 60, 10, 0.7, [.45, .6, 1]);
      var pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(env, 0.035).texture;
      pm.dispose();
      var key = new THREE.DirectionalLight(0xfff6ea, 2.4); key.position.set(-1.6, 13, 4.2); key.target.position.set(0, 3.6, 0);
      key.castShadow = true; key.shadow.mapSize.set(o.shadow || 1536, o.shadow || 1536); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
      var c = key.shadow.camera; c.left = -(o.sx || 4.6); c.right = o.sx || 4.6; c.top = o.sy || 6.6; c.bottom = -(o.sy || 6.6); c.near = 2; c.far = 30;
      scene.add(key); scene.add(key.target);
      var fill = new THREE.DirectionalLight(0xe6eeff, 0.3); fill.position.set(7, 4, 6); scene.add(fill);
      scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x9fb2d8, 0.2));
      return { key: key, fill: fill };
    };
    kit.ceramic = function () { return new THREE.MeshPhysicalMaterial({ color: 0xfbfcfe, roughness: 0.34, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 1.0, sheen: 0.25, sheenColor: new THREE.Color(0xc8dafc), sheenRoughness: 0.6 }); };
    kit.anodised = function () { return new THREE.MeshPhysicalMaterial({ color: 0x16409a, roughness: 0.4, metalness: 0.85, clearcoat: 0.0, envMapIntensity: 1.05 }); };
    kit.satin = function () { return new THREE.MeshPhysicalMaterial({ color: 0xdfe7f4, roughness: 0.34, metalness: 1.0, envMapIntensity: 1.05 }); };
    return kit;
  };
  /* ---------- a figure that wakes up when it nears the screen: load three.js, build the scene, and fall back if anything fails ----------
     el: the figure's box. opts.margin: how early to start (rootMargin). opts.idle: wait for an idle moment first.
     init(): builds the scene and starts it; any error thrown inside it ends in fail(), so a figure can never be left half made. */
  H.lazyScene = function (el, opts, init, fail) {
    var started = false;
    function boot() {
      if (started) return; started = true;
      P.withThree(function (ok) {
        if (!ok) return fail();
        try { init(); } catch (err) { if (window.console) console.warn('scene unavailable', err); fail(); }
      });
    }
    function go() { if (!opts.idle) boot(); else if (window.requestIdleCallback) requestIdleCallback(boot, { timeout: 700 }); else setTimeout(boot, 60); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: opts.margin });
      io.observe(el);
    } else go();
  };
})();
