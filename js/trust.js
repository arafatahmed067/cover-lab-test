/* CoverLab Trust & Utility Layer — v5.12.0
 * Pure vanilla JS, zero runtime dependencies, works offline.
 * Exposes window.CLTrust in browsers and module.exports for Node unit tests.
 * Covers: F1 export self-check, F8 Unicode filenames, D3 preflight checker,
 * D5 persistent storage & crash recovery, D7 department share links, D8 CSV -> ZIP writer.
 */
(function (root) {
  'use strict';

  /* ---------- F8: Unicode-safe filename sanitizer ---------- */
  var ILLEGAL_FS_RE = /[\\/:*?"<>|\u0000-\u001f\u007f]+/g;

  function cleanFilenamePart(s, fallback) {
    var v = String(s == null ? '' : s)
      .normalize('NFC')
      .replace(ILLEGAL_FS_RE, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^[.\s_-]+|[.\s_-]+$/g, '')
      .replace(/ /g, '_');
    // Limit by code points so Bangla/emoji aren't sliced mid-surrogate
    var chars = Array.from(v);
    if (chars.length > 36) v = chars.slice(0, 36).join('').replace(/[._-]+$/g, '');
    return v || String(fallback || 'Cover');
  }

  function formatFilename(tpl, d, isLab) {
    d = d || {};
    var pattern = (typeof tpl === 'string' && tpl.trim()) ? tpl.trim() : '{type}_{code}_{name}';
    var typeStr = (typeof d.type === 'string' && d.type.trim()) ? d.type.trim() : (isLab ? 'LabReport' : 'Assignment');
    var map = {
      type: cleanFilenamePart(typeStr, isLab ? 'LabReport' : 'Assignment'),
      code: cleanFilenamePart(d.courseCode != null ? d.courseCode : d.code, 'Cover'),
      name: cleanFilenamePart(d.studentName != null ? d.studentName : d.name, 'Student'),
      id: cleanFilenamePart(d.studentId != null ? d.studentId : d.id, 'ID'),
      no: cleanFilenamePart(d.workNo != null ? d.workNo : d.no, '01')
    };
    var raw = pattern.replace(/\{(type|code|name|id|no)\}/g, function (_, k) {
      return map[k];
    });
    var cleaned = raw
      .normalize('NFC')
      .replace(ILLEGAL_FS_RE, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[._-]+|[._-]+$/g, '');
    var chars = Array.from(cleaned);
    if (chars.length > 90) cleaned = chars.slice(0, 90).join('').replace(/[._-]+$/g, '');
    return cleaned || [map.type, map.code, map.name].join('_');
  }

  /* ---------- F1: Blank export self-check ---------- */
  function isBlankCanvas(canvas) {
    if (!canvas || !canvas.width || !canvas.height) return true;
    try {
      var cols = 24;
      var rows = 34;
      var src = canvas;
      var readCtx = null;
      if (typeof document !== 'undefined') {
        var sample = document.createElement('canvas');
        sample.width = cols;
        sample.height = rows;
        readCtx = sample.getContext('2d', { willReadFrequently: true });
        if (readCtx) {
          readCtx.drawImage(canvas, 0, 0, cols, rows);
          src = sample;
        }
      }
      if (!readCtx && canvas.getContext) {
        readCtx = canvas.getContext('2d');
      }
      if (!readCtx) return false;
      var img = readCtx.getImageData(0, 0, src.width, src.height).data;
      var firstR = img[0], firstG = img[1], firstB = img[2];
      var diffCount = 0;
      var total = img.length / 4;
      for (var i = 4; i < img.length; i += 4) {
        var d = Math.abs(img[i] - firstR) + Math.abs(img[i + 1] - firstG) + Math.abs(img[i + 2] - firstB);
        if (d > 14) diffCount++;
      }
      // If fewer than 0.6% of sampled pixels differ from corner background, consider it blank
      return total > 0 && diffCount < Math.max(3, Math.floor(total * 0.006));
    } catch (e) {
      return false;
    }
  }

  /* ---------- Colour & Contrast helpers (WCAG 2.1) ---------- */
  function parseColorToRgb(str) {
    if (typeof str !== 'string') return null;
    var s = str.trim();
    var hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (hex) {
      var h = hex[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    var rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s);
    if (rgb) return [Math.min(255, +rgb[1]), Math.min(255, +rgb[2]), Math.min(255, +rgb[3])];
    return null;
  }

  function luminance(rgb) {
    var vals = rgb.map(function (c) {
      var v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * vals[0] + 0.7152 * vals[1] + 0.0722 * vals[2];
  }

  function contrastRatio(c1, c2) {
    var r1 = parseColorToRgb(c1);
    var r2 = parseColorToRgb(c2);
    if (!r1 || !r2) return 21;
    var l1 = luminance(r1);
    var l2 = luminance(r2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  var BANGLA_RE = /[\u0980-\u09FF]/;
  var BANGLA_FONTS = { hindsiliguri: true, notoserifbn: true };

  /* ---------- D3: Preflight Checker ---------- */
  function runPreflight(ctx) {
    ctx = ctx || {};
    var D = ctx.D || {};
    var S = ctx.S || {};
    var X = ctx.X || {};
    var CV = ctx.CV || null;
    var page = ctx.page || null;
    var isLab = S.mode === 'lab';
    var issues = [];

    // 1. Required fields
    var req = [
      ['workTitle', 'course', isLab ? 'Experiment name' : 'Assignment title'],
      ['studentName', 'student', 'Student name'],
      ['studentId', 'student', 'Student ID']
    ];
    req.forEach(function (pair) {
      if (!String(D[pair[0]] || '').trim()) {
        issues.push({
          id: 'missing-' + pair[0],
          severity: 'warn',
          title: pair[2] + ' is empty',
          detail: 'Empty placeholders will not be printed or exported.',
          fixLabel: 'Fill field',
          fixAction: { type: 'focusField', field: pair[0], tab: pair[1] }
        });
      }
    });

    // 2. Bangla glyphs vs chosen font
    var allText = Object.keys(D).map(function (k) {
      return typeof D[k] === 'string' ? D[k] : '';
    }).join(' ');
    var hasBangla = BANGLA_RE.test(allText);
    var activeFont = (X && X.type && X.type.bodyFont) || S.font || 'auto';
    if (hasBangla && activeFont !== 'auto' && !BANGLA_FONTS[activeFont]) {
      issues.push({
        id: 'bangla-font',
        severity: 'warn',
        title: 'Bangla text with a Latin font',
        detail: 'Switching to Hind Siliguri or Noto Serif Bengali keeps Bangla shapes crisp in PDF/PNG.',
        fixLabel: 'Use Hind Siliguri',
        fixAction: { type: 'setBanglaFont' }
      });
    }

    // 3. Contrast check (classic colours or canvas tokens)
    if (CV && CV.enabled && CV.tokens && CV.tokens.colors) {
      var cr = contrastRatio(CV.tokens.colors.ink, CV.tokens.colors.bg);
      if (cr < 4.5) {
        issues.push({
          id: 'contrast-cv',
          severity: 'warn',
          title: 'Low text contrast (' + cr.toFixed(1) + ':1)',
          detail: 'Text and background should be at least 4.5:1 for clear printing.',
          fixLabel: 'Fix contrast',
          fixAction: { type: 'fixContrast' }
        });
      }
    } else if (X && X.colors && X.colors.bg && X.colors.ink) {
      var crx = contrastRatio(X.colors.ink, X.colors.bg);
      if (crx < 4.5) {
        issues.push({
          id: 'contrast-x',
          severity: 'warn',
          title: 'Low text contrast (' + crx.toFixed(1) + ':1)',
          detail: 'Text colour is too close to the page background.',
          fixLabel: 'Enable contrast lock',
          fixAction: { type: 'fixContrast' }
        });
      }
    }

    // 4. Canvas geometry checks (overflow, overlap, tiny text, 10mm safe margin)
    if (CV && CV.enabled && Array.isArray(CV.elements)) {
      var safeMargin = 38; // ~10 mm at 96 dpi
      var outCount = 0;
      var marginCount = 0;
      var tinyCount = 0;
      CV.elements.forEach(function (el) {
        if (!el || el.hidden || el.isDecor) return;
        if (el.x < -6 || el.y < -6 || el.x + el.w > 800 || el.y + el.h > 1129) outCount++;
        else if ((el.type === 'text' || el.type === 'field') && (el.x < safeMargin || el.y < safeMargin || el.x + el.w > 794 - safeMargin || el.y + el.h > 1123 - safeMargin)) {
          marginCount++;
        }
        if ((el.type === 'text' || el.type === 'field') && el.style && Number(el.style.fontSize) > 0 && Number(el.style.fontSize) < 12) {
          tinyCount++;
        }
      });
      if (outCount > 0) {
        issues.push({
          id: 'cv-out',
          severity: 'error',
          title: outCount + (outCount === 1 ? ' item is outside the A4 page' : ' items are outside the A4 page'),
          detail: 'Parts outside the 794×1123 A4 area will be cut off when exported.',
          fixLabel: 'Snap back inside',
          fixAction: { type: 'snapInside' }
        });
      }
      if (marginCount > 0) {
        issues.push({
          id: 'cv-margin',
          severity: 'info',
          title: marginCount + (marginCount === 1 ? ' text item sits near the paper edge' : ' text items sit near the paper edge'),
          detail: 'Office printers often trim within ~10 mm of the edge.',
          fixLabel: 'Show safe margins',
          fixAction: { type: 'showMargins' }
        });
      }
      if (tinyCount > 0) {
        issues.push({
          id: 'cv-tiny',
          severity: 'info',
          title: tinyCount + (tinyCount === 1 ? ' text box is smaller than 9 pt' : ' text boxes are smaller than 9 pt'),
          detail: 'Text under 12 px (~9 pt) can look faint when printed.',
          fixLabel: 'Boost to 12 px',
          fixAction: { type: 'boostTinyText' }
        });
      }
      if (root.CLCanvas && root.CLCanvas.model && root.CLCanvas.model.detectPageIssues) {
        var pi = root.CLCanvas.model.detectPageIssues(CV);
        if (pi.overlaps && pi.overlaps.length > 0) {
          issues.push({
            id: 'cv-overlap',
            severity: 'warn',
            title: pi.overlaps.length + (pi.overlaps.length === 1 ? ' pair of elements overlaps' : ' pairs of elements overlap'),
            detail: 'Review on canvas or switch to Layers to adjust order/position.',
            fixLabel: 'Open Studio',
            fixAction: { type: 'openStudio' }
          });
        }
      }
    } else if (page && typeof document !== 'undefined') {
      // Classic template page overflow check
      if (page.scrollHeight > page.clientHeight + 8) {
        issues.push({
          id: 'tpl-overflow',
          severity: 'warn',
          title: 'Content overflows the A4 height',
          detail: 'Shorten long lines or reduce a text size so nothing gets clipped.',
          fixLabel: 'Open Studio',
          fixAction: { type: 'openStudio' }
        });
      }
    }

    // 5. Low-resolution custom logo check
    if (page && typeof document !== 'undefined') {
      var imgs = page.querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i];
        if (!im.naturalWidth || !im.naturalHeight || im.src.indexOf('data:image/svg') === 0 || /\.svg(\?|$)/i.test(im.src)) continue;
        var rect = im.getBoundingClientRect();
        if (rect.width > 40 && im.naturalWidth < 120) {
          issues.push({
            id: 'low-res-img',
            severity: 'info',
            title: 'Low-resolution logo or image',
            detail: 'Images under 120 px wide may appear soft when printed at A4 size.',
            fixLabel: '',
            fixAction: null
          });
          break;
        }
      }
    }

    return {
      ok: issues.filter(function (x) { return x.severity === 'error' || x.severity === 'warn'; }).length === 0,
      issues: issues
    };
  }

  /* ---------- D7: Department Share Link (URL hash, sanitized, client-only) ---------- */
  var SHARE_PREFIX = '#clshare=';
  var MAX_SHARE_LEN = 3800;

  function toBase64Url(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(b64) {
    var pad = b64.replace(/-/g, '+').replace(/_/g, '/');
    while (pad.length % 4) pad += '=';
    var bin = atob(pad);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeShareLink(opts) {
    opts = opts || {};
    var S = opts.S || {};
    var D = opts.D || {};
    var includeCourse = opts.includeCourse !== false;
    var includePersonal = !!opts.includePersonal;
    var clean = {
      v: 1,
      mode: S.mode === 'lab' ? 'lab' : 'assignment',
      tpl: String(S.tpl || 'classic').slice(0, 24),
      pal: String(S.pal || 'auto').slice(0, 24),
      font: String(S.font || 'auto').slice(0, 24),
      acc: (typeof S.acc === 'string' && /^#[0-9a-f]{6}$/i.test(S.acc)) ? S.acc.toLowerCase() : null,
      uni: String(S.universityId || '').slice(0, 64),
      fields: {}
    };
    if (includeCourse) {
      ['universityLine', 'locationLine', 'studentDept', 'courseName', 'courseCode', 'teacherName', 'teacherDesignation', 'teacherDept'].forEach(function (k) {
        if (typeof D[k] === 'string' && D[k].trim()) clean.fields[k] = D[k].trim().slice(0, 120);
      });
    }
    if (includePersonal) {
      ['studentName', 'studentId', 'studentBatch', 'studentSection', 'semester', 'labGroup'].forEach(function (k) {
        if (typeof D[k] === 'string' && D[k].trim()) clean.fields[k] = D[k].trim().slice(0, 80);
      });
    }
    if (opts.X && root.CLDesignConfig && root.CLDesignConfig.stripAssets) {
      clean.x = root.CLDesignConfig.stripAssets(opts.X);
    }
    var encoded = toBase64Url(JSON.stringify(clean));
    if (encoded.length > MAX_SHARE_LEN && clean.x) {
      delete clean.x;
      encoded = toBase64Url(JSON.stringify(clean));
    }
    if (encoded.length > MAX_SHARE_LEN) {
      throw new Error('Link payload too large');
    }
    return SHARE_PREFIX + encoded;
  }

  function decodeShareLink(hash) {
    if (typeof hash !== 'string' || hash.indexOf(SHARE_PREFIX) !== 0) return null;
    var raw = hash.slice(SHARE_PREFIX.length).split('&')[0];
    if (!raw || raw.length > MAX_SHARE_LEN + 256) return null;
    try {
      var parsed = JSON.parse(fromBase64Url(raw));
      if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) return null;
      var safeFields = {};
      var allowed = [
        'universityLine', 'locationLine', 'studentDept', 'courseName', 'courseCode',
        'teacherName', 'teacherDesignation', 'teacherDept',
        'studentName', 'studentId', 'studentBatch', 'studentSection', 'semester', 'labGroup'
      ];
      if (parsed.fields && typeof parsed.fields === 'object') {
        allowed.forEach(function (k) {
          if (typeof parsed.fields[k] === 'string') {
            safeFields[k] = parsed.fields[k].replace(/[\u0000-\u001f\u007f]+/g, ' ').slice(0, 120);
          }
        });
      }
      return {
        mode: parsed.mode === 'lab' ? 'lab' : 'assignment',
        tpl: typeof parsed.tpl === 'string' ? parsed.tpl.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) : 'classic',
        pal: typeof parsed.pal === 'string' ? parsed.pal.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) : 'auto',
        font: typeof parsed.font === 'string' ? parsed.font.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) : 'auto',
        acc: (typeof parsed.acc === 'string' && /^#[0-9a-f]{6}$/i.test(parsed.acc)) ? parsed.acc.toLowerCase() : null,
        uni: typeof parsed.uni === 'string' ? parsed.uni.replace(/[^a-z0-9_-]/gi, '').slice(0, 64) : '',
        fields: safeFields,
        x: (parsed.x && typeof parsed.x === 'object') ? parsed.x : null
      };
    } catch (e) {
      return null;
    }
  }

  /* ---------- D8: Pure JS CSV Parser & Store-only ZIP Writer ---------- */
  function parseCsv(text) {
    var rows = [];
    var row = [];
    var cur = '';
    var inQuotes = false;
    var src = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    for (var i = 0; i < src.length; i++) {
      var ch = src[i];
      if (inQuotes) {
        if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cur += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') { row.push(cur.trim()); cur = ''; }
        else if (ch === '\n') {
          row.push(cur.trim());
          if (row.some(function (c) { return c.length > 0; })) rows.push(row);
          row = [];
          cur = '';
        } else cur += ch;
      }
    }
    row.push(cur.trim());
    if (row.some(function (c) { return c.length > 0; })) rows.push(row);
    if (!rows.length) return { headers: [], records: [] };
    var headers = rows[0].map(function (h) { return h.toLowerCase().trim(); });
    var records = rows.slice(1).map(function (cells) {
      var obj = {};
      headers.forEach(function (h, idx) {
        obj[h] = cells[idx] != null ? cells[idx] : '';
      });
      return obj;
    });
    return { headers: headers, records: records };
  }

  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        CRC_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function buildStoreZip(files) {
    // files: Array<{ name: string, data: Uint8Array }>
    var enc = new TextEncoder();
    var chunks = [];
    var central = [];
    var offset = 0;

    function pushU16(arr, val) { arr.push(val & 0xFF, (val >>> 8) & 0xFF); }
    function pushU32(arr, val) { arr.push(val & 0xFF, (val >>> 8) & 0xFF, (val >>> 16) & 0xFF, (val >>> 24) & 0xFF); }

    files.forEach(function (f) {
      var nameBytes = enc.encode(String(f.name || 'file.bin').replace(/^\/+/, ''));
      var data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data);
      var crc = crc32(data);
      var size = data.length;

      var local = [];
      pushU32(local, 0x04034B50); // local file header sig
      pushU16(local, 20);         // version needed
      pushU16(local, 0x0800);     // UTF-8 flag
      pushU16(local, 0);          // method: store
      pushU16(local, 0); pushU16(local, 0); // time/date
      pushU32(local, crc);
      pushU32(local, size);
      pushU32(local, size);
      pushU16(local, nameBytes.length);
      pushU16(local, 0);
      var lh = new Uint8Array(local);
      chunks.push(lh, nameBytes, data);

      var cd = [];
      pushU32(cd, 0x02014B50); // central dir sig
      pushU16(cd, 20); pushU16(cd, 20);
      pushU16(cd, 0x0800);     // UTF-8 flag
      pushU16(cd, 0);          // store
      pushU16(cd, 0); pushU16(cd, 0);
      pushU32(cd, crc);
      pushU32(cd, size);
      pushU32(cd, size);
      pushU16(cd, nameBytes.length);
      pushU16(cd, 0); pushU16(cd, 0);
      pushU16(cd, 0); pushU16(cd, 0);
      pushU32(cd, 0);
      pushU32(cd, offset);
      central.push(new Uint8Array(cd), nameBytes);

      offset += lh.length + nameBytes.length + size;
    });

    var cdSize = 0;
    central.forEach(function (b) { cdSize += b.length; });
    var eocd = [];
    pushU32(eocd, 0x06054B50);
    pushU16(eocd, 0); pushU16(eocd, 0);
    pushU16(eocd, files.length);
    pushU16(eocd, files.length);
    pushU32(eocd, cdSize);
    pushU32(eocd, offset);
    pushU16(eocd, 0);
    var eocdBytes = new Uint8Array(eocd);

    var totalLen = offset + cdSize + eocdBytes.length;
    var out = new Uint8Array(totalLen);
    var pos = 0;
    chunks.concat(central, [eocdBytes]).forEach(function (b) {
      out.set(b, pos);
      pos += b.length;
    });
    return out;
  }

  /* ---------- D5: Persistent Storage & Backup Reminder ---------- */
  function requestPersistentStorage() {
    if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.persist) {
      return Promise.resolve(false);
    }
    return navigator.storage.persisted().then(function (already) {
      if (already) return true;
      return navigator.storage.persist().catch(function () { return false; });
    }).catch(function () { return false; });
  }

  function shouldRemindBackup(meta) {
    meta = meta || {};
    if (meta.dismissed) return false;
    var now = Date.now();
    var last = Number(meta.lastBackupAt) || 0;
    var sevenDays = 7 * 24 * 60 * 60 * 1000;
    if (meta.afterExport && !last) return true;
    if (last > 0 && now - last >= sevenDays) return true;
    return false;
  }

  /* ---------- D5: Global Crash Recovery Overlay ---------- */
  var crashShown = false;
  function showCrashOverlay(opts) {
    if (crashShown || typeof document === 'undefined' || !document.body) return;
    crashShown = true;
    var wrap = document.createElement('div');
    wrap.id = 'clCrashOverlay';
    wrap.setAttribute('role', 'alertdialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'clCrashTitle');
    wrap.className = 'cl-crash-overlay';

    var card = document.createElement('div');
    card.className = 'cl-crash-card';

    var title = document.createElement('h2');
    title.id = 'clCrashTitle';
    title.textContent = 'Something went wrong. Your work is safe.';

    var msg = document.createElement('p');
    msg.textContent = 'Your latest cover data is stored in this browser. Choose how you want to recover.';

    var actions = document.createElement('div');
    actions.className = 'cl-crash-actions';

    var reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'btn btn--primary';
    reloadBtn.textContent = 'Reload';
    reloadBtn.onclick = function () { location.reload(); };

    var backupBtn = document.createElement('button');
    backupBtn.type = 'button';
    backupBtn.className = 'btn';
    backupBtn.textContent = 'Download backup';
    backupBtn.onclick = function () {
      try {
        var raw = localStorage.getItem('coverlab2') || '{}';
        var blob = new Blob([raw], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'coverlab-recovery-backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      } catch (e) {}
    };

    var safeBtn = document.createElement('button');
    safeBtn.type = 'button';
    safeBtn.className = 'btn';
    safeBtn.textContent = 'Open in safe mode';
    safeBtn.onclick = function () {
      try {
        var u = new URL(location.href);
        u.searchParams.set('safe', '1');
        location.href = u.href;
      } catch (e) { location.search = '?safe=1'; }
    };

    actions.append(reloadBtn, backupBtn, safeBtn);
    card.append(title, msg, actions);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
  }

  function installCrashGuard() {
    if (typeof window === 'undefined') return;
    var errCount = 0;
    window.addEventListener('error', function (ev) {
      // Ignore benign ResizeObserver or cross-origin font warnings
      var msg = String((ev && ev.message) || '');
      if (!msg || /ResizeObserver|Script error\.?$/i.test(msg)) return;
      errCount++;
      if (errCount >= 1 && document.readyState === 'complete') {
        showCrashOverlay({ message: msg });
      }
    });
    window.addEventListener('unhandledrejection', function () {
      // Do not crash on aborted fetches / storage quota rejections
    });
  }

  var api = {
    cleanFilenamePart: cleanFilenamePart,
    formatFilename: formatFilename,
    isBlankCanvas: isBlankCanvas,
    parseColorToRgb: parseColorToRgb,
    contrastRatio: contrastRatio,
    runPreflight: runPreflight,
    encodeShareLink: encodeShareLink,
    decodeShareLink: decodeShareLink,
    parseCsv: parseCsv,
    crc32: crc32,
    buildStoreZip: buildStoreZip,
    requestPersistentStorage: requestPersistentStorage,
    shouldRemindBackup: shouldRemindBackup,
    installCrashGuard: installCrashGuard,
    showCrashOverlay: showCrashOverlay
  };

  root.CLTrust = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
