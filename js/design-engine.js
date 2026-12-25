/* CoverLab Full Customization — Style & Export-Parity Engine
 * Generates #coverUserCss from X, injects/updates non-intrusive visual layers inside .page
 * (background image, watermark, custom SVG frame, signature line), enforces contrast lock,
 * and exposes export-safe CSS text so PNG, PDF, #peek, and Print match the live preview 1:1.
 */
(function () {
  'use strict';

  var CFG = window.CLDesignConfig;

  /* Safe colour helpers (mirrors js/app.js so this file stays self-contained) */
  function hx(s) {
    s = String(s || '#000000').replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    return [0, 2, 4].map(function (i) { return parseInt(s.slice(i, i + 2), 16) || 0; });
  }
  function toHex(a) {
    return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join('');
  }
  function mix(a, b, t) {
    var x = hx(a), y = hx(b);
    return toHex([x[0] * (1 - t) + y[0] * t, x[1] * (1 - t) + y[1] * t, x[2] * (1 - t) + y[2] * t]);
  }
  function lum(s) {
    var rgb = hx(s).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function cr(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function ensure(fg, bg, min) {
    if (cr(fg, bg) >= min) return fg;
    var to = lum(bg) < 0.4 ? '#ffffff' : '#000000';
    var t = 0, c = fg;
    while (cr(c, bg) < min && t < 1) { t += 0.08; c = mix(fg, to, t); }
    return c;
  }

  /* Built-in font stacks with reliable Bengali fallbacks */
  var BN_FALLBACK = ',"Nirmala UI","Noto Sans Bengali"';
  var FONT_STACKS = {
    clean: '"Segoe UI","Helvetica Neue",Arial,Roboto,"Noto Sans"' + BN_FALLBACK + ',system-ui,sans-serif',
    formal: 'Georgia,"Times New Roman","Noto Serif"' + BN_FALLBACK + ',serif',
    code: '"JetBrains Mono","Cascadia Mono","SF Mono",Consolas,Menlo,"Courier New","Nirmala UI",monospace',
    elegant: 'Georgia,"Palatino Linotype","Book Antiqua","Noto Serif"' + BN_FALLBACK + ',serif',
    soft: '"Trebuchet MS","Segoe UI",Verdana' + BN_FALLBACK + ',sans-serif',
    bangla: '"Noto Sans Bengali","Nirmala UI","Kalpurush","Segoe UI",Arial,sans-serif',
    georgia: 'Georgia,serif' + BN_FALLBACK,
    times: '"Times New Roman",Times,serif' + BN_FALLBACK,
    trebuchet: '"Trebuchet MS",Helvetica,sans-serif' + BN_FALLBACK,
    inter: '"CL Inter","Segoe UI"' + BN_FALLBACK + ',system-ui,sans-serif',
    sourceserif: '"CL Source Serif 4",Georgia' + BN_FALLBACK + ',serif',
    merriweather: '"CL Merriweather",Georgia' + BN_FALLBACK + ',serif',
    playfair: '"CL Playfair Display",Georgia' + BN_FALLBACK + ',serif',
    spacegrotesk: '"CL Space Grotesk","Segoe UI"' + BN_FALLBACK + ',sans-serif',
    jetbrains: '"CL JetBrains Mono",Consolas,Menlo,"Nirmala UI",monospace',
    hindsiliguri: '"CL Hind Siliguri","Noto Sans Bengali","Nirmala UI",sans-serif',
    notoserifbn: '"CL Noto Serif Bengali","Noto Serif","Nirmala UI",serif'
  };

  function resolveFontFamily(key, customFonts) {
    if (!key) return null;
    if (FONT_STACKS[key]) return FONT_STACKS[key];
    if (key.indexOf('custom:') === 0) {
      var id = key.slice(7);
      var match = (customFonts || []).filter(function (f) { return f.id === id; })[0];
      if (match) {
        return '"CLU_' + id.replace(/[^a-zA-Z0-9_]/g, '') + '","Segoe UI"' + BN_FALLBACK + ',sans-serif';
      }
    }
    return null;
  }

  /* Pure inline SVG pattern generator (export-safe across Chromium, Firefox, Safari, Print) */
  function patternSvgUri(kind, color, opacity, size) {
    if (!kind || kind === 'none') return null;
    var s = Math.max(10, Math.min(80, size || 24));
    var c = encodeURIComponent(color || '#1d4ed8');
    var o = Math.max(0.02, Math.min(0.6, opacity || 0.12));
    var body = '';
    if (kind === 'dots') {
      body = '<circle cx="' + (s / 2) + '" cy="' + (s / 2) + '" r="' + Math.max(1, Math.round(s * 0.08 * 10) / 10) + '" fill="' + c + '" fill-opacity="' + o + '"/>';
    } else if (kind === 'grid') {
      body = '<path d="M' + s + ' 0H0V' + s + '" fill="none" stroke="' + c + '" stroke-opacity="' + o + '" stroke-width="1"/>';
    } else if (kind === 'lines') {
      body = '<line x1="0" y1="' + (s - 0.5) + '" x2="' + s + '" y2="' + (s - 0.5) + '" stroke="' + c + '" stroke-opacity="' + o + '" stroke-width="1"/>';
    } else if (kind === 'diag') {
      body = '<path d="M-2 ' + (s + 2) + 'L' + (s + 2) + ' -2M-2 2L2 -2M' + (s - 2) + ' ' + (s + 2) + 'L' + (s + 2) + ' ' + (s - 2) + '" stroke="' + c + '" stroke-opacity="' + o + '" stroke-width="1"/>';
    } else if (kind === 'cross') {
      var m = s / 2, k = Math.max(2, s * 0.14);
      body = '<path d="M' + (m - k) + ' ' + m + 'H' + (m + k) + 'M' + m + ' ' + (m - k) + 'V' + (m + k) + '" stroke="' + c + '" stroke-opacity="' + o + '" stroke-width="1"/>';
    } else if (kind === 'hex') {
      var w = s * 1.732, h = s * 2;
      var hw = (w / 2).toFixed(1), q = (s * 0.5).toFixed(1), q3 = (s * 1.5).toFixed(1);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '">'
        + '<path d="M' + hw + ' 0L' + w.toFixed(1) + ' ' + q + 'V' + q3 + 'L' + hw + ' ' + h.toFixed(1) + 'L0 ' + q3 + 'V' + q + 'Z" fill="none" stroke="' + c + '" stroke-opacity="' + o + '" stroke-width="1"/>'
        + '</svg>';
      return 'url("data:image/svg+xml;charset=utf-8,' + svg.replace(/"/g, "'") + '")';
    }
    if (!body) return null;
    var out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '">' + body + '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + out.replace(/"/g, "'") + '")';
  }

  /* Build SVG overlay for custom page frames (pure vector, prints razor sharp) */
  function frameSvgMarkup(f, fallbackColor) {
    if (!f || f.style === 'template' || f.style === 'none') return '';
    var col = f.color || fallbackColor || '#1d4ed8';
    var ins = Math.max(8, Math.min(64, f.inset || 28));
    var w = Math.max(1, Math.min(14, f.width || 2));
    var r = Math.max(0, Math.min(40, f.radius || 0));
    var W = 794, H = 1123;
    var rw = W - ins * 2, rh = H - ins * 2;
    var inner = '';

    if (f.style === 'single' || f.style === 'bold') {
      var sw = f.style === 'bold' ? Math.max(6, w) : w;
      inner = '<rect x="' + ins + '" y="' + ins + '" width="' + rw + '" height="' + rh + '" rx="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '"/>';
    } else if (f.style === 'double') {
      var gap = Math.max(6, w * 2.5);
      inner = '<rect x="' + ins + '" y="' + ins + '" width="' + rw + '" height="' + rh + '" rx="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"/>'
        + '<rect x="' + (ins + gap) + '" y="' + (ins + gap) + '" width="' + (rw - gap * 2) + '" height="' + (rh - gap * 2) + '" rx="' + Math.max(0, r - gap / 2) + '" fill="none" stroke="' + col + '" stroke-width="' + Math.max(1, Math.round(w * 0.55 * 10) / 10) + '" stroke-opacity="0.85"/>';
    } else if (f.style === 'dashed') {
      inner = '<rect x="' + ins + '" y="' + ins + '" width="' + rw + '" height="' + rh + '" rx="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-dasharray="' + (w * 4) + ' ' + (w * 2.6) + '"/>';
    } else if (f.style === 'ornate') {
      var g2 = Math.max(8, w * 3);
      var cLen = 36;
      inner = '<rect x="' + ins + '" y="' + ins + '" width="' + rw + '" height="' + rh + '" rx="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"/>'
        + '<rect x="' + (ins + g2) + '" y="' + (ins + g2) + '" width="' + (rw - g2 * 2) + '" height="' + (rh - g2 * 2) + '" rx="' + Math.max(0, r - 4) + '" fill="none" stroke="' + col + '" stroke-width="1" stroke-opacity="0.65"/>';
      var pts = [
        [ins, ins, 1, 1],
        [W - ins, ins, -1, 1],
        [ins, H - ins, 1, -1],
        [W - ins, H - ins, -1, -1]
      ];
      pts.forEach(function (p) {
        var x = p[0], y = p[1], sx = p[2], sy = p[3];
        inner += '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')">'
          + '<path d="M0 ' + cLen + 'V0H' + cLen + '" fill="none" stroke="' + col + '" stroke-width="' + (w + 1.5) + '"/>'
          + '<rect x="' + (g2 - 4) + '" y="' + (g2 - 4) + '" width="8" height="8" transform="rotate(45 ' + g2 + ' ' + g2 + ')" fill="' + col + '"/>'
          + '</g>';
      });
    } else if (f.style === 'corners') {
      var len = Math.max(36, 48 + w * 4);
      var sw2 = Math.max(2, w + 1);
      var cs = [
        'M' + ins + ' ' + (ins + len) + 'V' + ins + 'H' + (ins + len),
        'M' + (W - ins - len) + ' ' + ins + 'H' + (W - ins) + 'V' + (ins + len),
        'M' + ins + ' ' + (H - ins - len) + 'V' + (H - ins) + 'H' + (ins + len),
        'M' + (W - ins - len) + ' ' + (H - ins) + 'H' + (W - ins) + 'V' + (H - ins - len)
      ];
      inner = cs.map(function (d) {
        return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + sw2 + '" stroke-linecap="square"/>';
      }).join('');
    }
    if (!inner) return '';
    return '<svg class="clx-frame-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + inner + '</svg>';
  }

  /* Sanitize user custom CSS so it cannot break editor chrome or XML serialization */
  function sanitizeUserCss(raw) {
    if (!raw || typeof raw !== 'string') return '';
    var s = raw.slice(0, 4000);
    // Strip HTML tags, @import, @charset, expression(), javascript:, and external http(s) url()
    s = s.replace(/<!--[\s\S]*?-->/g, '');
    s = s.replace(/<[^>]*>/g, '');
    s = s.replace(/@import\b[^;]*;?/gi, '');
    s = s.replace(/@charset\b[^;]*;?/gi, '');
    s = s.replace(/expression\s*\([^)]*\)/gi, '');
    s = s.replace(/javascript\s*:/gi, '');
    s = s.replace(/url\s*\(\s*['"]?\s*(?:https?:)?\/\/[^)]*\)/gi, 'url("about:blank")');
    // Scope simple rule blocks under .page (preserving @media / @supports wrappers minimally)
    var out = [];
    var blocks = s.split('}');
    for (var i = 0; i < blocks.length; i++) {
      var blk = blocks[i].trim();
      if (!blk) continue;
      var idx = blk.indexOf('{');
      if (idx === -1) continue;
      var sel = blk.slice(0, idx).trim();
      var body = blk.slice(idx + 1).trim();
      if (!sel || !body) continue;
      if (sel[0] === '@') continue; // skip arbitrary at-rules inside custom CSS for safety
      var scoped = sel.split(',').map(function (part) {
        part = part.trim();
        if (!part) return '';
        if (part.indexOf('.page') === 0 || part.indexOf(':root') === 0) {
          return part.replace(/^:root\b/, '.page');
        }
        return '.page ' + part;
      }).filter(Boolean).join(', ');
      if (scoped) out.push(scoped + ' { ' + body + ' }');
    }
    return out.join('\n');
  }

  /* Apply colour overrides onto CSS custom property map */
  function overridePalVars(baseVars, rawX) {
    var x = CFG.sanitize(rawX);
    var v = Object.assign({}, baseVars);
    var c = x.colors;
    var hasBg = !!c.bg;
    var hasInk = !!c.ink;
    var hasAcc = !!c.accent;
    var hasAcc2 = !!c.accent2;
    var hasMut = !!c.muted;
    var hasSurf = !!c.surface;
    var hasLine = !!c.line;

    if (!hasBg && !hasInk && !hasAcc && !hasAcc2 && !hasMut && !hasSurf && !hasLine) {
      return v;
    }

    var bg = c.bg || v['--cb'] || '#ffffff';
    var acc = c.accent || v['--ca'] || '#1d4ed8';
    var ink = c.ink || v['--ci'] || '#111111';
    var mut = c.muted || v['--cm'] || '#555555';
    var dark = lum(bg) < 0.25;

    var cn2 = c.surface ? mix(c.surface, acc, 0.14) : mix(bg, acc, 0.2);
    var a2 = c.accent2 || v['--c2a'] || mix(acc, '#ffffff', 0.5);
    var cdk = mix(acc, '#000000', 0.4);
    var c2t = mix(bg, a2, 0.6);
    var on = cr(acc, '#ffffff') >= cr(acc, '#10141a') ? '#ffffff' : '#10141a';

    v['--cb'] = bg;
    v['--ca'] = acc;
    v['--ci'] = c.contrastLock ? ensure(ink, bg, 4.5) : ink;
    v['--cm'] = c.contrastLock ? ensure(mut, cn2, 4.5) : mut;
    v['--ct'] = c.contrastLock ? ensure(acc, cn2, 4.5) : acc;
    v['--co'] = on;
    v['--cn'] = c.surface || mix(bg, acc, 0.1);
    v['--cn2'] = cn2;
    v['--cc'] = c.surface || (dark ? mix(bg, '#ffffff', 0.06) : mix(bg, '#ffffff', 0.7));
    v['--cw'] = c.surface || (dark ? mix(bg, '#ffffff', 0.045) : mix(bg, '#000000', 0.025));
    v['--cl'] = c.line || mix(bg, v['--ci'], 0.2);
    v['--g1'] = mix(bg, acc, 0.1);
    v['--g2'] = mix(bg, acc, 0.2);
    v['--cdk'] = cdk;
    v['--cdo'] = cr(cdk, '#ffffff') >= cr(cdk, '#10141a') ? '#ffffff' : '#10141a';
    v['--c2a'] = a2;
    v['--c2t'] = c2t;
    v['--c2o'] = c.contrastLock ? ensure(cdk, c2t, 4.5) : cdk;
    v['--c55'] = mix(bg, acc, 0.5);
    v['--lgb'] = dark ? '#ffffff' : 'transparent';
    v['--lgw'] = dark ? '#ffffff' : mix(bg, '#ffffff', 0.7);
    v['--p1'] = mix(bg, a2, 0.6);
    v['--p2'] = mix(bg, acc, 0.28);
    v['--p3'] = mix('#ffe9a8', bg, dark ? 0.8 : 0.35);
    v['--p4'] = mix('#bfe8d2', bg, dark ? 0.8 : 0.3);

    return v;
  }

  /* Build the single deterministic stylesheet string injected into #coverUserCss AND rasterize() */
  var lastExportCss = '';

  function buildUserCss(rawX, opts) {
    var x = CFG.sanitize(rawX);
    var rules = [];
    var skipFonts = !!(opts && opts.skipFonts);

    // 0. Base CSS rules for injected CLX layers (always available cleanly)
    rules.push(
      '.page .clx-bg,.page .clx-wm,.page .clx-frame{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
      '.page .clx-bg{z-index:0}',
      '.page .clx-bg-img{position:absolute;inset:0;width:100%;height:100%;display:block}',
      '.page .clx-wm{z-index:0;display:flex;align-items:center;justify-content:center}',
      '.page .clx-wm-t{font:800 96px/1 var(--hf);letter-spacing:.08em;text-transform:uppercase;color:var(--ci);white-space:nowrap;user-select:none}',
      '.page .clx-wm-grid{position:absolute;inset:-240px;display:grid;grid-template-columns:repeat(3,1fr);place-items:center;gap:48px 36px}',
      '.page .clx-wm-img{max-width:72%;max-height:72%;object-fit:contain;display:block}',
      '.page .clx-frame{z-index:4}',
      '.page .clx-frame-svg{width:100%;height:100%;display:block}',
      '.page .clx-sig{position:absolute;right:48px;bottom:22px;z-index:3;display:flex;flex-direction:column;align-items:center;min-width:150px;pointer-events:none}',
      '.page .clx-sig-img{max-height:42px;max-width:140px;object-fit:contain;display:block;margin-bottom:2px}',
      '.page .clx-sig-ln{width:100%;border-top:1.5px solid var(--ci);padding-top:3px;font:600 11.5px/1.2 var(--bf);color:var(--cm);text-align:center}'
    );

    // 1. Custom uploaded @font-face (data URIs from IndexedDB)
    if (!skipFonts && x.type.customFonts.length) {
      x.type.customFonts.forEach(function (cf) {
        var uri = CFG.getAssetSync(cf.id);
        if (!uri) return;
        var safeFam = 'CLU_' + cf.id.replace(/[^a-zA-Z0-9_]/g, '');
        var safeFmt = cf.fmt || 'truetype';
        rules.push('@font-face{font-family:"' + safeFam + '";src:url("' + uri + '") format("' + safeFmt + '");font-weight:100 900;font-style:normal;font-display:swap}');
      });
    }

    // 2. Background mode (gradient / pattern)
    var b = x.bg;
    if (b.mode === 'linear') {
      var g2 = b.gradColor2 || 'var(--cn2)';
      rules.push('.page{background-image:linear-gradient(' + b.gradAngle + 'deg,var(--cb) 0%,' + g2 + ' 100%)!important}');
    } else if (b.mode === 'radial') {
      var g2r = b.gradColor2 || 'var(--cn2)';
      rules.push('.page{background-image:radial-gradient(circle at 50% 30%,var(--cb) 0%,' + g2r + ' 100%)!important}');
    } else if (b.mode === 'pattern' && b.pattern !== 'none') {
      var patCol = x.colors.accent || (opts && opts.effectiveAccent) || '#1d4ed8';
      var uri = patternSvgUri(b.pattern, patCol, b.patternOpacity, b.patternSize);
      if (uri) {
        rules.push('.page{background-image:' + uri + '!important;background-repeat:repeat!important}');
      }
    }

    // 3. Typography overrides (applied cleanly across all 15 templates)
    var ty = x.type;
    var hf = resolveFontFamily(ty.headFont, ty.customFonts);
    var bf = resolveFontFamily(ty.bodyFont, ty.customFonts);
    var mf = resolveFontFamily(ty.monoFont, ty.customFonts);
    if (hf) rules.push('.page{--hf:' + hf + '!important}');
    if (bf) rules.push('.page{--bf:' + bf + '!important}');
    if (mf) rules.push('.page{--mf:' + mf + '!important}');
    if (ty.bodyScale && ty.bodyScale !== 1) {
      rules.push('.page{font-size:' + (15 * ty.bodyScale).toFixed(2) + 'px!important}');
      rules.push('.page .pb p,.page .row,.page .info,.page .cb,.page .dt{font-size:' + (ty.bodyScale * 100).toFixed(1) + '%}');
    }
    if (ty.lineHeight !== null) {
      rules.push('.page,.page p,.page .row,.page .pb p{line-height:' + ty.lineHeight + '!important}');
    }
    if (ty.letterSpacing !== null) {
      rules.push('.page .ttl,.page .dept,.page .dp,.page .on,.page .pb h4{letter-spacing:' + ty.letterSpacing + 'em!important}');
    }
    if (ty.titleTransform) {
      rules.push('.page .ttl{text-transform:' + ty.titleTransform + '!important}');
    }
    if (ty.titleWeight !== null) {
      rules.push('.page .ttl{font-weight:' + ty.titleWeight + '!important}');
    }
    if (ty.titleItalic !== null) {
      rules.push('.page .ttl{font-style:' + (ty.titleItalic ? 'italic' : 'normal') + '!important}');
    }
    if (ty.titleAlign) {
      var ta = ty.titleAlign;
      var jc = ta === 'left' ? 'flex-start' : ta === 'right' ? 'flex-end' : 'center';
      rules.push('.page .ttl{text-align:' + ta + '!important;align-self:' + jc + '!important}');
    }

    // 4. Layout & spacing overrides
    var ly = x.layout;
    var padDecls = [];
    if (ly.padTop !== null) padDecls.push('padding-top:' + ly.padTop + 'px!important');
    if (ly.padRight !== null) padDecls.push('padding-right:' + ly.padRight + 'px!important');
    if (ly.padBottom !== null) padDecls.push('padding-bottom:' + ly.padBottom + 'px!important');
    if (ly.padLeft !== null) padDecls.push('padding-left:' + ly.padLeft + 'px!important');
    if (padDecls.length) {
      rules.push('.page .in,.page .bd,.page .frm>.main,.page .mn{' + padDecls.join(';') + '}');
    }
    if (ly.gapScale !== 1) {
      rules.push('.page .in,.page .mid,.page .md,.page .mm,.page .bd,.page .mn,.page .main,.page .code{gap:' + Math.round(16 * ly.gapScale) + 'px}');
      rules.push('.page .info,.page .cb,.page .box,.page .tbl,.page .lab,.page .ppl,.page .cols,.page .pair,.page .dt,.page .dr{margin-top:' + Math.round(18 * ly.gapScale) + 'px!important}');
    }
    if (ly.align) {
      rules.push('.page .in,.page .mid,.page .md,.page .mm,.page .dept,.page .dp,.page .on{text-align:' + ly.align + '!important}');
      var alJc = ly.align === 'left' ? 'flex-start' : ly.align === 'right' ? 'flex-end' : 'center';
      rules.push('.page .mid,.page .md,.page .mm,.page .hd{align-items:' + alJc + '!important}');
    }
    if (ly.cardRadius !== null) {
      var crPx = ly.cardRadius + 'px';
      rules.push('.page .info,.page .cb,.page .box,.page .card,.page .pb,.page .spec,.page .lab,.page .tc,.page .tag,.page .badge,.page .dt,.page .cdx,.page .cdi,.page .row,.page .chip{border-radius:' + crPx + '!important}');
    }
    if (ly.peopleCols === 'stack') {
      rules.push('.page .ppl,.page .two,.page .cols,.page .pair,.page .flow{grid-template-columns:1fr!important;display:grid!important;gap:14px!important}');
      rules.push('.page .vd,.page .cols>.vl,.page .flow>.arr{display:none!important}');
    } else if (ly.peopleCols === 'reverse') {
      rules.push('.page .ppl,.page .two,.page .cols,.page .pair,.page .flow{direction:rtl}');
      rules.push('.page .ppl>*,.page .two>*,.page .cols>*,.page .pair>*,.page .flow>*{direction:ltr}');
    }

    // 4b. Hidden sections
    var hid = ly.hidden || [];
    if (hid.indexOf('logo') !== -1) rules.push('.page .lg,.page .lgw{display:none!important}');
    if (hid.indexOf('dept') !== -1) rules.push('.page .dept,.page .dp,.page .wdept,.page .out{display:none!important}');
    if (hid.indexOf('on') !== -1) rules.push('.page .on,.page .onr{display:none!important}');
    if (hid.indexOf('course') !== -1) rules.push('.page .info,.page .cb,.page .spec,.page .meta,.page .json,.page .cinfo,.page .chips,.page .grid,.page .box,.page .tbl,.page .lab,.page .cdx{display:none!important}');
    if (hid.indexOf('people') !== -1) rules.push('.page .ppl,.page .two,.page .cols,.page .pair,.page .flow{display:none!important}');
    if (hid.indexOf('date') !== -1) rules.push('.page .dt,.page .dr,.page .ft,.page .end{display:none!important}');
    if (hid.indexOf('art') !== -1) rules.push('.page .art,.page .fw,.page .st,.page .wv,.page .trace,.page .sq,.page .plant,.page .flowmini,.page .dots,.page .lanes,.page .moon,.page .ruler,.page .swash,.page .tape{display:none!important}');
    if (hid.indexOf('loc') !== -1) rules.push('.page .loc{display:none!important}');

    // 4c. Block order: elements are tagged by markRoles() (data-clxr / .clx-cont / .clx-flat)
    if (ly.blockOrder && ly.blockOrder.length === 5) {
      rules.push('.page .clx-cont{display:flex!important;flex-direction:column!important}');
      rules.push('.page .clx-flat{display:contents!important}');
      ly.blockOrder.forEach(function (role, idx) {
        rules.push('.page [data-clxr="' + role + '"]{order:' + (idx + 1) + '!important}');
      });
    }

    // 5. Frame & art opacity
    if (x.frame.style !== 'template') {
      rules.push('.page .fr1,.page .fr2,.page .frm>.bk{display:none!important}');
      rules.push('.page .frm{border-color:transparent!important}');
    }
    if (x.frame.artOpacity !== 1) {
      rules.push('.page .art,.page .fw,.page .st,.page .wv,.page .plant,.page .trace{opacity:' + x.frame.artOpacity + '!important}');
    }

    // 6. Logo overrides
    var lg = x.logo;
    if (lg.height !== null) {
      rules.push('.page .lg{height:' + lg.height + 'px!important;width:auto!important;max-width:440px!important}');
    }
    if (lg.align) {
      var lAl = lg.align === 'left' ? 'flex-start' : lg.align === 'right' ? 'flex-end' : 'center';
      rules.push('.page .lg{align-self:' + lAl + '!important;justify-content:' + lAl + '!important}');
      rules.push('.page .lgw{justify-content:' + lAl + '!important}');
    }
    if (lg.shape !== 'none') {
      var lRad = lg.shape === 'circle' ? '999px' : lg.shape === 'badge' ? '22px' : '12px';
      var lBg = lg.bg || '#ffffff';
      rules.push('.page .lg{border-radius:' + lRad + '!important;background:' + lBg + '!important;padding:' + (lg.pad !== null ? lg.pad : 8) + 'px ' + (lg.pad !== null ? Math.max(lg.pad, 10) : 16) + 'px!important}');
      if (lg.shape === 'badge') {
        rules.push('.page .lg{border:1.5px solid var(--ca)!important}');
      }
      if (lg.shape === 'circle' && lg.height !== null) {
        rules.push('.page .lg{width:' + lg.height + 'px!important}');
      }
    } else if (lg.bg) {
      rules.push('.page .lg{background:' + lg.bg + '!important}');
    }
    if (lg.pad !== null && lg.shape === 'none') {
      rules.push('.page .lg{padding:' + lg.pad + 'px!important}');
    }
    if (lg.grayscale) {
      rules.push('.page img.logo{filter:grayscale(1) contrast(1.08)!important}');
    }

    // 7. Extra details density helper when maxCd=12
    if (x.meta.maxCd === 12) {
      rules.push('.page .cdx.two{column-gap:16px;row-gap:calc(4px*var(--cdg))}');
    }

    // 7b. Per-field style overrides (F3) — emitted only when non-empty for byte-identical defaults
    if (x.fields && Object.keys(x.fields).length) {
      var dateFields = { performDate: 1, submissionDate: 1 };
      Object.keys(x.fields).forEach(function (fid) {
        var f = x.fields[fid];
        if (!f) return;
        var sel = dateFields[fid] ? '.page [data-d="' + fid + '"] .dtxt' : '.page [data-f="' + fid + '"]';
        var decls = [];
        if (f.color) decls.push('color:' + f.color + '!important');
        if (f.weight) decls.push('font-weight:' + f.weight + '!important');
        if (typeof f.italic === 'boolean') decls.push('font-style:' + (f.italic ? 'italic' : 'normal') + '!important');
        if (decls.length) rules.push(sel + '{' + decls.join(';') + '}');
        if (f.hidden) {
          rules.push((dateFields[fid] ? '.page [data-d="' + fid + '"]' : '.page [data-f="' + fid + '"]') + '{display:none!important}');
        }
      });
    }

    // 8. User custom CSS (sanitized + scoped under .page)
    var userCss = sanitizeUserCss(x.css.custom);
    if (userCss) {
      rules.push('/* user custom css */\n' + userCss);
    }

    return rules.join('\n');
  }

  function ensureStyleEl() {
    var el = document.getElementById('coverUserCss');
    if (!el) {
      el = document.createElement('style');
      el.id = 'coverUserCss';
      var ref = document.getElementById('coverCss');
      if (ref && ref.parentNode) ref.parentNode.insertBefore(el, ref.nextSibling);
      else document.head.appendChild(el);
    }
    return el;
  }

  function updateGlobalCss(rawX, opts) {
    var css = buildUserCss(rawX, opts);
    lastExportCss = css;
    ensureStyleEl().textContent = css;
    return css;
  }

  /* Sync decorative/asset DOM layers inside a .page element (live sheet, #peek, or clone) */
  function syncLayers(page, rawX, opts) {
    if (!page) return;
    var x = CFG.sanitize(rawX);
    var skipHeavy = !!(opts && opts.skipHeavy);

    // Clear old CLX layers first
    ['.clx-bg', '.clx-wm', '.clx-frame', '.clx-sig'].forEach(function (sel) {
      var old = page.querySelector(sel);
      if (old) old.remove();
    });

    // Ensure main content stays above z-index:0 layers
    var bgUri = (!skipHeavy && x.bg.mode === 'image' && x.bg.imageId) ? CFG.getAssetSync(x.bg.imageId) : null;
    if (bgUri) {
      var bgWrap = document.createElement('div');
      bgWrap.className = 'clx-bg no-select';
      bgWrap.setAttribute('aria-hidden', 'true');
      if (x.bg.imageFit === 'tile') {
        bgWrap.style.backgroundImage = 'url("' + bgUri + '")';
        bgWrap.style.backgroundRepeat = 'repeat';
        bgWrap.style.backgroundSize = '240px auto';
        bgWrap.style.opacity = String(x.bg.imageOpacity);
      } else {
        var bImg = document.createElement('img');
        bImg.className = 'clx-bg-img';
        bImg.alt = '';
        bImg.src = bgUri;
        bImg.style.objectFit = x.bg.imageFit === 'contain' ? 'contain' : 'cover';
        bImg.style.opacity = String(x.bg.imageOpacity);
        bgWrap.appendChild(bImg);
      }
      page.insertBefore(bgWrap, page.firstChild);
    }

    // Watermark layer
    if (x.wm.mode !== 'none' && !skipHeavy) {
      var wmNode = null;
      var wmSrc = null;
      if (x.wm.mode === 'text' && x.wm.text.trim()) {
        wmNode = document.createElement('div');
        wmNode.className = 'clx-wm';
        wmNode.setAttribute('aria-hidden', 'true');
        if (x.wm.repeat) {
          var gr = document.createElement('div');
          gr.className = 'clx-wm-grid';
          gr.style.transform = 'rotate(' + x.wm.angle + 'deg)';
          for (var i = 0; i < 12; i++) {
            var sp = document.createElement('span');
            sp.className = 'clx-wm-t';
            sp.textContent = x.wm.text;
            sp.style.fontSize = Math.max(24, Math.round(x.wm.size * 0.5)) + 'px';
            sp.style.opacity = String(x.wm.opacity);
            gr.appendChild(sp);
          }
          wmNode.appendChild(gr);
        } else {
          var st = document.createElement('span');
          st.className = 'clx-wm-t';
          st.textContent = x.wm.text;
          st.style.fontSize = x.wm.size + 'px';
          st.style.opacity = String(x.wm.opacity);
          st.style.transform = 'rotate(' + x.wm.angle + 'deg)';
          wmNode.appendChild(st);
        }
      } else {
        if (x.wm.mode === 'logo') {
          var logoEl = page.querySelector('img.logo');
          wmSrc = logoEl ? logoEl.getAttribute('src') : null;
        } else if (x.wm.mode === 'image' && x.wm.imageId) {
          wmSrc = CFG.getAssetSync(x.wm.imageId);
        }
        if (wmSrc) {
          wmNode = document.createElement('div');
          wmNode.className = 'clx-wm';
          wmNode.setAttribute('aria-hidden', 'true');
          var wi = document.createElement('img');
          wi.className = 'clx-wm-img';
          wi.alt = '';
          wi.src = wmSrc;
          wi.style.opacity = String(x.wm.opacity);
          wi.style.width = Math.round(x.wm.size * 3.8) + 'px';
          wi.style.transform = 'rotate(' + x.wm.angle + 'deg)';
          wmNode.appendChild(wi);
        }
      }
      if (wmNode) {
        page.insertBefore(wmNode, page.firstChild);
      }
    }

    // Custom SVG Frame overlay
    if (x.frame.style !== 'template' && x.frame.style !== 'none') {
      var frWrap = document.createElement('div');
      frWrap.className = 'clx-frame';
      frWrap.setAttribute('aria-hidden', 'true');
      var fCol = page.style.getPropertyValue('--ca') || '#1d4ed8';
      frWrap.innerHTML = frameSvgMarkup(x.frame, fCol);
      page.appendChild(frWrap);
    }

    // Optional Signature / Remarks footer block
    if (x.sig.enabled && !skipHeavy) {
      var sigWrap = document.createElement('div');
      sigWrap.className = 'clx-sig';
      var sigSrc = x.sig.imageId ? CFG.getAssetSync(x.sig.imageId) : null;
      if (sigSrc) {
        var si = document.createElement('img');
        si.className = 'clx-sig-img';
        si.alt = '';
        si.src = sigSrc;
        sigWrap.appendChild(si);
      }
      var sl = document.createElement('div');
      sl.className = 'clx-sig-ln';
      sl.textContent = x.sig.label || 'Signature';
      sigWrap.appendChild(sl);
      page.appendChild(sigWrap);
    }
  }

  /* Apply design overrides to a page element and refresh #coverUserCss when requested */
  /* Block order: tag each cover block with its role. Wrapper blocks that hold several roles
     (title+course, people+date) are flattened with display:contents so their children can be
     ordered independently. Templates with a non-linear layout are not reorderable. */
  var NO_REORDER = ['t-alg'];
  var FLAT_CLS = ['mid', 'md', 'mm', 'tc', 'bt'];
  var ROLE_CLS = {
    header: ['hd', 'mt', 'lgrow', 'ruler', 'hdr', 'lg', 'dept', 'dp', 'out'],
    title: ['kicker', 'tag', 'tagrow', 'on', 'onr', 'ttl', 'fit', 'ul', 'fl', 'rb', 'badge'],
    course: ['info', 'cb', 'spec', 'grid', 'meta', 'cdx', 'lab', 'json'],
    people: ['ppl', 'cols', 'pair', 'flow', 'two'],
    date: ['dt', 'dr', 'ft', 'end']
  };
  function hasCls(el, list) {
    for (var i = 0; i < list.length; i++) if (el.classList.contains(list[i])) return list[i];
    return null;
  }
  function roleOfEl(el) {
    for (var r in ROLE_CLS) if (hasCls(el, ROLE_CLS[r])) return r;
    return null;
  }
  function reorderContainer(page) {
    if (page.classList.contains('t-bp')) return page.querySelector('.main');
    return page.querySelector('.in') || page.querySelector('.bd') || page.querySelector('.mn');
  }
  /* Roles that can actually move on this template (Blueprint is a fixed sheet: only title and course swap) */
  function movableRoles(page) {
    if (page && page.classList.contains('t-bp')) return ['title', 'course'];
    return canReorder(page) ? ['header', 'title', 'course', 'people', 'date'] : [];
  }
  function canReorder(page) {
    if (!page) return false;
    for (var i = 0; i < NO_REORDER.length; i++) if (page.classList.contains(NO_REORDER[i])) return false;
    return !!reorderContainer(page);
  }
  function markRoles(page, order) {
    Array.prototype.forEach.call(page.querySelectorAll('[data-clxr]'), function (e) { e.removeAttribute('data-clxr'); });
    Array.prototype.forEach.call(page.querySelectorAll('.clx-flat,.clx-cont'), function (e) { e.classList.remove('clx-flat'); e.classList.remove('clx-cont'); });
    if (!order || order.length !== 5 || !canReorder(page)) return;
    var cont = reorderContainer(page);
    cont.classList.add('clx-cont');
    var items = [];
    Array.prototype.forEach.call(cont.children, function (ch) {
      if (hasCls(ch, FLAT_CLS)) {
        ch.classList.add('clx-flat');
        Array.prototype.forEach.call(ch.children, function (g) { items.push(g); });
      } else {
        items.push(ch);
      }
    });
    var roles = items.map(function (el) { return roleOfEl(el); });
    /* Terminal prompt lines ("$ cat ...") have no class: they belong to the block that follows */
    items.forEach(function (el, i) {
      if (roles[i] || el.tagName !== 'P' || !el.querySelector('.pr')) return;
      for (var j = i + 1; j < items.length; j++) if (roles[j]) { roles[i] = roles[j]; break; }
    });
    var last = null;
    items.forEach(function (el, i) {
      var r = roles[i] || last || 'header';
      if (el.tagName === 'I' || el.tagName.toLowerCase() === 'svg') { return; }
      el.setAttribute('data-clxr', r);
      last = r;
    });
  }

  function applyToPage(page, rawX, opts) {
    if (!page) return;
    var x = CFG.sanitize(rawX);
    var isThumb = !!(opts && opts.isThumb);
    if (!isThumb) {
      updateGlobalCss(x, { effectiveAccent: page.style.getPropertyValue('--ca') });
    }
    page.dataset.clxScale = String(x.type.titleScale || 1);
    syncLayers(page, x, { skipHeavy: isThumb });
    markRoles(page, x.layout.blockOrder);
  }

  function getTitleScale(rawX) {
    var x = CFG.sanitize(rawX);
    return x.type.titleScale || 1;
  }

  function getExportCss(rawX, effectiveAccent) {
    if (rawX) return buildUserCss(rawX, { effectiveAccent: effectiveAccent });
    return lastExportCss || (document.getElementById('coverUserCss') ? document.getElementById('coverUserCss').textContent : '');
  }

  window.CLDesignEngine = {
    overridePalVars: overridePalVars,
    updateGlobalCss: updateGlobalCss,
    applyToPage: applyToPage,
    canReorder: canReorder,
    movableRoles: movableRoles,
    syncLayers: syncLayers,
    getTitleScale: getTitleScale,
    getExportCss: getExportCss,
    sanitizeUserCss: sanitizeUserCss,
    contrastRatio: cr,
    FONT_STACKS: FONT_STACKS
  };
})();
