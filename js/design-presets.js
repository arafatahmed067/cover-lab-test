/* CoverLab Full Customization — Curated Presets, User Presets, JSON & Share Codes
 * Zero external dependencies. Compact share codes use native CompressionStream when available
 * with a URL-safe base64 JSON fallback.
 */
(function () {
  'use strict';

  var CFG = window.CLDesignConfig;

  function make(id, name, desc, patch) {
    return { id: id, name: name, desc: desc, patch: patch };
  }

  /* 8 curated one-click design presets (override only X, preserving user text & university) */
  var BUILT_IN = [
    make('clean-default', 'Template Default', 'Pure original layout', {}),
    make('bw-print', 'Print-Safe B&W', 'Crisp ink saver for printers', {
      colors: { bg: '#ffffff', ink: '#111111', muted: '#444444', accent: '#111111', accent2: '#555555', surface: '#f7f7f7', line: '#222222', contrastLock: true },
      bg: { mode: 'solid', pattern: 'none' },
      frame: { style: 'single', width: 2, inset: 28, color: '#111111', radius: 0, artOpacity: 0.25 },
      logo: { grayscale: true, bg: 'transparent' }
    }),
    make('academic-gold', 'Ornate Gold', 'Double corner academic frame', {
      colors: { bg: '#fffdf8', ink: '#1b1a17', muted: '#5e5648', accent: '#8b651f', accent2: '#d4b46a', surface: '#f8f2e4', line: '#c7a454', contrastLock: true },
      type: { headFont: 'formal', bodyFont: 'formal', titleTransform: 'uppercase', letterSpacing: 0.04, titleWeight: 700 },
      frame: { style: 'ornate', width: 2, inset: 26, color: '#8b651f', radius: 0, artOpacity: 0.35 }
    }),
    make('eng-grid', 'Engineering Grid', 'Subtle graph-paper blueprint', {
      bg: { mode: 'pattern', pattern: 'grid', patternOpacity: 0.14, patternSize: 22 },
      type: { headFont: 'clean', bodyFont: 'clean', monoFont: 'code', titleWeight: 800 },
      frame: { style: 'corners', width: 3, inset: 24, radius: 0, artOpacity: 0.7 },
      layout: { cardRadius: 6 }
    }),
    make('minimal-air', 'Minimal Airy', 'Borderless, spacious, modern', {
      bg: { mode: 'solid', pattern: 'none' },
      type: { headFont: 'clean', bodyFont: 'clean', titleScale: 1.05, lineHeight: 1.5, titleAlign: 'left' },
      layout: { align: 'left', gapScale: 1.15, cardRadius: 12, padLeft: 64, padRight: 64 },
      frame: { style: 'none', artOpacity: 0 },
      logo: { align: 'left' }
    }),
    make('soft-gradient', 'Soft Gradient', 'Gentle ambient wash & rounded cards', {
      bg: { mode: 'linear', gradAngle: 145, pattern: 'none' },
      type: { headFont: 'soft', bodyFont: 'soft' },
      layout: { cardRadius: 24, gapScale: 1.05 },
      frame: { style: 'dashed', width: 2, inset: 26, radius: 22, artOpacity: 0.85 }
    }),
    make('editorial-press', 'Editorial Serif', 'High-contrast magazine framing', {
      type: { headFont: 'elegant', bodyFont: 'clean', titleScale: 1.15, titleItalic: true, titleWeight: 600, letterSpacing: -0.01 },
      frame: { style: 'double', width: 2, inset: 24, radius: 0, artOpacity: 0.5 },
      layout: { cardRadius: 0 }
    }),
    make('draft-wm', 'Official Stamp', 'Diagonal subtle text watermark', {
      wm: { mode: 'text', text: 'UNIVERSITY', opacity: 0.06, angle: -32, size: 88, repeat: false },
      frame: { style: 'bold', width: 6, inset: 20, radius: 0, artOpacity: 0.6 }
    })
  ];

  function mergePatch(baseX, patch) {
    var out = CFG.defaults();
    if (!patch || typeof patch !== 'object') return out;
    Object.keys(patch).forEach(function (sec) {
      if (out[sec] && typeof patch[sec] === 'object' && !Array.isArray(patch[sec])) {
        out[sec] = Object.assign({}, out[sec], patch[sec]);
      }
    });
    if (baseX && baseX.meta && baseX.meta.level) out.meta.level = baseX.meta.level;
    return CFG.sanitize(out);
  }

  /* URL-safe Base64 helpers */
  function bytesToB64Url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64UrlToBytes(str) {
    var s = String(str || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* Encode design config X (without heavy binary IDB assets) into a compact share code */
  function encodeShareCode(rawX, meta) {
    var payload = {
      v: 1,
      tpl: meta && meta.tpl ? meta.tpl : undefined,
      pal: meta && meta.pal ? meta.pal : undefined,
      font: meta && meta.font ? meta.font : undefined,
      acc: meta && meta.acc ? meta.acc : undefined,
      x: CFG.stripAssets(rawX)
    };
    var json = JSON.stringify(payload);
    var rawBytes = new TextEncoder().encode(json);
    if (typeof CompressionStream === 'function') {
      try {
        var cs = new CompressionStream('deflate-raw');
        var writer = cs.writable.getWriter();
        writer.write(rawBytes);
        writer.close();
        return new Response(cs.readable).arrayBuffer().then(function (buf) {
          return 'CLZ1:' + bytesToB64Url(new Uint8Array(buf));
        }).catch(function () {
          return 'CLX1:' + bytesToB64Url(rawBytes);
        });
      } catch (e) {
        return Promise.resolve('CLX1:' + bytesToB64Url(rawBytes));
      }
    }
    return Promise.resolve('CLX1:' + bytesToB64Url(rawBytes));
  }

  function decodeShareCode(code) {
    var s = String(code || '').trim();
    if (!s) return Promise.reject(new Error('Paste a share code first.'));
    var hashIdx = s.indexOf('#clx=');
    if (hashIdx !== -1) s = s.slice(hashIdx + 5);

    if (s.indexOf('CLZ1:') === 0) {
      if (typeof DecompressionStream !== 'function') {
        return Promise.reject(new Error('This browser cannot open compressed CLZ1 codes. Try JSON import.'));
      }
      try {
        var comp = b64UrlToBytes(s.slice(5));
        var ds = new DecompressionStream('deflate-raw');
        var writer = ds.writable.getWriter();
        writer.write(comp);
        writer.close();
        return new Response(ds.readable).text().then(parseDecodedJson);
      } catch (e) {
        return Promise.reject(new Error('Invalid or corrupted share code.'));
      }
    }
    if (s.indexOf('CLX1:') === 0) {
      try {
        var plain = new TextDecoder().decode(b64UrlToBytes(s.slice(5)));
        return parseDecodedJson(plain);
      } catch (e) {
        return Promise.reject(new Error('Invalid or corrupted share code.'));
      }
    }
    // Also accept pasted raw JSON directly
    if (s[0] === '{') {
      return parseDecodedJson(s);
    }
    return Promise.reject(new Error('Unrecognized code format. Expected CLZ1:, CLX1:, or JSON.'));
  }

  function parseDecodedJson(txt) {
    var obj;
    try { obj = JSON.parse(txt); } catch (e) { return Promise.reject(new Error('Could not parse design JSON.')); }
    if (!obj || typeof obj !== 'object') return Promise.reject(new Error('Invalid design data.'));
    var rawX = obj.x && typeof obj.x === 'object' ? obj.x : obj;
    return Promise.resolve({
      tpl: typeof obj.tpl === 'string' ? obj.tpl : null,
      pal: typeof obj.pal === 'string' ? obj.pal : null,
      font: typeof obj.font === 'string' ? obj.font : null,
      acc: typeof obj.acc === 'string' && /^#[0-9a-f]{6}$/i.test(obj.acc) ? obj.acc : null,
      x: CFG.stripAssets(rawX)
    });
  }

  function sanitizeUserPresets(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length && out.length < 30; i++) {
      var p = arr[i];
      if (!p || typeof p !== 'object' || typeof p.name !== 'string') continue;
      var name = p.name.trim().slice(0, 48);
      if (!name) continue;
      out.push({
        id: typeof p.id === 'string' && p.id ? p.id.slice(0, 40) : ('up_' + i + '_' + Date.now().toString(36)),
        name: name,
        tpl: typeof p.tpl === 'string' ? p.tpl : null,
        pal: typeof p.pal === 'string' ? p.pal : null,
        font: typeof p.font === 'string' ? p.font : null,
        acc: typeof p.acc === 'string' && /^#[0-9a-f]{6}$/i.test(p.acc) ? p.acc : null,
        x: CFG.stripAssets(p.x || {})
      });
    }
    return out;
  }

  /* Apply incoming X selectively using F9 apply-scope toggles */
  function applyWithScope(currentX, incomingX, scope) {
    var cur = CFG.sanitize(currentX);
    var inc = CFG.sanitize(incomingX);
    if (!scope || typeof scope !== 'object') return inc;
    var out = JSON.parse(JSON.stringify(cur));
    if (scope.colors !== false) out.colors = inc.colors;
    if (scope.bg !== false) out.bg = inc.bg;
    if (scope.type !== false) out.type = inc.type;
    if (scope.layout !== false) out.layout = inc.layout;
    if (scope.frame !== false) out.frame = inc.frame;
    if (scope.logo !== false) out.logo = inc.logo;
    if (scope.marks !== false) { out.wm = inc.wm; out.sig = inc.sig; }
    if (scope.fields !== false) out.fields = inc.fields || {};
    var allOn = Object.keys(scope).every(function (k) { return scope[k] !== false; });
    if (allOn) {
      out.css = inc.css;
      out.meta = Object.assign({}, cur.meta, inc.meta);
    }
    return CFG.sanitize(out);
  }

  window.CLDesignPresets = {
    BUILT_IN: BUILT_IN,
    mergePatch: mergePatch,
    applyWithScope: applyWithScope,
    encodeShareCode: encodeShareCode,
    decodeShareCode: decodeShareCode,
    sanitizeUserPresets: sanitizeUserPresets
  };
})();
