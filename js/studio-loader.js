/* CoverLab — On-demand Studio & Canvas loader (F7)
 * Defers Studio-only CSS/JS (~376 KB) until the user opens Studio
 * or restores a saved Free-canvas cover. All files remain precached in sw.js
 * so Studio keeps working 100% offline.
 */
(function (root) {
  'use strict';

  var CSS_FILES = [
    'css/design.css',
    'css/studio.css',
    'css/canvas.css',
    'css/studio-mobile.css'
  ];
  var JS_FILES = [
    'js/design-panel.js',
    'js/canvas-model.js',
    'js/canvas-templates.js',
    'js/canvas-editor.js',
    'js/canvas-panels.js',
    'js/studio-mobile.js',
    'js/studio.js'
  ];

  var loadingPromise = null;
  var loaded = false;

  function isReady() {
    return loaded || !!(root.CLStudio && root.CLCanvas && root.CLCanvas.model && root.CLDesignPanel);
  }

  function loadCss(href) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('link[rel="stylesheet"][href="' + href + '"]');
      if (existing) { resolve(); return; }
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = function () { resolve(); };
      link.onerror = function () { reject(new Error('Failed to load ' + href)); };
      document.head.appendChild(link);
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing && existing.dataset.loaded === '1') { resolve(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { s.dataset.loaded = '1'; resolve(); };
      s.onerror = function () { reject(new Error('Failed to load ' + src)); };
      document.body.appendChild(s);
    });
  }

  function load() {
    if (isReady()) { loaded = true; return Promise.resolve(); }
    if (loadingPromise) return loadingPromise;

    loadingPromise = Promise.all(CSS_FILES.map(loadCss))
      .then(function () {
        // Load scripts sequentially to preserve dependency order
        return JS_FILES.reduce(function (chain, src) {
          return chain.then(function () { return loadScript(src); });
        }, Promise.resolve());
      })
      .then(function () {
        loaded = true;
      })
      .catch(function (err) {
        loadingPromise = null;
        throw err;
      });

    return loadingPromise;
  }

  root.CLStudioLoader = {
    load: load,
    isReady: isReady,
    CSS_FILES: CSS_FILES,
    JS_FILES: JS_FILES
  };
})(typeof window !== 'undefined' ? window : globalThis);
