/* CoverLab: glass helpers (decoration + speed safety only).
   1. Pointer light: sets --mx / --my on the glass tile under the mouse. Skipped on touch screens and reduced motion.
   2. Pauses the moving background when the tab is hidden or the window is not focused.
   3. Lite mode: if this device cannot keep a smooth frame rate, the background stops moving and the header blur is dropped. Style stays. */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ---- 1. pointer light (not on .pv: that is the editing area) ---- */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer: fine)').matches) {
    var SEL = '.panel:not(.pv),.btn,.tpl,.pal,.fnt', raf = 0, ev = null, last = null, rect = null;
    document.addEventListener('pointermove', function (e) {
      ev = e; if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; var t = ev.target && ev.target.closest && ev.target.closest(SEL); if (!t) return;
        if (t !== last) { last = t; rect = t.getBoundingClientRect(); }      /* one layout read per tile, not per frame */
        t.style.setProperty('--mx', (ev.clientX - rect.left) + 'px');
        t.style.setProperty('--my', (ev.clientY - rect.top) + 'px');
      });
    }, { passive: true });
    addEventListener('scroll', function () { last = null; }, { passive: true });
  }

  /* ---- 2. rest the background when nobody is looking ---- */
  function still() { root.classList.toggle('still', document.hidden || !document.hasFocus()); }
  document.addEventListener('visibilitychange', still); addEventListener('blur', still); addEventListener('focus', still);

  /* ---- 3. auto lite mode ---- */
  var tries = 0;
  function probe() {
    if (root.classList.contains('lite')) return;
    var gaps = [], l = performance.now();
    (function tick(n) {
      gaps.push(n - l); l = n;
      if (gaps.length < 45) return requestAnimationFrame(tick);
      gaps.shift(); gaps.sort(function (a, b) { return a - b; });
      var med = gaps[gaps.length >> 1];
      if (med > 34) { root.classList.add('lite'); }                        /* below ~30fps while idle */
      else if (med > 24 && ++tries < 2) setTimeout(probe, 4000);           /* borderline: look once more */
    })(l);
  }
  addEventListener('load', function () { setTimeout(function () { if (!document.hidden) probe(); }, 2500); });
})();
