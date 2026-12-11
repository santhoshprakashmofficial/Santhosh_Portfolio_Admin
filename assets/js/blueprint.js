/* Blueprint: crosshair cursor with live coordinates */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var cross = d.querySelector('[data-cross]');
  if (!cross) return;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = root.classList.contains('no-anim') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!fine || reduce) { cross.remove(); return; }
  var label = cross.querySelector('[data-cross-label]'), x = 0, y = 0, raf = 0;
  var pad = function (n) { return String(Math.max(0, Math.round(n))).padStart(4, '0'); };
  function paint() {
    raf = 0;
    cross.style.setProperty('--x', x + 'px');
    cross.style.setProperty('--y', y + 'px');
    label.textContent = 'X ' + pad(x) + ' · Y ' + pad(y + window.scrollY);
  }
  window.addEventListener('pointermove', function (e) {
    x = e.clientX; y = e.clientY;
    cross.classList.add('on');
    if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
  d.addEventListener('pointerleave', function () { cross.classList.remove('on'); });
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  d.addEventListener('pointerover', function (e) {
    cross.classList.toggle('hot', !!(e.target.closest && e.target.closest('a,button,input,textarea,[data-tilt]')));
  });
})();
