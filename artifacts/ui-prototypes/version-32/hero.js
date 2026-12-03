/* Opening hero film: starts the film unless reduced motion or data saver is on; the poster stays as the settled state. */
(function () {
  var v = document.querySelector('.hero-film'), box = document.querySelector('.hero-visual');
  if (!v || !box || (window.PIAI && window.PIAI.reducedMotion)) return;
  var net = navigator.connection; /* data saver or a very slow line: keep the poster, skip the film */
  if (net && (net.saveData || /(^|-)2g$/.test(net.effectiveType || ''))) return;
  var mob = matchMedia('(max-aspect-ratio: 9/10)').matches;
  v.src = mob ? v.getAttribute('data-src-m') : v.getAttribute('data-src-d');
  v.addEventListener('playing', function () { box.classList.add('is-playing'); });
  var p = v.play(); if (p && p.catch) p.catch(function () {});
  // The film is the biggest cost on the page: pause it when the hero is off screen.
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var on = es[es.length - 1].isIntersecting; if (on) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause();
  }, { threshold: 0.01 }).observe(box);
})();
