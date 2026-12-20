/* CoverLab: install button, offline status and service-worker registration.
   Independent of the editor code (js/app.js): it only touches the install buttons, the status chips and the help dialog. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var web = /^https?:$/.test(location.protocol);
  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var mqs = ['standalone', 'fullscreen', 'minimal-ui'].map(function (m) { return matchMedia('(display-mode: ' + m + ')'); });
  var installed = function () { return mqs.some(function (q) { return q.matches; }) || navigator.standalone === true; };

  var deferred = null;                       /* the browser's install prompt, when it offers one */
  var btns = ['installBtn', 'installBtn2'].map($).filter(Boolean);
  var dlg = $('helpDlg');

  function say(msg) {
    var t = $('toast'); if (!t) return;
    t.textContent = ''; var s = document.createElement('span'); s.textContent = msg; t.appendChild(s);
    t.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(function () { t.classList.remove('show'); }, 3400);
  }

  /* ---------- install button ---------- */
  function syncInstall() {
    var show = web && !installed() && (!!deferred || isIOS);
    btns.forEach(function (b) { b.hidden = !show; });
    document.documentElement.toggleAttribute('data-installed', installed());
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; syncInstall(); if (window.CLAnalytics) window.CLAnalytics.track('pwa_install_prompted', {}, 'pwa_prompted', 60000); });
  addEventListener('appinstalled', function () { deferred = null; syncInstall(); if (window.CLAnalytics) window.CLAnalytics.track('pwa_installed', {}, 'pwa_installed', 60000); say('CoverLab installed. Open it from your home screen or app list.'); });
  mqs.forEach(function (q) { if (q.addEventListener) q.addEventListener('change', syncInstall); });

  function onInstall() {
    if (window.CLAnalytics) window.CLAnalytics.track('pwa_install_clicked', {}, 'pwa_clicked', 2000);
    if (deferred) {
      var e = deferred; deferred = null; syncInstall();     /* a prompt can be used only once */
      e.prompt();
      e.userChoice.then(function (c) {
        say(c && c.outcome === 'accepted' ? 'Installing CoverLab…' : 'Install cancelled. You can install later from the ⋯ menu or the footer link.');
      }).catch(function () {});
    } else openHelp();                                      /* iPhone / iPad: show the Add to Home Screen steps */
  }
  btns.forEach(function (b) { b.addEventListener('click', onInstall); });

  /* ---------- help dialog ---------- */
  function openHelp() {
    if (!dlg) { say('Use your browser menu: Install app / Add to Home Screen.'); return; }
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  }
  var hb = $('helpBtn'); if (hb) hb.addEventListener('click', openHelp);
  if (dlg) {
    var x = $('helpClose'); if (x) x.addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg && dlg.close) dlg.close(); });   /* click on the backdrop */
  }

  /* ---------- offline status ---------- */
  var chip = $('netChip'), foot = $('offState');
  function paintNet() {
    var off = !navigator.onLine;
    if (chip) chip.hidden = !off;
    document.documentElement.toggleAttribute('data-offline', off);
  }
  addEventListener('online', function () { paintNet(); say('Back online.'); });
  addEventListener('offline', function () { paintNet(); if (window.CLAnalytics) window.CLAnalytics.track('offline_mode_used', {}, 'offline_used', 60000); say('You are offline. Everything still works, including PDF and PNG export.'); });
  paintNet();

  function setReady(ok, why) {
    if (foot) {
      foot.dataset.state = ok ? 'ready' : 'wait';
      foot.textContent = ok ? 'Works offline' : (why || (web ? 'Preparing offline use…' : 'Offline mode needs a web address (https)'));
    }
  }
  setReady(false);

  async function checkCache() {
    try {
      var keys = await caches.keys();
      for (var i = 0; i < keys.length; i++) {
        var c = await caches.open(keys[i]);
        var a = await c.match(new URL('js/app.js', location.href).href), b = await c.match(new URL('./', location.href).href);
        if (a && b) return true;
      }
    } catch (e) {}
    return false;
  }

  if (web && 'serviceWorker' in navigator) {
    addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; })
        .then(async function () {
          /* the install step downloads the files; give it a moment on a slow line */
          for (var n = 0; n < 20; n++) { if (await checkCache()) { var first = true; try { first = !localStorage.getItem('coverlab.offlineSeen'); localStorage.setItem('coverlab.offlineSeen', '1'); } catch (e) {} setReady(true); if (first) say('Ready to use offline.'); return; } await new Promise(function (r) { setTimeout(r, 750); }); }
          setReady(false, 'Offline copy not saved yet');
        })
        .catch(function () { setReady(false, 'Offline mode unavailable in this browser'); });
    });
  } else if (!web) {
    setReady(false);
  } else {
    setReady(false, 'Offline mode unavailable in this browser');
  }

  syncInstall();
})();
