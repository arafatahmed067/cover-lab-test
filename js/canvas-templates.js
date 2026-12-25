/* CoverLab Open Canvas Editor — Renderer & Template-to-Elements Converter
 * Renders any CLCanvas doc to standalone self-contained DOM (matching screen, PNG/PDF export,
 * and Print) and converts all 15 classic templates (Assignment & Lab modes) into editable
 * elements by measuring their real computed geometry & styles inside an offscreen A4 sandbox.
 */
(function (root) {
  'use strict';

  var M = root.CLCanvas && root.CLCanvas.model;
  if (!M) return;

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function hexOrVal(v, fb) {
    if (!v || typeof v !== 'string') return fb;
    return v;
  }

  /* Build SVG markup for a shape element */
  function shapeSvgMarkup(el) {
    var st = el.style || {};
    var w = Math.max(4, el.w || 100);
    var h = Math.max(2, el.h || 60);
    var stroke = st.strokeColor || st.borderColor || '#1e3a8a';
    var sw = st.borderWidth != null ? st.borderWidth : (st.strokeWidth != null ? st.strokeWidth : 2);
    var dash = st.borderStyle === 'dashed' ? ' stroke-dasharray="' + (sw * 3.5) + ' ' + (sw * 2.5) + '"'
      : (st.borderStyle === 'dotted' ? ' stroke-dasharray="' + sw + ' ' + (sw * 2) + '" stroke-linecap="round"' : '');
    var gradId = 'g_' + el.id.replace(/[^a-zA-Z0-9_]/g, '');
    var defs = '';
    var fill = 'none';
    if (st.bgMode !== 'none') {
      if (st.bgMode === 'linear') {
        var ang = ((st.bgAngle != null ? st.bgAngle : 135) - 90) * Math.PI / 180;
        var x1 = 50 - Math.cos(ang) * 50, y1 = 50 - Math.sin(ang) * 50;
        var x2 = 50 + Math.cos(ang) * 50, y2 = 50 + Math.sin(ang) * 50;
        defs = '<defs><linearGradient id="' + gradId + '" x1="' + x1.toFixed(1) + '%" y1="' + y1.toFixed(1) + '%" x2="' + x2.toFixed(1) + '%" y2="' + y2.toFixed(1) + '%"><stop offset="0%" stop-color="' + escHtml(st.bg || '#e2e8f0') + '"/><stop offset="100%" stop-color="' + escHtml(st.bg2 || '#cbd5e1') + '"/></linearGradient></defs>';
        fill = 'url(#' + gradId + ')';
      } else {
        fill = escHtml(st.bg || '#e2e8f0');
      }
    }

    var body = '';
    var s = el.shape || 'rect';
    if (s === 'line') {
      var my = h / 2;
      body = '<line x1="0" y1="' + my + '" x2="' + w + '" y2="' + my + '" stroke="' + escHtml(stroke) + '" stroke-width="' + Math.max(1, sw) + '"' + dash + '/>';
    } else if (s === 'arrow') {
      var ay = h / 2;
      var head = Math.min(18, Math.max(8, h * 0.42), w * 0.3);
      body = '<line x1="0" y1="' + ay + '" x2="' + Math.max(0, w - head) + '" y2="' + ay + '" stroke="' + escHtml(stroke) + '" stroke-width="' + Math.max(1.5, sw) + '"' + dash + '/>' +
        '<polygon points="' + w + ',' + ay + ' ' + Math.max(0, w - head) + ',' + (ay - head * 0.55) + ' ' + Math.max(0, w - head) + ',' + (ay + head * 0.55) + '" fill="' + escHtml(stroke) + '"/>';
    } else if (s === 'triangle') {
      body = '<polygon points="' + (w / 2) + ',' + sw + ' ' + (w - sw) + ',' + (h - sw) + ' ' + sw + ',' + (h - sw) + '" fill="' + fill + '" stroke="' + escHtml(sw > 0 ? stroke : 'none') + '" stroke-width="' + sw + '" stroke-linejoin="round"' + dash + '/>';
    } else if (s === 'diamond') {
      body = '<polygon points="' + (w / 2) + ',' + sw + ' ' + (w - sw) + ',' + (h / 2) + ' ' + (w / 2) + ',' + (h - sw) + ' ' + sw + ',' + (h / 2) + '" fill="' + fill + '" stroke="' + escHtml(sw > 0 ? stroke : 'none') + '" stroke-width="' + sw + '" stroke-linejoin="round"' + dash + '/>';
    } else if (s === 'star') {
      var cx = w / 2, cy = h / 2, ro = Math.min(w, h) / 2 - sw, ri = ro * 0.44, pts = [];
      for (var i = 0; i < 10; i++) {
        var r = i % 2 === 0 ? ro : ri;
        var a = (i * Math.PI / 5) - Math.PI / 2;
        pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
      }
      body = '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + escHtml(sw > 0 ? stroke : 'none') + '" stroke-width="' + sw + '" stroke-linejoin="round"' + dash + '/>';
    } else if (s === 'corner') {
      var cs = Math.max(1.5, sw);
      body = '<path d="M' + cs + ' ' + (h - cs) + 'V' + cs + 'H' + (w - cs) + '" fill="none" stroke="' + escHtml(stroke) + '" stroke-width="' + cs + '"' + dash + '/>' +
        '<path d="M' + (cs + 8) + ' ' + (h * 0.55) + 'V' + (cs + 8) + 'H' + (w * 0.55) + '" fill="none" stroke="' + escHtml(stroke) + '" stroke-width="' + Math.max(1, cs * 0.6) + '" opacity="0.6"/>';
    } else if (s === 'divider') {
      var dy = h / 2, dm = Math.min(9, h * 0.34);
      body = '<line x1="0" y1="' + dy + '" x2="' + (w / 2 - dm * 1.8) + '" y2="' + dy + '" stroke="' + escHtml(stroke) + '" stroke-width="' + Math.max(1, sw) + '"' + dash + '/>' +
        '<polygon points="' + (w / 2) + ',' + (dy - dm) + ' ' + (w / 2 + dm) + ',' + dy + ' ' + (w / 2) + ',' + (dy + dm) + ' ' + (w / 2 - dm) + ',' + dy + '" fill="' + escHtml(stroke) + '"/>' +
        '<line x1="' + (w / 2 + dm * 1.8) + '" y1="' + dy + '" x2="' + w + '" y2="' + dy + '" stroke="' + escHtml(stroke) + '" stroke-width="' + Math.max(1, sw) + '"' + dash + '/>';
    } else if (s === 'circle') {
      body = '<ellipse cx="' + (w / 2) + '" cy="' + (h / 2) + '" rx="' + Math.max(1, w / 2 - sw / 2) + '" ry="' + Math.max(1, h / 2 - sw / 2) + '" fill="' + fill + '" stroke="' + escHtml(sw > 0 ? stroke : 'none') + '" stroke-width="' + sw + '"' + dash + '/>';
    } else {
      var rx = s === 'round' ? (st.radius != null ? st.radius : 12) : (st.radius || 0);
      body = '<rect x="' + (sw / 2) + '" y="' + (sw / 2) + '" width="' + Math.max(1, w - sw) + '" height="' + Math.max(1, h - sw) + '" rx="' + rx + '" ry="' + rx + '" fill="' + fill + '" stroke="' + escHtml(sw > 0 ? stroke : 'none') + '" stroke-width="' + sw + '"' + dash + '/>';
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + defs + body + '</svg>';
  }

  /* Pattern SVG data URI for page background */
  function patternDataUri(pattern, color, opacity, size) {
    color = color || '#1e293b';
    opacity = opacity != null ? opacity : 0.08;
    size = Math.max(8, size || 24);
    var inner = '';
    if (pattern === 'dots') inner = '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="1.6" fill="' + color + '" fill-opacity="' + opacity + '"/>';
    else if (pattern === 'grid') inner = '<path d="M' + size + ' 0H0V' + size + '" fill="none" stroke="' + color + '" stroke-opacity="' + opacity + '" stroke-width="1"/>';
    else if (pattern === 'lines') inner = '<line x1="0" y1="' + (size - 0.5) + '" x2="' + size + '" y2="' + (size - 0.5) + '" stroke="' + color + '" stroke-opacity="' + opacity + '" stroke-width="1"/>';
    else if (pattern === 'diag') inner = '<path d="M0 ' + size + 'L' + size + ' 0M-' + (size / 4) + ' ' + (size / 4) + 'L' + (size / 4) + ' -' + (size / 4) + 'M' + (size * 0.75) + ' ' + (size * 1.25) + 'L' + (size * 1.25) + ' ' + (size * 0.75) + '" stroke="' + color + '" stroke-opacity="' + opacity + '" stroke-width="1"/>';
    else if (pattern === 'cross') inner = '<path d="M' + (size / 2) + ' ' + (size / 2 - 4) + 'v8M' + (size / 2 - 4) + ' ' + (size / 2) + 'h8" stroke="' + color + '" stroke-opacity="' + opacity + '" stroke-width="1"/>';
    else return '';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '">' + inner + '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  function applyBoxShadow(node, st) {
    if (st && st.shadow) {
      node.style.boxShadow = (st.shadowX || 0) + 'px ' + (st.shadowY != null ? st.shadowY : 6) + 'px ' + (st.shadowBlur != null ? st.shadowBlur : 18) + 'px ' + (st.shadowColor || 'rgba(15,23,42,0.2)');
    }
  }

  function applyTextStyle(node, st) {
    if (!st) return;
    if (st.fontFamily) node.style.fontFamily = st.fontFamily;
    if (st.fontSize) node.style.fontSize = st.fontSize + 'px';
    if (st.fontWeight) node.style.fontWeight = String(st.fontWeight);
    if (st.fontStyle) node.style.fontStyle = st.fontStyle;
    if (st.textDecoration) node.style.textDecoration = st.textDecoration;
    if (st.letterSpacing != null) node.style.letterSpacing = st.letterSpacing + 'em';
    if (st.lineHeight != null) node.style.lineHeight = String(st.lineHeight);
    if (st.textAlign) {
      node.style.textAlign = st.textAlign;
      node.style.alignItems = st.textAlign === 'center' ? 'center' : (st.textAlign === 'right' ? 'flex-end' : 'flex-start');
      if (node.classList.contains('is-inline')) {
        node.style.justifyContent = st.textAlign === 'center' ? 'center' : (st.textAlign === 'right' ? 'flex-end' : 'flex-start');
        node.style.alignItems = 'baseline';
      }
    }
    if (st.textTransform) node.style.textTransform = st.textTransform;
    if (st.color) node.style.color = st.color;
    if (st.bgMode === 'solid' && st.bg && st.bg !== 'transparent') node.style.background = st.bg;
    else if (st.bgMode === 'linear' && st.bg) node.style.background = 'linear-gradient(' + (st.bgAngle != null ? st.bgAngle : 135) + 'deg,' + st.bg + ',' + (st.bg2 || '#cbd5e1') + ')';
    else if (st.bg && st.bg !== 'transparent' && st.bgMode !== 'none') node.style.background = st.bg;
    if (st.borderWidth > 0 && st.borderStyle !== 'none') {
      node.style.border = st.borderWidth + 'px ' + (st.borderStyle || 'solid') + ' ' + (st.borderColor || '#cbd5e1');
    }
    if (st.radius > 0) node.style.borderRadius = st.radius + 'px';
    if (st.paddingTop != null) node.style.paddingTop = st.paddingTop + 'px';
    if (st.paddingRight != null) node.style.paddingRight = st.paddingRight + 'px';
    if (st.paddingBottom != null) node.style.paddingBottom = st.paddingBottom + 'px';
    if (st.paddingLeft != null) node.style.paddingLeft = st.paddingLeft + 'px';
    if (st.verticalAlign === 'top') node.style.justifyContent = node.classList.contains('is-inline') ? node.style.justifyContent : 'flex-start';
    else if (st.verticalAlign === 'bottom') node.style.justifyContent = node.classList.contains('is-inline') ? node.style.justifyContent : 'flex-end';
    applyBoxShadow(node, st);
  }

  function resolveFieldValue(binding, ctx) {
    var D = (ctx && ctx.D) || {};
    var LB = (ctx && ctx.LB) || {};
    var mode = (ctx && ctx.mode) || 'assignment';
    var fmtDate = (ctx && ctx.fmtDate) || function (v) { return v || ''; };
    if (binding === 'submissionDate' || binding === 'performDate') return fmtDate(D[binding]);
    if (binding === 'docTypeLabel') {
      var k = mode + '.type';
      return LB[k] !== undefined ? LB[k] : (mode === 'lab' ? 'LAB REPORT' : 'ASSIGNMENT NO.');
    }
    if (binding === 'onLabel') {
      var ok = mode + '.on';
      return LB[ok] !== undefined ? LB[ok] : (mode === 'lab' ? 'Experiment on' : 'Assignment on');
    }
    return D[binding] || '';
  }

  function renderElement(el, ctx) {
    var wrap = document.createElement('div');
    wrap.className = 'clc-el clc-type-' + el.type + (el.hidden ? ' is-hidden' : '') + (el.locked ? ' is-locked' : '');
    wrap.dataset.clcId = el.id;
    wrap.style.left = el.x + 'px';
    wrap.style.top = el.y + 'px';
    wrap.style.width = el.w + 'px';
    wrap.style.height = el.h + 'px';
    wrap.style.zIndex = String(el.z || 1);
    wrap.style.opacity = String(el.opacity != null ? el.opacity : 1);
    if (el.rotation) wrap.style.transform = 'rotate(' + el.rotation + 'deg)';

    var st = el.style || {};
    if (el.type === 'text') {
      var t = document.createElement('div');
      t.className = 'clc-el-text';
      t.dataset.clcText = '1';
      t.dataset.ph = 'Text';
      t.textContent = el.text || '';
      applyTextStyle(t, st);
      wrap.appendChild(t);
    } else if (el.type === 'field') {
      var f = document.createElement('div');
      var inline = !(el.labelStyle && el.labelStyle.inline === false);
      f.className = 'clc-el-field' + (el.showLabel && inline ? ' is-inline' : '');
      f.dataset.clcBind = el.binding;
      if (el.autoFit) {
        f.dataset.clcAutofit = '1';
        f.dataset.clcFitmax = String(el.fitMax || st.fontSize || 40);
        f.dataset.clcFitmin = String(el.fitMin || 18);
      }
      applyTextStyle(f, st);
      if (el.showLabel) {
        var lbl = document.createElement('span');
        lbl.className = 'clc-flbl';
        var ls = el.labelStyle || {};
        lbl.textContent = (el.labelText || (M.FIELD_META[el.binding] && M.FIELD_META[el.binding].fieldLabel) || '');
        if (ls.color) lbl.style.color = ls.color;
        if (ls.fontSize) lbl.style.fontSize = ls.fontSize + 'px';
        if (ls.fontWeight) lbl.style.fontWeight = String(ls.fontWeight);
        if (ls.fontFamily) lbl.style.fontFamily = ls.fontFamily;
        f.appendChild(lbl);
      }
      var val = document.createElement('span');
      val.className = 'clc-fval';
      val.dataset.clcVal = el.binding;
      val.dataset.ph = (M.FIELD_META[el.binding] && M.FIELD_META[el.binding].ph) || el.binding;
      val.textContent = resolveFieldValue(el.binding, ctx);
      f.appendChild(val);
      wrap.appendChild(f);
    } else if (el.type === 'shape') {
      var sh = document.createElement('div');
      sh.className = 'clc-el-shape';
      sh.innerHTML = shapeSvgMarkup(el);
      if (st.shadow) {
        sh.style.filter = 'drop-shadow(' + (st.shadowX || 0) + 'px ' + (st.shadowY != null ? st.shadowY : 6) + 'px ' + (st.shadowBlur != null ? st.shadowBlur : 12) + 'px ' + (st.shadowColor || 'rgba(15,23,42,0.22)') + ')';
      }
      wrap.appendChild(sh);
    } else if (el.type === 'table') {
      var tbl = document.createElement('table');
      tbl.className = 'clc-el-table';
      tbl.style.fontSize = (st.fontSize || 13) + 'px';
      tbl.style.color = st.color || '#0f172a';
      if (st.fontFamily) tbl.style.fontFamily = '"' + String(st.fontFamily).replace(/"/g, '') + '", sans-serif';
      var bCol = st.borderColor || '#334155';
      var bW = st.borderWidth != null ? st.borderWidth : 1;
      var hBg = st.bg || '#f1f5f9';
      var rows = Array.isArray(el.rows) ? el.rows : [];
      var tbody = document.createElement('tbody');
      rows.forEach(function (row, rIdx) {
        var tr = document.createElement('tr');
        var isHead = el.headerRow !== false && rIdx === 0;
        (Array.isArray(row) ? row : []).forEach(function (cellTxt) {
          var cell = document.createElement(isHead ? 'th' : 'td');
          cell.textContent = typeof cellTxt === 'string' ? cellTxt : '';
          cell.style.border = bW + 'px solid ' + bCol;
          if (isHead) {
            cell.style.backgroundColor = hBg;
            cell.style.fontWeight = '700';
          }
          tr.appendChild(cell);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      wrap.appendChild(tbl);
    } else if (el.type === 'image') {
      var imBox = document.createElement('div');
      imBox.className = 'clc-el-img';
      if (st.radius > 0) imBox.style.borderRadius = st.radius + 'px';
      if (st.borderWidth > 0 && st.borderStyle !== 'none') {
        imBox.style.border = st.borderWidth + 'px ' + (st.borderStyle || 'solid') + ' ' + (st.borderColor || '#1e293b');
      }
      applyBoxShadow(imBox, st);
      var src = el.isLogo ? (ctx && ctx.logoSrc ? ctx.logoSrc : '') : (el.src || '');
      if (el.isLogo) imBox.dataset.clcLogo = '1';
      var img = document.createElement('img');
      img.alt = el.name || (el.isLogo ? 'University logo' : 'Image');
      if (src) img.src = src;
      else imBox.style.display = el.isLogo && ctx && ctx.hideEmptyLogo ? 'none' : '';
      img.style.objectFit = st.objectFit || 'contain';
      var trParts = [];
      if (st.cropScale && st.cropScale !== 1) trParts.push('scale(' + st.cropScale + ')');
      if (st.cropX || st.cropY) trParts.push('translate(' + (st.cropX || 0) + '%,' + (st.cropY || 0) + '%)');
      if (trParts.length) img.style.transform = trParts.join(' ');
      var flt = [];
      if (st.grayscale) flt.push('grayscale(' + st.grayscale + '%)');
      if (st.brightness != null && st.brightness !== 100) flt.push('brightness(' + st.brightness + '%)');
      if (st.contrast != null && st.contrast !== 100) flt.push('contrast(' + st.contrast + '%)');
      if (st.blur) flt.push('blur(' + st.blur + 'px)');
      if (flt.length) img.style.filter = flt.join(' ');
      imBox.appendChild(img);
      wrap.appendChild(imBox);
    } else if (el.type === 'group') {
      var gi = document.createElement('div');
      gi.className = 'clc-group-inner';
      var kids = (el.children || []).slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
      kids.forEach(function (kid) { gi.appendChild(renderElement(kid, ctx)); });
      wrap.appendChild(gi);
    }

    return wrap;
  }

  function renderFrameMarkup(frame) {
    if (!frame || frame.style === 'none') return '';
    var ins = frame.inset != null ? frame.inset : 24;
    var w = frame.width != null ? frame.width : 2;
    var col = escHtml(frame.color || '#1e293b');
    var rad = frame.radius || 0;
    if (frame.style === 'single') {
      return '<div style="position:absolute;inset:' + ins + 'px;border:' + w + 'px solid ' + col + ';border-radius:' + rad + 'px"></div>';
    }
    if (frame.style === 'double') {
      return '<div style="position:absolute;inset:' + ins + 'px;border:' + w + 'px solid ' + col + ';border-radius:' + rad + 'px"></div>' +
        '<div style="position:absolute;inset:' + (ins + 7) + 'px;border:' + Math.max(1, Math.round(w * 0.6)) + 'px solid ' + col + ';border-radius:' + Math.max(0, rad - 3) + 'px;opacity:0.75"></div>';
    }
    if (frame.style === 'dashed') {
      return '<div style="position:absolute;inset:' + ins + 'px;border:' + w + 'px dashed ' + col + ';border-radius:' + rad + 'px"></div>';
    }
    if (frame.style === 'bold') {
      return '<div style="position:absolute;inset:' + ins + 'px;border:' + Math.max(5, w * 2.5) + 'px solid ' + col + ';border-radius:' + rad + 'px"></div>';
    }
    if (frame.style === 'corners') {
      var L = 44;
      return '<svg viewBox="0 0 794 1123" width="794" height="1123" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M' + ins + ' ' + (ins + L) + 'V' + ins + 'H' + (ins + L) +
        'M' + (794 - ins - L) + ' ' + ins + 'H' + (794 - ins) + 'V' + (ins + L) +
        'M' + (794 - ins) + ' ' + (1123 - ins - L) + 'V' + (1123 - ins) + 'H' + (794 - ins - L) +
        'M' + (ins + L) + ' ' + (1123 - ins) + 'H' + ins + 'V' + (1123 - ins - L) + '" ' +
        'fill="none" stroke="' + col + '" stroke-width="' + Math.max(2, w) + '"/></svg>';
    }
    return '';
  }

  function renderPage(doc, ctx) {
    var page = document.createElement('div');
    page.className = 'page clc-page';
    page.dataset.clcPage = '1';
    page.dataset.tpl = doc.sourceTpl || 'blank';

    var bg = (doc.page && doc.page.bg) || M.defaultPageBg();
    var bgLayer = document.createElement('div');
    bgLayer.className = 'clc-bg-layer';
    if (bg.mode === 'linear') {
      bgLayer.style.background = 'linear-gradient(' + (bg.angle != null ? bg.angle : 135) + 'deg,' + (bg.color || '#ffffff') + ',' + (bg.color2 || '#e2e8f0') + ')';
    } else if (bg.mode === 'radial') {
      bgLayer.style.background = 'radial-gradient(circle at 50% 40%,' + (bg.color || '#ffffff') + ',' + (bg.color2 || '#e2e8f0') + ')';
    } else {
      bgLayer.style.background = bg.color || '#ffffff';
    }
    page.appendChild(bgLayer);

    if (bg.mode === 'image' && bg.image) {
      var imgBg = document.createElement('div');
      imgBg.className = 'clc-bg-img';
      imgBg.style.backgroundImage = 'url("' + bg.image + '")';
      imgBg.style.opacity = String(bg.imageOpacity != null ? bg.imageOpacity : 0.25);
      if (bg.imageFit === 'tile') { imgBg.style.backgroundRepeat = 'repeat'; imgBg.style.backgroundSize = 'auto'; }
      else { imgBg.style.backgroundPosition = 'center'; imgBg.style.backgroundSize = bg.imageFit || 'cover'; }
      if (bg.imageBlur > 0) imgBg.style.filter = 'blur(' + bg.imageBlur + 'px)';
      page.appendChild(imgBg);
    }

    if (bg.pattern && bg.pattern !== 'none' && (bg.mode === 'pattern' || bg.patternOpacity > 0)) {
      var pat = document.createElement('div');
      pat.className = 'clc-bg-pattern';
      var pUri = patternDataUri(bg.pattern, bg.patternColor, bg.patternOpacity, bg.patternSize);
      if (pUri) pat.style.backgroundImage = pUri;
      page.appendChild(pat);
    }

    var wm = doc.page && doc.page.watermark;
    if (wm && wm.enabled && wm.text) {
      var wmLayer = document.createElement('div');
      wmLayer.className = 'clc-wm-layer';
      if (wm.repeat) {
        wmLayer.style.display = 'grid';
        wmLayer.style.gridTemplateColumns = 'repeat(3, 1fr)';
        wmLayer.style.placeItems = 'center';
        for (var wi = 0; wi < 12; wi++) {
          var wt = document.createElement('span');
          wt.textContent = wm.text;
          wt.style.cssText = 'font:700 ' + Math.round((wm.size || 64) * 0.5) + 'px/1 "CL Inter",sans-serif;color:' + (wm.color || '#000') + ';opacity:' + (wm.opacity || 0.06) + ';transform:rotate(' + (wm.angle != null ? wm.angle : -30) + 'deg);white-space:nowrap';
          wmLayer.appendChild(wt);
        }
      } else {
        var ws = document.createElement('span');
        ws.textContent = wm.text;
        ws.style.cssText = 'font:700 ' + (wm.size || 96) + 'px/1 "CL Inter",sans-serif;color:' + (wm.color || '#000') + ';opacity:' + (wm.opacity || 0.06) + ';transform:rotate(' + (wm.angle != null ? wm.angle : -30) + 'deg);white-space:nowrap';
        wmLayer.appendChild(ws);
      }
      page.appendChild(wmLayer);
    }

    var elsWrap = document.createElement('div');
    elsWrap.className = 'clc-elements';
    var sorted = (doc.elements || []).slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    sorted.forEach(function (el) { elsWrap.appendChild(renderElement(el, ctx)); });
    page.appendChild(elsWrap);

    var frameHtml = renderFrameMarkup(doc.page && doc.page.frame);
    if (frameHtml) {
      var fr = document.createElement('div');
      fr.className = 'clc-frame-layer';
      fr.innerHTML = frameHtml;
      page.appendChild(fr);
    }

    if (doc.page && doc.page.showMarginGuide) {
      var mg = document.createElement('div');
      mg.className = 'clx-guides clx-guide-margin';
      mg.setAttribute('aria-hidden', 'true');
      mg.style.cssText = 'position:absolute;inset:38px;border:1.5px dashed rgba(37,99,235,0.55);pointer-events:none;z-index:999;';
      page.appendChild(mg);
    }

    requestAnimationFrame(function () { fitAutoFields(page, doc); });
    return page;
  }

  function fitAutoFields(pageEl, doc) {
    if (!pageEl) return;
    pageEl.querySelectorAll('[data-clc-autofit="1"]').forEach(function (f) {
      var id = f.closest('[data-clc-id]') && f.closest('[data-clc-id]').dataset.clcId;
      var el = doc && id ? M.findElement(doc, id) : null;
      if (el && el.userSized) return;
      var maxS = Number(f.dataset.clcFitmax) || 40;
      var minS = Number(f.dataset.clcFitmin) || 18;
      var hMax = (f.parentElement && f.parentElement.clientHeight) || 120;
      var s = maxS, guard = 30;
      f.style.fontSize = s + 'px';
      while (s > minS && f.scrollHeight > hMax + 2 && guard-- > 0) {
        s -= 2;
        f.style.fontSize = s + 'px';
      }
    });
  }

  function updateBindings(pageEl, doc, ctx) {
    if (!pageEl) return;
    pageEl.querySelectorAll('[data-clc-val]').forEach(function (span) {
      if (span === document.activeElement) return;
      var b = span.dataset.clcVal;
      var next = resolveFieldValue(b, ctx);
      if (span.textContent !== next) span.textContent = next;
    });
    var logoSrc = ctx && ctx.logoSrc ? ctx.logoSrc : '';
    pageEl.querySelectorAll('[data-clc-logo="1"] img').forEach(function (img) {
      if (logoSrc) {
        if (img.getAttribute('src') !== logoSrc) img.src = logoSrc;
        img.parentElement.style.display = '';
      } else {
        img.removeAttribute('src');
        if (ctx && ctx.hideEmptyLogo) img.parentElement.style.display = 'none';
      }
    });
    fitAutoFields(pageEl, doc);
  }

  /* Resolve CSS variables like var(--ca) on SVG strings using computed styles from rootEl */
  function resolveSvgVars(svgNode, rootStyle) {
    var clone = svgNode.cloneNode(true);
    var origEls = [svgNode].concat(Array.prototype.slice.call(svgNode.querySelectorAll('*')));
    var cloneEls = [clone].concat(Array.prototype.slice.call(clone.querySelectorAll('*')));
    var colorProps = ['fill', 'stroke', 'stop-color', 'background-color'];
    for (var i = 0; i < origEls.length; i++) {
      var o = origEls[i], c = cloneEls[i];
      if (!c) continue;
      var cs = getComputedStyle(o);
      var tag = o.tagName.toLowerCase();
      if (tag === 'path' || tag === 'circle' || tag === 'ellipse' || tag === 'rect' || tag === 'line' || tag === 'polygon' || tag === 'polyline') {
        var f = cs.fill, s = cs.stroke;
        if (f && f !== 'none' && !/^rgba\(0,\s*0,\s*0,\s*0\)$/.test(f)) c.setAttribute('fill', f);
        else if (f === 'none') c.setAttribute('fill', 'none');
        if (s && s !== 'none') c.setAttribute('stroke', s);
        if (cs.strokeWidth && cs.strokeWidth !== '0px') c.setAttribute('stroke-width', cs.strokeWidth);
        if (cs.opacity && cs.opacity !== '1') c.setAttribute('opacity', cs.opacity);
      }
      if (c.hasAttribute('style')) {
        var st = c.getAttribute('style').replace(/var\((--[a-zA-Z0-9-]+)(?:,[^)]+)?\)/g, function (_, name) {
          return rootStyle.getPropertyValue(name).trim() || '#000';
        });
        c.setAttribute('style', st);
      }
    }
    if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }

  /* Measure element bounding box relative to sandbox 794x1123 page */
  function relRect(el, pageRect) {
    var r = el.getBoundingClientRect();
    return {
      x: M.round1(r.left - pageRect.left),
      y: M.round1(r.top - pageRect.top),
      w: M.round1(Math.max(2, r.width)),
      h: M.round1(Math.max(2, r.height))
    };
  }

  function readTextStyle(el) {
    var cs = getComputedStyle(el);
    var fs = parseFloat(cs.fontSize) || 15;
    var lsRaw = parseFloat(cs.letterSpacing);
    var lhRaw = parseFloat(cs.lineHeight);
    return {
      fontFamily: cs.fontFamily || '"CL Inter",sans-serif',
      fontSize: M.round1(fs),
      fontWeight: parseInt(cs.fontWeight, 10) || 400,
      fontStyle: cs.fontStyle === 'italic' ? 'italic' : 'normal',
      textDecoration: cs.textDecorationLine && cs.textDecorationLine.indexOf('underline') >= 0 ? 'underline' : 'none',
      letterSpacing: isFinite(lsRaw) ? Math.round((lsRaw / fs) * 1000) / 1000 : 0,
      lineHeight: isFinite(lhRaw) ? Math.round((lhRaw / fs) * 100) / 100 : 1.3,
      textAlign: ['left', 'center', 'right'].indexOf(cs.textAlign) >= 0 ? cs.textAlign : 'left',
      textTransform: ['uppercase', 'lowercase', 'capitalize'].indexOf(cs.textTransform) >= 0 ? cs.textTransform : 'none',
      color: cs.color || '#0f172a',
      paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0
    };
  }

  function makeBoxShape(rect, cs, name, z) {
    var btw = parseFloat(cs.borderTopWidth) || 0;
    var brw = parseFloat(cs.borderRightWidth) || 0;
    var bbw = parseFloat(cs.borderBottomWidth) || 0;
    var blw = parseFloat(cs.borderLeftWidth) || 0;
    var hasAll4 = btw > 0 && brw > 0 && bbw > 0 && blw > 0 &&
      cs.borderTopStyle !== 'none' && cs.borderRightStyle !== 'none' &&
      cs.borderBottomStyle !== 'none' && cs.borderLeftStyle !== 'none';
    var bw = hasAll4 ? btw : 0;
    var rad = parseFloat(cs.borderTopLeftRadius) || 0;
    var bg = cs.backgroundColor;
    var hasBg = bg && bg !== 'transparent' && !/^rgba\(0,\s*0,\s*0,\s*0\)$/.test(bg);
    var hasGrad = cs.backgroundImage && cs.backgroundImage !== 'none';
    if (!hasBg && bw <= 0 && !hasGrad) return null;
    return {
      id: M.uid('shp'),
      name: name || 'Box',
      type: 'shape',
      shape: rad > 0 ? 'round' : 'rect',
      x: rect.x, y: rect.y, w: rect.w, h: rect.h,
      rotation: 0, opacity: parseFloat(cs.opacity) || 1, z: z,
      locked: false, hidden: false,
      style: {
        bgMode: hasBg ? 'solid' : 'none',
        bg: hasBg ? bg : 'transparent',
        borderWidth: M.round1(bw),
        borderColor: cs.borderTopColor || cs.borderLeftColor || '#cbd5e1',
        borderStyle: cs.borderTopStyle && cs.borderTopStyle !== 'none' ? cs.borderTopStyle : 'solid',
        radius: M.round1(rad),
        shadow: false
      }
    };
  }

  /* Convert ANY of the 15 classic templates into editable CLCanvas elements */
  function convertTemplateToDoc(api, opts) {
    opts = opts || {};
    var meta = api.getMeta();
    var tpl = opts.tpl || meta.tpl || 'classic';
    var mode = opts.mode || api.getMode() || 'assignment';
    var D = api.getD ? api.getD() : {};
    var LB = api.getLB ? api.getLB() : {};
    var logoSrc = api.getLogoSrc ? api.getLogoSrc() : '';

    var sandbox = document.createElement('div');
    sandbox.style.cssText = 'position:fixed;left:-99999px;top:0;width:794px;height:1123px;overflow:hidden;pointer-events:none;z-index:-1;';
    document.body.appendChild(sandbox);

    var p = api.buildPage(tpl, mode, false, meta.pal, meta.font, meta.acc);
    p.style.transform = 'none';
    sandbox.appendChild(p);
    if (api.fillPage) api.fillPage(p, D);
    if (api.applyDesign) api.applyDesign(p);
    // Populate empty [data-f] spans with placeholder text strictly inside the
    // offscreen measurement sandbox so empty fields never collapse to 0x0 and
    // get dropped during conversion (user data D is never mutated).
    p.querySelectorAll('[data-f]').forEach(function (fe) {
      if (!fe.textContent.trim()) {
        var b = fe.dataset.f;
        var ph = fe.getAttribute('data-ph') || (M.FIELD_META[b] && M.FIELD_META[b].ph) || b;
        if (ph) {
          fe.textContent = ph;
          fe.dataset.clcPhProbe = '1';
        }
      }
    });
    // Also probe empty [data-d] date elements (e.g. performDate in Lab Report mode)
    // so they never collapse to 0x0 and get dropped during conversion.
    p.querySelectorAll('[data-d]').forEach(function (dw) {
      var target = dw.querySelector('.dtxt') || dw;
      if (!target.textContent.trim()) {
        var b = dw.dataset.d;
        var ph = dw.getAttribute('data-ph') || (M.FIELD_META[b] && M.FIELD_META[b].ph) || 'Pick a date';
        target.textContent = ph;
        target.dataset.clcPhProbe = '1';
      }
    });
    if (api.fitPage) api.fitPage(p);

    var pageRect = p.getBoundingClientRect();
    var rootCS = getComputedStyle(p);
    var doc = M.createBlankDoc(mode);
    doc.sourceTpl = tpl;
    doc.dirty = false;
    doc.page.bg.mode = 'solid';
    doc.page.bg.color = rootCS.backgroundColor || '#ffffff';
    if (doc.page.bg.color === 'rgba(0, 0, 0, 0)' || doc.page.bg.color === 'transparent') {
      doc.page.bg.color = rootCS.getPropertyValue('--cb').trim() || '#ffffff';
    }

    var els = [];
    var z = 1;
    var usedNodes = new Set();
    var consumedNodes = new Set();

    function markConsumed(node) {
      if (!node) return;
      consumedNodes.add(node);
      if (node.querySelectorAll) {
        node.querySelectorAll('*').forEach(function (c) { consumedNodes.add(c); });
      }
    }
    function hasConsumed(node) {
      var cur = node;
      while (cur && cur !== p) {
        if (consumedNodes.has(cur)) return true;
        cur = cur.parentElement;
      }
      return false;
    }

    function push(el) {
      if (!el) return;
      if (el.type === 'field' || el.type === 'text') {
        if (el.y + el.h > M.PAGE_H - 8) {
          el.y = Math.max(8, M.round1(M.PAGE_H - el.h - 14));
        }
      }
      el.z = z++;
      els.push(el);
    }

    function makeLine(x, y, w, h, thickness, color, style, name, rotation) {
      var bw = Math.max(1, M.round1(thickness || 1.5));
      return {
        id: M.uid('shp'),
        name: name || 'Line',
        type: 'shape',
        shape: 'line',
        isDecor: true,
        x: M.round1(x),
        y: M.round1(y),
        w: M.round1(Math.max(4, w)),
        h: M.round1(Math.max(2, h)),
        rotation: rotation || 0,
        opacity: 1,
        locked: false,
        hidden: false,
        style: {
          bgMode: 'none',
          borderWidth: bw,
          borderStyle: (style && style !== 'none') ? style : 'solid',
          strokeColor: color || '#1e293b',
          borderColor: color || '#1e293b'
        }
      };
    }

    function emitSideBorders(elNode, prefix, optsB) {
      optsB = optsB || {};
      var rRaw = elNode.getBoundingClientRect();
      if (rRaw.width < 2 || rRaw.height < 2) return;
      var cs = getComputedStyle(elNode);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      var r = relRect(elNode, pageRect);
      var btw = parseFloat(cs.borderTopWidth) || 0;
      var brw = parseFloat(cs.borderRightWidth) || 0;
      var bbw = parseFloat(cs.borderBottomWidth) || 0;
      var blw = parseFloat(cs.borderLeftWidth) || 0;
      var hasAll4 = btw > 0 && brw > 0 && bbw > 0 && blw > 0 &&
        cs.borderTopStyle !== 'none' && cs.borderRightStyle !== 'none' &&
        cs.borderBottomStyle !== 'none' && cs.borderLeftStyle !== 'none';
      if (hasAll4 && !optsB.forceSides) return;
      if (btw > 0 && cs.borderTopStyle !== 'none' && !optsB.skipTop) {
        push(makeLine(r.x, r.y - 1, r.w, Math.max(4, btw + 2), btw, cs.borderTopColor, cs.borderTopStyle, (prefix || '') + ' top line', 0));
      }
      if (bbw > 0 && cs.borderBottomStyle !== 'none' && !optsB.skipBottom) {
        push(makeLine(r.x, r.y + r.h - bbw - 1, r.w, Math.max(4, bbw + 2), bbw, cs.borderBottomColor, cs.borderBottomStyle, (prefix || '') + ' underline', 0));
      }
      if (blw > 0 && cs.borderLeftStyle !== 'none' && !optsB.skipLeft) {
        push(makeLine(r.x + blw / 2 - r.h / 2, r.y + r.h / 2 - 2, r.h, Math.max(4, blw + 2), blw, cs.borderLeftColor, cs.borderLeftStyle, (prefix || '') + ' left bar', 90));
      }
      if (brw > 0 && cs.borderRightStyle !== 'none' && !optsB.skipRight) {
        push(makeLine(r.x + r.w - brw / 2 - r.h / 2, r.y + r.h / 2 - 2, r.h, Math.max(4, brw + 2), brw, cs.borderRightColor, cs.borderRightStyle, (prefix || '') + ' right bar', 90));
      }
    }

    // 1. Background / full-bleed SVGs & template chrome shapes
    p.querySelectorAll('svg.art, svg.wv, .ft > svg, svg.trace, svg.sq, svg.flowmini, svg.swash').forEach(function (svg) {
      if (svg.closest('.clx-guides') || usedNodes.has(svg)) return;
      var rawSvgR = svg.getBoundingClientRect();
      if (rawSvgR.width < 4 || rawSvgR.height < 2) return;
      var r = relRect(svg, pageRect);
      push({
        id: M.uid('img'),
        name: svg.classList.contains('art') ? 'Template art' : 'Decoration',
        type: 'image',
        isDecor: true,
        src: resolveSvgVars(svg, rootCS),
        x: r.x, y: r.y, w: r.w, h: r.h,
        rotation: 0, opacity: parseFloat(getComputedStyle(svg).opacity) || 1,
        locked: false, hidden: false,
        style: { objectFit: 'contain' }
      });
      usedNodes.add(svg);
    });

    // Decorative structural panels & hairline accents
    p.querySelectorAll('.fr1, .fr2, .side, .t-blo > .card, .win > .bar, .gut, .frm, .bk, .mr, .ul, .tape, .fw, .st, .fl, .vd, .kicker > i, .onr > .ln, .dr > .ln, .tagrow > .ln, .rule > .ln, .rule > .dm').forEach(function (dec) {
      if (dec.closest('.clx-guides') || usedNodes.has(dec)) return;
      var rawDecR = dec.getBoundingClientRect();
      var cs = getComputedStyle(dec);
      if (rawDecR.width < 1 || rawDecR.height < 1 || cs.display === 'none' || cs.visibility === 'hidden') return;
      var r = relRect(dec, pageRect);
      if (dec.classList.contains('fw') || dec.classList.contains('st') || dec.classList.contains('fl')) {
        var innerSvg = dec.querySelector('svg');
        if (innerSvg) {
          push({
            id: M.uid('img'),
            name: dec.classList.contains('fw') ? 'Floral accent' : (dec.classList.contains('st') ? 'Sparkle' : 'Divider'),
            type: 'image',
            isDecor: true,
            src: resolveSvgVars(innerSvg, rootCS),
            x: r.x, y: r.y, w: r.w, h: r.h,
            rotation: 0, opacity: parseFloat(cs.opacity) || 1,
            locked: false, hidden: false,
            style: { objectFit: 'contain' }
          });
          usedNodes.add(dec);
          return;
        }
      }
      if (dec.classList.contains('mr')) {
        emitSideBorders(dec, 'Double rule', { forceSides: true, skipLeft: true, skipRight: true });
        usedNodes.add(dec);
        return;
      }
      if (dec.classList.contains('dm')) {
        push({
          id: M.uid('shp'), name: 'Diamond accent', type: 'shape', shape: 'diamond', isDecor: true,
          x: r.x, y: r.y, w: Math.max(8, r.w), h: Math.max(8, r.h),
          rotation: 0, opacity: parseFloat(cs.opacity) || 1, locked: false, hidden: false,
          style: { bgMode: 'solid', bg: cs.backgroundColor || rootCS.getPropertyValue('--ca').trim() || '#1e293b', borderWidth: 0 }
        });
        usedNodes.add(dec);
        return;
      }
      var bg = cs.backgroundColor;
      var hasBg = bg && bg !== 'transparent' && !/^rgba\(0,\s*0,\s*0,\s*0\)$/.test(bg);
      if (hasBg && r.h <= 6 && r.w > r.h) {
        var ln = makeLine(r.x, r.y - 1, r.w, Math.max(4, r.h + 2), Math.max(1, r.h), bg, 'solid', dec.classList.contains('ul') ? 'Title underline' : 'Heading line', 0);
        ln.opacity = parseFloat(cs.opacity) || 1;
        push(ln);
        usedNodes.add(dec);
        return;
      }
      var box = makeBoxShape(r, cs, dec.className.split(' ')[0] === 'side' ? 'Sidebar' : (dec.className.indexOf('fr') === 0 ? 'Frame border' : 'Shape'), z);
      if (box) {
        box.isDecor = true;
        if (dec.classList.contains('tape')) box.rotation = -8;
        push(box);
        usedNodes.add(dec);
      }
    });

    // Terminal window chrome background
    var winEl = p.querySelector('.win');
    if (winEl) {
      var wr = relRect(winEl, pageRect);
      var wcs = getComputedStyle(winEl);
      var wBox = makeBoxShape(wr, wcs, 'Terminal window', 1);
      if (wBox) { wBox.z = 1; wBox.isDecor = true; els.unshift(wBox); }
    }

    // 2. Container card backgrounds
    p.querySelectorAll('.info, .cb, .json, .tc, .spec, .mid > .kicker, .badge, .rb, .tag, .dt').forEach(function (boxEl) {
      if (usedNodes.has(boxEl)) return;
      var rawBoxR = boxEl.getBoundingClientRect();
      var cs = getComputedStyle(boxEl);
      if (rawBoxR.width < 10 || rawBoxR.height < 10 || cs.display === 'none' || cs.visibility === 'hidden') return;
      var r = relRect(boxEl, pageRect);
      var sh = makeBoxShape(r, cs, boxEl.classList.contains('badge') || boxEl.classList.contains('rb') || boxEl.classList.contains('tag') ? 'Badge background' : (boxEl.classList.contains('dt') ? 'Date pill' : 'Card background'), z);
      if (sh) { sh.isDecor = true; push(sh); }
      emitSideBorders(boxEl, boxEl.classList.contains('dt') ? 'Date' : 'Section');
    });

    // Heading & dept underlines
    p.querySelectorAll('h1.ttl, .dept').forEach(function (he) {
      emitSideBorders(he, he.classList.contains('ttl') ? 'Title' : 'Department', { forceSides: true, skipTop: true, skipLeft: true, skipRight: true });
    });

    // 3. University logo
    var logoImg = p.querySelector('.lg img.logo');
    if (logoImg && logoImg.parentElement) {
      var lBox = logoImg.parentElement;
      var lcs = getComputedStyle(lBox);
      if (lcs.display !== 'none' && !lBox.hidden) {
        var lr = relRect(logoImg, pageRect);
        if (lr.w > 8 && lr.h > 8) {
          push({
            id: M.uid('img'),
            name: 'University logo',
            type: 'image',
            isLogo: true,
            src: logoSrc || '',
            x: lr.x, y: lr.y, w: lr.w, h: lr.h,
            rotation: 0, opacity: parseFloat(lcs.opacity) || 1,
            locked: false, hidden: false,
            style: { objectFit: 'contain' }
          });
        }
      }
      usedNodes.add(lBox);
    }

    // 4. Extract grouped People cards (.pb, .pbw, .bt .ppl > .card)
    var peopleBlocks = Array.prototype.slice.call(p.querySelectorAll('.ppl > .pb, .ppl > .pbw, .ppl > .card, .cols > .pb, .two > .pb, .tb > .pb'));
    var inPeople = new Set();
    peopleBlocks.forEach(function (pb, pIdx) {
      var pr = relRect(pb, pageRect);
      if (pr.w < 20 || pr.h < 20) return;
      var pcs = getComputedStyle(pb);
      var kids = [];
      var kz = 1;
      var bgShape = makeBoxShape({ x: 0, y: 0, w: pr.w, h: pr.h }, pcs, 'Card fill', kz);
      if (bgShape) { bgShape.z = kz++; kids.push(bgShape); }

      var h4 = pb.querySelector('h4');
      if (h4) {
        var hr = relRect(h4, pageRect);
        var hst = readTextStyle(h4);
        var hcs = getComputedStyle(h4);
        var bbw = parseFloat(hcs.borderBottomWidth) || 0;
        if (bbw > 0) {
          hst.borderWidth = 0;
          kids.push({
            id: M.uid('shp'), name: 'Heading line', type: 'shape', shape: 'line',
            x: M.round1(hr.x - pr.x), y: M.round1(hr.y - pr.y + hr.h - 2),
            w: hr.w, h: Math.max(2, bbw + 2), rotation: 0, opacity: 1, z: kz++,
            locked: false, hidden: false,
            style: { bgMode: 'none', borderWidth: bbw, strokeColor: hcs.borderBottomColor || hst.color, borderColor: hcs.borderBottomColor || hst.color }
          });
        }
        kids.push({
          id: M.uid('txt'), name: 'Section heading', type: 'text',
          text: h4.textContent.trim(),
          x: M.round1(hr.x - pr.x), y: M.round1(hr.y - pr.y), w: hr.w, h: Math.max(18, hr.h),
          rotation: 0, opacity: 1, z: kz++, locked: false, hidden: false,
          style: hst
        });
        inPeople.add(h4);
      }

      pb.querySelectorAll('[data-f]').forEach(function (fe) {
        inPeople.add(fe);
        var bind = fe.dataset.f;
        var fr = relRect(fe, pageRect);
        if (fr.w < 4 || fr.h < 4) return;
        var fst = readTextStyle(fe);
        var kvRow = fe.closest('.kv, .kr');
        var lblEl = kvRow ? kvRow.querySelector('.k') : null;
        var useLbl = !!(lblEl && lblEl.textContent.trim());
        var lx = useLbl ? relRect(lblEl, pageRect).x : fr.x;
        var lw = useLbl ? M.round1(fr.x + fr.w - lx) : Math.max(40, fr.w);
        if (lblEl) inPeople.add(lblEl);
        var lcs = useLbl ? getComputedStyle(lblEl) : null;
        var extraW = useLbl ? 24 : 18;
        var boxW = Math.max(40, Math.min(pr.w - (lx - pr.x) + 10, lw + extraW));
        kids.push({
          id: M.uid('fld'),
          name: (M.FIELD_META[bind] && M.FIELD_META[bind].label) || bind,
          type: 'field',
          binding: bind,
          showLabel: useLbl,
          labelText: useLbl ? (lblEl.textContent.trim() + (lblEl.nextElementSibling && lblEl.nextElementSibling.textContent.trim() === ':' ? ':' : '')) : '',
          labelStyle: useLbl ? { color: lcs.color, fontSize: M.round1(parseFloat(lcs.fontSize) || fst.fontSize), fontWeight: parseInt(lcs.fontWeight, 10) || 600, inline: true } : {},
          x: M.round1(lx - pr.x),
          y: M.round1(fr.y - pr.y),
          w: M.round1(boxW),
          h: Math.max(22, Math.ceil((fst.fontSize || 13) * 1.45), fr.h + 4),
          rotation: 0, opacity: 1, z: kz++,
          locked: false, hidden: false,
          style: fst
        });
      });

      if (kids.length) {
        push({
          id: M.uid('grp'),
          name: pIdx === 0 ? 'Teacher block' : 'Student block',
          type: 'group',
          x: pr.x, y: pr.y, w: pr.w, h: pr.h,
          rotation: 0, opacity: 1, locked: false, hidden: false,
          style: {},
          children: kids
        });
      }
      pb.querySelectorAll('*').forEach(function (n) { inPeople.add(n); });
      inPeople.add(pb);
    });

    // 5. All remaining bound fields ([data-f]) and dates ([data-d])
    p.querySelectorAll('[data-f]').forEach(function (fe) {
      if (inPeople.has(fe) || hasConsumed(fe)) return;
      var bind = fe.dataset.f;
      var r = relRect(fe, pageRect);
      if (r.w < 4 || r.h < 4) return;
      var st = readTextStyle(fe);
      var isTitle = bind === 'workTitle';
      var row = fe.closest('.row, .kr, .jl, .cl, .cell');
      var lblEl = row ? row.querySelector('.k, .key, .cap') : null;
      var useLbl = !!(lblEl && !isTitle && lblEl.textContent.trim() && !lblEl.contains(fe));
      if (useLbl) markConsumed(lblEl);

      var lblRect = useLbl ? relRect(lblEl, pageRect) : null;
      var stacked = !!(lblRect && lblRect.y + lblRect.h <= r.y + 4);
      var fx = useLbl ? Math.min(lblRect.x, r.x) : r.x;
      var fw = useLbl ? Math.max(r.x + r.w, lblRect.x + lblRect.w) - fx + 28 : r.w + 18;
      if (st.textAlign === 'center' && !useLbl && !isTitle) { fx = Math.max(0, fx - 9); }
      var fy = useLbl && stacked ? lblRect.y : r.y;
      var fh = useLbl && stacked ? (r.y + r.h - lblRect.y + 4) : (r.h + 4);
      if (isTitle) {
        // Give title a generous centred box matching its parent container
        var par = fe.closest('.ttl') || fe.parentElement;
        if (par) {
          var pr = relRect(par, pageRect);
          fx = pr.x; fw = Math.max(fw, pr.w);
          fy = pr.y; fh = Math.max(fh, pr.h);
        }
      }
      var lcs = useLbl ? getComputedStyle(lblEl) : null;
      var lText = '';
      if (useLbl) {
        lText = lblEl.textContent.trim();
        var afterContent = getComputedStyle(lblEl, '::after').content || '';
        if (lText.slice(-1) !== ':' && /"([^"]*):/.test(afterContent)) lText += ':';
      }
      push({
        id: M.uid('fld'),
        name: (M.FIELD_META[bind] && M.FIELD_META[bind].label) || bind,
        type: 'field',
        binding: bind,
        showLabel: useLbl,
        labelText: lText,
        labelStyle: useLbl ? { color: lcs.color, fontSize: M.round1(parseFloat(lcs.fontSize) || st.fontSize), fontWeight: parseInt(lcs.fontWeight, 10) || 600, inline: !stacked } : {},
        autoFit: isTitle,
        fitMax: isTitle ? st.fontSize : undefined,
        fitMin: isTitle ? 20 : undefined,
        x: fx, y: fy, w: Math.max(36, fw), h: Math.max(18, fh),
        rotation: 0, opacity: 1, locked: false, hidden: false,
        style: st
      });
      markConsumed(fe);
    });

    p.querySelectorAll('[data-d]').forEach(function (dw) {
      if (inPeople.has(dw) || hasConsumed(dw)) return;
      var bind = dw.dataset.d;
      var txt = dw.querySelector('.dtxt') || dw;
      var r = relRect(txt, pageRect);
      if (r.w < 4 || r.h < 4) return;
      var st = readTextStyle(txt);
      var parentDt = dw.closest('.dt, .ft, .row, .kr');
      var lblEl = parentDt ? parentDt.querySelector('[data-l], .k, .cap') : null;
      var useLbl = !!(lblEl && !lblEl.contains(dw) && lblEl.textContent.trim());
      var lblRect = useLbl ? relRect(lblEl, pageRect) : null;
      var stacked = !!(lblRect && lblRect.y + lblRect.h <= r.y + 4);
      var datePad = 36;
      var fx = useLbl ? Math.min(r.x, lblRect.x) : r.x;
      var fw = useLbl ? M.round1(Math.max(r.x + r.w, lblRect.x + lblRect.w) - fx + datePad) : Math.max(140, r.w + datePad);
      if (st.textAlign === 'center') { fx = Math.max(0, M.round1(fx - datePad / 2)); }
      var fy = useLbl && stacked ? lblRect.y : r.y;
      var fh = useLbl && stacked ? (r.y + r.h - lblRect.y + 4) : (r.h + 4);
      if (useLbl) markConsumed(lblEl);
      var lcs = useLbl ? getComputedStyle(lblEl) : null;
      push({
        id: M.uid('fld'),
        name: (M.FIELD_META[bind] && M.FIELD_META[bind].label) || bind,
        type: 'field',
        binding: bind,
        showLabel: useLbl,
        labelText: useLbl ? (lblEl.textContent.trim() + (lblEl.textContent.trim().slice(-1) === ':' ? '' : ':')) : '',
        labelStyle: useLbl ? { color: lcs.color, fontSize: M.round1(parseFloat(lcs.fontSize) || st.fontSize), fontWeight: parseInt(lcs.fontWeight, 10) || 600, inline: !stacked } : {},
        x: fx, y: fy, w: Math.max(60, fw), h: Math.max(20, fh),
        rotation: 0, opacity: 1, locked: false, hidden: false,
        style: st
      });
      markConsumed(dw);
    });

    // 6. Remaining standalone labels (.on, .typ, .tp, [data-l] like "ASSIGNMENT NO." / "Assignment on")
    p.querySelectorAll('[data-l]').forEach(function (le) {
      if (inPeople.has(le) || hasConsumed(le)) return;
      var txt = le.textContent.trim();
      if (!txt) return;
      var r = relRect(le, pageRect);
      if (r.w < 4 || r.h < 4) return;
      var st = readTextStyle(le);
      // Avoid expanding padding into adjacent same-row fields/text (e.g. "Assignment No." beside "01")
      var lPad = 32;
      var lx = st.textAlign === 'center' ? Math.max(0, M.round1(r.x - lPad / 2)) : r.x;
      var lw = Math.max(48, M.round1(r.w + lPad));
      var lh = Math.max(18, M.round1(r.h + 4));
      var rBottom = r.y + lh;
      els.forEach(function (other) {
        if (other.type === 'shape' || other.type === 'line') return;
        var oy = other.y || 0, oh = other.h || 0;
        var ox = other.x || 0, ow = other.w || 0;
        if (oy >= rBottom - 2 || oy + oh <= r.y + 2) return;
        // Stacked oversized workNo badge (mod, blo, ros, obs): keep label above its display number box
        if (other.type === 'field' && other.binding === 'workNo' && oh > 48 && Math.abs(oy - r.y) <= 24) {
          var newY = M.round1(r.y + lh + 2);
          if (newY < oy + oh - 24) {
            other.h = M.round1(oy + oh - newY);
            other.y = newY;
          }
          return;
        }
        if (ox > lx + 24 && ox < lx + lw) {
          var maxW = M.round1(ox - lx - 2);
          if (maxW < lw) lw = Math.max(24, maxW);
        } else if (ox + ow <= r.x + 4 && lx < ox + ow + 2) {
          var shift = M.round1(ox + ow + 2 - lx);
          lx += shift;
          lw = Math.max(24, lw - shift);
        }
      });
      push({
        id: M.uid('txt'),
        name: txt.slice(0, 28),
        type: 'text',
        text: txt,
        x: lx, y: r.y, w: Math.max(36, lw), h: lh,
        rotation: 0, opacity: 1, locked: false, hidden: false,
        style: st
      });
      markConsumed(le);
    });

    // Clamp oversized workTitle bounding box bottom edge above lower elements (e.g. alg)
    els.forEach(function (el) {
      if (el.type !== 'field' || el.binding !== 'workTitle') return;
      var bot = el.y + el.h;
      els.forEach(function (other) {
        if (other === el || other.type === 'shape' || other.type === 'line') return;
        if (other.x >= el.x + el.w || other.x + other.w <= el.x) return;
        if (other.y > el.y + 18 && other.y < bot) {
          bot = Math.max(el.y + 24, M.round1(other.y - 2));
        }
      });
      el.h = M.round1(bot - el.y);
    });

    // Populate & bind CV.tokens from template computed palette and fonts
    function normColorKey(c) {
      if (!c) return '';
      var m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(c);
      if (m) {
        return '#' + [m[1], m[2], m[3]].map(function (v) { return ('0' + Number(v).toString(16)).slice(-2); }).join('');
      }
      return String(c).trim().toLowerCase();
    }
    var accentHex = normColorKey(rootCS.getPropertyValue('--ca')) || '#1f7a43';
    var inkHex = normColorKey(rootCS.getPropertyValue('--ci')) || '#0f172a';
    var mutedHex = normColorKey(rootCS.getPropertyValue('--cm')) || '#475569';
    var bgHex = normColorKey(rootCS.getPropertyValue('--cb')) || '#ffffff';
    var lineHex = normColorKey(rootCS.getPropertyValue('--cl')) || '#cbd5e1';
    var titleElSample = els.find(function (e) { return e.binding === 'workTitle'; });
    var bodyElSample = els.find(function (e) { return e.binding === 'courseName' || e.binding === 'studentName'; });
    doc.tokens = {
      colors: {
        bg: /^#[0-9a-f]{6}$/i.test(bgHex) ? bgHex : '#ffffff',
        ink: /^#[0-9a-f]{6}$/i.test(inkHex) ? inkHex : '#0f172a',
        muted: /^#[0-9a-f]{6}$/i.test(mutedHex) ? mutedHex : '#475569',
        accent: /^#[0-9a-f]{6}$/i.test(accentHex) ? accentHex : '#1f7a43',
        line: /^#[0-9a-f]{6}$/i.test(lineHex) ? lineHex : '#cbd5e1'
      },
      fonts: {
        heading: (titleElSample && titleElSample.style && titleElSample.style.fontFamily) || '"CL Source Serif 4",Georgia,serif',
        body: (bodyElSample && bodyElSample.style && bodyElSample.style.fontFamily) || '"CL Inter","Segoe UI",system-ui,sans-serif',
        mono: '"CL JetBrains Mono","Cascadia Code",monospace'
      }
    };
    function bindTokens(list) {
      list.forEach(function (el) {
        if (!el || !el.style) return;
        var ck = normColorKey(el.style.color || el.style.strokeColor || el.style.borderColor);
        if (ck && ck === doc.tokens.colors.accent) el.tokenColor = 'accent';
        else if (ck && ck === doc.tokens.colors.ink) el.tokenColor = 'ink';
        else if (ck && ck === doc.tokens.colors.muted) el.tokenColor = 'muted';
        else if (ck && ck === doc.tokens.colors.line) el.tokenColor = 'line';
        var bk = normColorKey(el.style.bg);
        if (bk && bk === doc.tokens.colors.accent) el.tokenBg = 'accent';
        if (el.binding === 'workTitle') el.tokenFont = 'heading';
        else if (el.type === 'field' || el.type === 'text') el.tokenFont = 'body';
        if (el.type === 'group' && Array.isArray(el.children)) bindTokens(el.children);
      });
    }
    bindTokens(els);

    document.body.removeChild(sandbox);
    M.normalizeZ(els);
    doc.elements = els;
    return M.sanitizeDoc(doc);
  }

  root.CLCanvas = root.CLCanvas || {};
  root.CLCanvas.templates = {
    shapeSvgMarkup: shapeSvgMarkup,
    patternDataUri: patternDataUri,
    renderElement: renderElement,
    renderPage: renderPage,
    updateBindings: updateBindings,
    fitAutoFields: fitAutoFields,
    convertTemplateToDoc: convertTemplateToDoc
  };
})(typeof window !== 'undefined' ? window : globalThis);
