/* CoverLab Open Canvas Editor — Studio Panels (Start/My Templates, Add, Properties, Layers)
 * Vanilla JS, zero dependencies, attaches to window.CLCanvas.panels.
 */
(function (root) {
  'use strict';

  var M = root.CLCanvas && root.CLCanvas.model;
  if (!M) return;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function svgIcon(paths) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = paths;
    return s;
  }

  function toHexColor(c, fb) {
    if (!c) return fb || '#000000';
    if (/^#[0-9a-f]{6}$/i.test(c)) return c;
    var m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);
    if (m) {
      var h = function (n) { return Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0'); };
      return '#' + h(m[1]) + h(m[2]) + h(m[3]);
    }
    var m3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c);
    if (m3) return '#' + m3[1] + m3[1] + m3[2] + m3[2] + m3[3] + m3[3];
    return fb || '#000000';
  }

  function makeField(labelTxt, inputEl, opts) {
    opts = opts || {};
    var wrap = el('div', 'clc-field' + (opts.disabled ? ' is-disabled' : ''));
    var lbl = el('label');
    lbl.appendChild(el('span', null, labelTxt));
    if (opts.onReset && !opts.disabled) {
      var rb = el('button', 'clc-rst', 'Reset');
      rb.type = 'button';
      rb.setAttribute('aria-label', 'Reset ' + labelTxt);
      rb.onclick = opts.onReset;
      lbl.appendChild(rb);
    }
    wrap.appendChild(lbl);
    if (opts.disabled) inputEl.disabled = true;
    wrap.appendChild(inputEl);
    if (opts.reason) wrap.appendChild(el('span', 'clc-reason', opts.reason));
    return wrap;
  }

  function numInput(val, min, max, step, aria, onChange) {
    var inp = document.createElement('input');
    inp.type = 'number';
    inp.value = val != null && isFinite(val) ? String(M.round1(val)) : '0';
    if (min != null) inp.min = String(min);
    if (max != null) inp.max = String(max);
    inp.step = String(step != null ? step : 1);
    inp.setAttribute('aria-label', aria);
    inp.onchange = function () { onChange(Number(inp.value)); };
    return inp;
  }

  function colorInput(val, aria, onChange) {
    var inp = document.createElement('input');
    inp.type = 'color';
    inp.value = toHexColor(val, '#0f172a');
    inp.setAttribute('aria-label', aria);
    inp.oninput = function () { onChange(inp.value); };
    return inp;
  }

  function rangeInput(val, min, max, step, aria, onChange) {
    var inp = document.createElement('input');
    inp.type = 'range';
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(val);
    inp.setAttribute('aria-label', aria);
    inp.oninput = function () { onChange(Number(inp.value)); };
    return inp;
  }

  function selectInput(val, options, aria, onChange) {
    var sel = document.createElement('select');
    sel.setAttribute('aria-label', aria);
    options.forEach(function (opt) {
      var o = document.createElement('option');
      o.value = String(opt[0]);
      o.textContent = opt[1];
      if (String(opt[0]) === String(val)) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = function () { onChange(sel.value); };
    return sel;
  }

  function compressImageFile(file, maxW, maxBytes, cb) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      return cb(new Error('Please select an image file (PNG, JPG, WebP, SVG).'));
    }
    if (file.size > 4 * 1024 * 1024) {
      return cb(new Error('Image is larger than 4 MB. Choose a smaller file.'));
    }
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = String(reader.result || '');
      if (file.type === 'image/svg+xml' || dataUrl.length < maxBytes) {
        return cb(null, dataUrl, 220, 160);
      }
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, (maxW || 1200) / Math.max(1, img.width));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        var x = c.getContext('2d');
        x.drawImage(img, 0, 0, c.width, c.height);
        cb(null, c.toDataURL('image/webp', 0.85), Math.min(320, img.width), Math.min(240, img.height));
      };
      img.onerror = function () { cb(null, dataUrl, 220, 160); };
      img.src = dataUrl;
    };
    reader.onerror = function () { cb(new Error('Could not read that file.')); };
    reader.readAsDataURL(file);
  }

  /* =========================================================================
   * 1. START OPTIONS & MY TEMPLATES (shown at top of Studio > Templates)
   * ========================================================================= */
  function buildStartSection(container, ctx) {
    var doc = ctx.getDoc();
    var isCanvas = !!(doc && doc.enabled);

    if (isCanvas) {
      var banner = el('div', 'clc-mode-banner');
      banner.appendChild(el('span', null, 'Canvas editing active (' + (doc.sourceTpl === 'blank' ? 'Blank A4' : (ctx.getTemplateName() || doc.sourceTpl)) + ')'));
      var exitBtn = el('button', 'btn btn--sm', 'Template mode');
      exitBtn.type = 'button';
      exitBtn.onclick = function () { ctx.exitCanvasMode(); };
      banner.appendChild(exitBtn);
      container.appendChild(banner);
    }

    var startBar = el('div', 'clc-start-bar');
    var editTplBtn = el('button', 'clc-start-card');
    editTplBtn.type = 'button';
    editTplBtn.setAttribute('aria-label', 'Edit current template on canvas');
    editTplBtn.appendChild(el('b', null, '✎ Edit on canvas'));
    editTplBtn.appendChild(el('small', null, 'Convert ' + (ctx.getTemplateName() || 'template') + ' into movable elements'));
    editTplBtn.onclick = function () { ctx.convertCurrentTemplate(); };

    var blankBtn = el('button', 'clc-start-card');
    blankBtn.type = 'button';
    blankBtn.setAttribute('aria-label', 'Start from a blank A4 page');
    blankBtn.appendChild(el('b', null, '＋ Blank page'));
    blankBtn.appendChild(el('small', null, 'Empty 794×1123 A4 page to build freely'));
    blankBtn.onclick = function () { ctx.startBlankPage(); };

    startBar.append(editTplBtn, blankBtn);
    container.appendChild(startBar);

    /* 5 Starter canvas layouts (Design from scratch) */
    if (Array.isArray(M.STARTER_LAYOUTS) && M.STARTER_LAYOUTS.length && ctx.startStarterLayout) {
      var stSec = el('div', 'clc-prop-sec');
      stSec.appendChild(el('h3', null, 'Starter canvas layouts'));
      var stGrid = el('div', 'clc-starter-grid');
      M.STARTER_LAYOUTS.forEach(function (st) {
        var b = el('button', 'clc-starter-btn');
        b.type = 'button';
        b.setAttribute('aria-label', 'Start with ' + st.name);
        b.appendChild(el('b', null, st.name));
        b.appendChild(el('small', null, st.desc));
        b.onclick = function () { ctx.startStarterLayout(st.id); };
        stGrid.appendChild(b);
      });
      stSec.appendChild(stGrid);
      container.appendChild(stSec);
    }

    /* My templates */
    var mySec = el('div', 'clc-prop-sec');
    var mh = el('h3', null, 'My templates');
    var list = M.loadMyTemplates();
    mh.appendChild(el('span', null, String(list.length)));
    mySec.appendChild(mh);

    var actRow = el('div', 'clc-btn-strip');
    var saveBtn = el('button', 'btn btn--sm btn--primary', 'Save current');
    saveBtn.type = 'button';
    saveBtn.disabled = !isCanvas;
    saveBtn.title = isCanvas ? 'Save canvas layout to My templates' : 'Open a canvas or click Edit on canvas first';
    saveBtn.onclick = function () {
      var defName = (doc.sourceTpl === 'blank' ? 'My cover' : (ctx.getTemplateName() || 'My cover')) + ' copy';
      var doSave = function (name) {
        if (!name || !name.trim()) return;
        var cur = M.loadMyTemplates();
        cur.unshift({
          id: M.uid('mytpl'),
          name: name.trim().slice(0, 48),
          createdAt: new Date().toISOString(),
          doc: M.clone(doc)
        });
        var res = M.saveMyTemplates(cur);
        if (!res.ok) return ctx.toast(res.error);
        ctx.toast('Saved "' + name.trim() + '" to My templates');
        ctx.rebuild();
      };
      if (ctx.promptText) ctx.promptText('Save to My templates', 'Template name', defName, 'Save', doSave);
      else doSave(window.prompt('Template name:', defName));
    };
    var impLbl = el('label', 'btn btn--sm', 'Import .json');
    impLbl.style.cursor = 'pointer';
    var impInp = document.createElement('input');
    impInp.type = 'file'; impInp.accept = 'application/json,.json'; impInp.hidden = true;
    impInp.setAttribute('aria-label', 'Import canvas template JSON');
    impInp.onchange = function () {
      var f = impInp.files && impInp.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var parsed = JSON.parse(String(r.result || '{}'));
          var candidate = parsed.doc || parsed;
          var clean = M.sanitizeDoc(candidate);
          if (!clean) throw new Error('Invalid canvas template JSON.');
          ctx.loadCanvasDoc(clean, parsed.name || f.name.replace(/\.json$/i, ''));
        } catch (err) {
          ctx.toast('Could not import template: ' + err.message);
        }
      };
      r.readAsText(f);
      impInp.value = '';
    };
    impLbl.appendChild(impInp);
    actRow.append(saveBtn, impLbl);
    mySec.appendChild(actRow);

    if (!list.length) {
      mySec.appendChild(el('p', 'clc-reason', 'No saved layouts yet. Edit a page on canvas and click Save current.'));
    } else {
      var ul = el('div', 'clc-mytpl');
      list.forEach(function (tpl, idx) {
        var card = el('div', 'clc-mytpl-item');
        var hd = el('div', 'clc-mytpl-head');
        hd.appendChild(el('b', null, tpl.name));
        hd.appendChild(el('small', null, (tpl.doc && tpl.doc.elements ? tpl.doc.elements.length : 0) + ' items'));
        var acts = el('div', 'clc-mytpl-acts');
        var useB = el('button', 'btn btn--sm', 'Load');
        useB.type = 'button';
        useB.onclick = function () { ctx.loadCanvasDoc(M.sanitizeDoc(tpl.doc), tpl.name); };
        var renB = el('button', 'btn btn--sm', 'Rename');
        renB.type = 'button';
        renB.onclick = function () {
          var doRename = function (nn) {
            if (!nn || !nn.trim()) return;
            var next = M.loadMyTemplates();
            if (next[idx]) next[idx].name = nn.trim().slice(0, 48);
            var sr = M.saveMyTemplates(next);
            if (!sr.ok) return ctx.toast(sr.error);
            ctx.rebuild();
          };
          if (ctx.promptText) ctx.promptText('Rename template', 'New template name', tpl.name, 'Rename', doRename);
          else doRename(window.prompt('New template name:', tpl.name));
        };
        var dupB = el('button', 'btn btn--sm', 'Copy');
        dupB.type = 'button';
        dupB.onclick = function () {
          var next = M.loadMyTemplates();
          next.splice(idx + 1, 0, { id: M.uid('mytpl'), name: (tpl.name + ' copy').slice(0, 48), createdAt: new Date().toISOString(), doc: M.clone(tpl.doc) });
          var sr = M.saveMyTemplates(next);
          if (!sr.ok) return ctx.toast(sr.error);
          ctx.rebuild();
        };
        var expB = el('button', 'btn btn--sm', 'JSON');
        expB.type = 'button';
        expB.onclick = function () {
          var blob = new Blob([JSON.stringify({ type: 'coverlab-canvas-template', v: 1, name: tpl.name, doc: tpl.doc }, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = tpl.name.replace(/[^\w.-]+/g, '_').slice(0, 40) + '.json';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
        };
        var delB = el('button', 'btn btn--sm danger', 'Delete');
        delB.type = 'button';
        delB.onclick = function () {
          var next = M.loadMyTemplates();
          next.splice(idx, 1);
          M.saveMyTemplates(next);
          ctx.toast('Deleted template');
          ctx.rebuild();
        };
        acts.append(useB, renB, dupB, expB, delB);
        card.append(hd, acts);
        ul.appendChild(card);
      });
      mySec.appendChild(ul);
    }
    container.appendChild(mySec);
  }

  /* =========================================================================
   * 2. ADD PANEL (Text, Bound Fields, Shapes, Image upload)
   * ========================================================================= */
  function buildAddPanel(container, ctx) {
    function ensureCanvasThen(fn) {
      if (!ctx.getDoc() || !ctx.getDoc().enabled) {
        ctx.convertCurrentTemplate(function () { fn(); });
        return;
      }
      fn();
    }

    function wireDraggable(btn, payload) {
      btn.draggable = true;
      btn.addEventListener('dragstart', function (e) {
        e.dataTransfer.setData('application/x-coverlab-add', JSON.stringify(payload));
        e.dataTransfer.effectAllowed = 'copy';
      });
    }

    /* Text presets */
    var txtSec = el('div', 'clc-prop-sec');
    txtSec.appendChild(el('h3', null, 'Text'));
    var tg = el('div', 'clc-add-grid cols-3');
    [['heading', 'Heading', 'H1'], ['subheading', 'Subheading', 'H2'], ['body', 'Body', 'Aa']].forEach(function (it) {
      var b = el('button', 'clc-add-btn');
      b.type = 'button';
      b.setAttribute('aria-label', 'Add ' + it[1]);
      b.appendChild(el('strong', null, it[2]));
      b.appendChild(el('span', null, it[1]));
      b.onclick = function () { ensureCanvasThen(function () { ctx.addElement({ kind: 'text', preset: it[0] }); }); };
      wireDraggable(b, { kind: 'text', preset: it[0] });
      tg.appendChild(b);
    });
    txtSec.appendChild(tg);
    container.appendChild(txtSec);

    /* Bound data fields */
    var fldSec = el('div', 'clc-prop-sec');
    fldSec.appendChild(el('h3', null, 'Form-bound fields'));
    var mode = ctx.getMode();
    var fg = el('div', 'clc-add-grid');
    var fieldItems = [
      ['logo', 'Logo'], ['universityLine', 'University'], ['studentDept', 'Department'],
      ['workNo', 'Work No.'], ['workTitle', 'Work Title'], ['courseName', 'Course Name'],
      ['courseCode', 'Course Code'], ['submissionDate', 'Submit Date']
    ];
    if (mode === 'lab') fieldItems.push(['performDate', 'Perform Date'], ['labGroup', 'Lab Group']);
    fieldItems.forEach(function (it) {
      var b = el('button', 'clc-add-btn', it[1]);
      b.type = 'button';
      b.setAttribute('aria-label', 'Add bound field ' + it[1]);
      b.onclick = function () { ensureCanvasThen(function () { ctx.addElement({ kind: 'field', binding: it[0] }); }); };
      wireDraggable(b, { kind: 'field', binding: it[0] });
      fg.appendChild(b);
    });
    fldSec.appendChild(fg);

    var grpTitle = el('h3', null, 'Ready-made blocks (grouped)');
    grpTitle.style.marginTop = '8px';
    fldSec.appendChild(grpTitle);
    var gg = el('div', 'clc-add-grid cols-3');
    [['course-box', 'Course Box'], ['teacher-block', 'Teacher'], ['student-block', 'Student']].forEach(function (it) {
      var b = el('button', 'clc-add-btn', it[1]);
      b.type = 'button';
      b.setAttribute('aria-label', 'Add ' + it[1] + ' block');
      b.onclick = function () { ensureCanvasThen(function () { ctx.addElement({ kind: 'group', groupKind: it[0] }); }); };
      wireDraggable(b, { kind: 'group', groupKind: it[0] });
      gg.appendChild(b);
    });
    fldSec.appendChild(gg);
    container.appendChild(fldSec);

    /* Shapes */
    var shpSec = el('div', 'clc-prop-sec');
    shpSec.appendChild(el('h3', null, 'Shapes & accents'));
    var sg = el('div', 'clc-add-grid cols-3');
    [
      ['rect', 'Rect', '<rect x="3" y="6" width="18" height="12"/>'],
      ['round', 'Rounded', '<rect x="3" y="6" width="18" height="12" rx="4"/>'],
      ['circle', 'Circle', '<circle cx="12" cy="12" r="8"/>'],
      ['line', 'Line', '<line x1="3" y1="12" x2="21" y2="12"/>'],
      ['arrow', 'Arrow', '<path d="M4 12h14M13 6l6 6-6 6"/>'],
      ['triangle', 'Triangle', '<polygon points="12,4 21,19 3,19"/>'],
      ['star', 'Star', '<polygon points="12,3 15,9 21,10 16.5,14.5 17.5,21 12,18 6.5,21 7.5,14.5 3,10 9,9"/>'],
      ['diamond', 'Diamond', '<polygon points="12,3 21,12 12,21 3,12"/>'],
      ['corner', 'Corner', '<path d="M4 20V4h16M8 15V8h7"/>'],
      ['divider', 'Divider', '<path d="M2 12h7M15 12h7M12 9l3 3-3 3-3-3z"/>']
    ].forEach(function (it) {
      var b = el('button', 'clc-add-btn');
      b.type = 'button';
      b.setAttribute('aria-label', 'Add shape ' + it[1]);
      b.appendChild(svgIcon(it[2]));
      b.appendChild(el('span', null, it[1]));
      b.onclick = function () { ensureCanvasThen(function () { ctx.addElement({ kind: 'shape', shape: it[0] }); }); };
      wireDraggable(b, { kind: 'shape', shape: it[0] });
      sg.appendChild(b);
    });
    shpSec.appendChild(sg);
    container.appendChild(shpSec);

    /* D11: Academic ornaments & icons (inline MIT-authored SVGs, 100% offline) */
    var ornSec = el('div', 'clc-prop-sec');
    ornSec.appendChild(el('h3', null, 'Ornaments & icons'));
    var og = el('div', 'clc-add-grid cols-3');
    var makeSvgUri = function (inner, vb) {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || '0 0 64 64') + '" width="128" height="128" fill="none" stroke="#1e3a8a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    };
    [
      ['Grad cap', '<path d="M8 26l24-11 24 11-24 11z"/><path d="M18 31v11c0 4 6 8 14 8s14-4 14-8V31"/><path d="M52 28v16"/>', '0 0 64 64', 76, 76],
      ['Open book', '<path d="M32 16c-6-5-14-6-22-4v36c8-2 16-1 22 4 6-5 14-6 22-4V12c-8-2-16-1-22 4z"/><line x1="32" y1="16" x2="32" y2="52"/>', '0 0 64 64', 76, 76],
      ['Shield', '<path d="M32 8l20 8v15c0 13-8 21-20 26C20 52 12 44 12 31V16z"/><path d="M24 31l6 6 11-12"/>', '0 0 64 64', 72, 72],
      ['Seal', '<circle cx="32" cy="28" r="14"/><circle cx="32" cy="28" r="9"/><path d="M24 40l-4 16 12-6 12 6-4-16"/>', '0 0 64 64', 72, 72],
      ['Flourish', '<path d="M6 16h78"/><path d="M138 16h78"/><circle cx="110" cy="16" r="5" fill="#1e3a8a"/><path d="M90 16c4-8 10-8 14 0 4 8 10 8 14 0 4-8 10-8 14 0"/>', '0 0 220 32', 260, 38],
      ['Wave rule', '<path d="M4 16c18-12 36 12 54 0s36 12 54 0 36 12 54 0 36 12 50 0"/>', '0 0 220 32', 260, 38]
    ].forEach(function (it) {
      var uri = makeSvgUri(it[1], it[2]);
      var b = el('button', 'clc-add-btn');
      b.type = 'button';
      b.setAttribute('aria-label', 'Add ornament ' + it[0]);
      var ic = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ic.setAttribute('viewBox', it[2]);
      ic.setAttribute('fill', 'none');
      ic.setAttribute('stroke', 'currentColor');
      ic.setAttribute('stroke-width', '2.5');
      ic.setAttribute('stroke-linecap', 'round');
      ic.setAttribute('stroke-linejoin', 'round');
      ic.setAttribute('aria-hidden', 'true');
      ic.innerHTML = it[1];
      b.appendChild(ic);
      b.appendChild(el('span', null, it[0]));
      b.onclick = function () {
        ensureCanvasThen(function () {
          ctx.addElement({ kind: 'image', src: uri, name: it[0], w: it[3], h: it[4] });
        });
      };
      wireDraggable(b, { kind: 'image', src: uri, name: it[0], w: it[3], h: it[4] });
      og.appendChild(b);
    });
    ornSec.appendChild(og);
    container.appendChild(ornSec);

    /* D11: Editable Marks / Evaluation Tables */
    var tblSec = el('div', 'clc-prop-sec');
    tblSec.appendChild(el('h3', null, 'Tables'));
    var tg = el('div', 'clc-add-grid');
    [['Marks rubric', 'marks'], ['Evaluation box', 'eval']].forEach(function (it) {
      var tb = el('button', 'clc-add-tile', it[0]);
      tb.type = 'button';
      tb.onclick = function () {
        ensureCanvasThen(function () {
          ctx.addElement({ kind: 'table', preset: it[1] });
        });
      };
      wireDraggable(tb, { kind: 'table', preset: it[1] });
      tg.appendChild(tb);
    });
    tblSec.appendChild(tg);
    container.appendChild(tblSec);

    /* Image upload */
    var imSec = el('div', 'clc-prop-sec');
    imSec.appendChild(el('h3', null, 'Image'));
    var upLbl = el('label', 'btn btn--sm btn--primary');
    upLbl.style.cssText = 'width:100%;justify-content:center;cursor:pointer';
    upLbl.textContent = 'Upload image (logo, photo, art)';
    var upInp = document.createElement('input');
    upInp.type = 'file';
    upInp.accept = 'image/*';
    upInp.hidden = true;
    upInp.setAttribute('aria-label', 'Upload image to canvas');
    upInp.onchange = function () {
      var f = upInp.files && upInp.files[0];
      if (!f) return;
      compressImageFile(f, 1200, 350000, function (err, uri, w, h) {
        if (err) return ctx.toast(err.message);
        ensureCanvasThen(function () {
          ctx.addElement({ kind: 'image', src: uri, name: f.name.slice(0, 28), w: w, h: h });
        });
      });
      upInp.value = '';
    };
    upLbl.appendChild(upInp);
    imSec.appendChild(upLbl);
    imSec.appendChild(el('p', 'clc-reason', 'Tip: click any tile or drag it directly onto the A4 page.'));
    container.appendChild(imSec);
  }

  /* =========================================================================
   * 3. PROPERTIES PANEL (Selected element(s) OR Page properties)
   * ========================================================================= */
  function buildPropertiesPanel(container, ctx) {
    var doc = ctx.getDoc();
    if (!doc || !doc.enabled) {
      var info = el('div', 'clc-prop-sec');
      info.appendChild(el('h3', null, 'Canvas not active'));
      info.appendChild(el('p', 'clc-reason', 'Open Templates → Edit on canvas or Blank page to move, resize, rotate, and restyle individual elements.'));
      var goBtn = el('button', 'btn btn--sm btn--primary', 'Edit current template on canvas');
      goBtn.type = 'button'; goBtn.style.marginTop = '8px'; goBtn.style.width = '100%';
      goBtn.onclick = function () { ctx.convertCurrentTemplate(); };
      info.appendChild(goBtn);
      container.appendChild(info);
      return;
    }

    var ed = ctx.editor;
    var sel = ed.getSelectedElements();
    var unit = doc.page.unit || 'px';
    var toDisp = function (px) { return unit === 'mm' ? M.pxToMm(px) : M.round1(px); };
    var fromDisp = function (val) { return unit === 'mm' ? M.mmToPx(val) : M.round1(val); };

    if (sel.length > 1) {
      var mSec = el('div', 'clc-prop-sec');
      mSec.appendChild(el('h3', null, sel.length + ' elements selected'));
      var actRow = el('div', 'clc-btn-strip');
      var grpB = el('button', 'btn btn--sm btn--primary', 'Group');
      grpB.type = 'button'; grpB.onclick = function () { ed.groupSelected(); };
      var dupB = el('button', 'btn btn--sm', 'Duplicate');
      dupB.type = 'button'; dupB.onclick = function () { ed.duplicateSelected(); };
      var delB = el('button', 'btn btn--sm danger', 'Delete');
      delB.type = 'button'; delB.onclick = function () { ed.deleteSelected(); };
      actRow.append(grpB, dupB, delB);
      mSec.appendChild(actRow);

      var alSec = el('h3', null, 'Align & distribute');
      alSec.style.marginTop = '8px';
      mSec.appendChild(alSec);
      var aRow = el('div', 'clc-btn-strip');
      [['left', 'L'], ['center', 'C'], ['right', 'R'], ['top', 'T'], ['middle', 'M'], ['bottom', 'B']].forEach(function (it) {
        var b = el('button', 'btn btn--sm', it[1]);
        b.type = 'button'; b.title = 'Align ' + it[0];
        b.setAttribute('aria-label', 'Align ' + it[0]);
        b.onclick = function () { ed.commit(function (d) { M.alignElements(d, ed.getSelection(), it[0]); }); };
        aRow.appendChild(b);
      });
      mSec.appendChild(aRow);
      var dRow = el('div', 'clc-btn-strip');
      [['h', 'Distribute H'], ['v', 'Distribute V']].forEach(function (it) {
        var b = el('button', 'btn btn--sm', it[1]);
        b.type = 'button'; b.disabled = sel.length < 3;
        b.title = sel.length < 3 ? 'Select at least 3 elements to distribute' : it[1];
        b.onclick = function () { ed.commit(function (d) { M.distributeElements(d, ed.getSelection(), it[0]); }); };
        dRow.appendChild(b);
      });
      mSec.appendChild(dRow);
      container.appendChild(mSec);
      return;
    }

    if (sel.length === 1) {
      var target = sel[0];
      var locked = !!target.locked;
      var st = target.style || {};

      /* Header actions */
      var hdSec = el('div', 'clc-prop-sec');
      var hh = el('h3', null, target.name + ' (' + target.type + ')');
      var uBtn = el('button', 'clc-rst', unit.toUpperCase());
      uBtn.type = 'button'; uBtn.title = 'Switch units between px and mm';
      uBtn.onclick = function () { ed.commit(function (d) { d.page.unit = unit === 'mm' ? 'px' : 'mm'; }, true); };
      hh.appendChild(uBtn);
      hdSec.appendChild(hh);

      var topActs = el('div', 'clc-btn-strip');
      var lockB = el('button', 'btn btn--sm', locked ? 'Unlock' : 'Lock');
      lockB.type = 'button'; lockB.setAttribute('aria-pressed', String(locked));
      lockB.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.locked = !t.locked; }); };
      var hideB = el('button', 'btn btn--sm', target.hidden ? 'Show' : 'Hide');
      hideB.type = 'button'; hideB.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.hidden = !t.hidden; }); };
      var dB = el('button', 'btn btn--sm', 'Dup');
      dB.type = 'button'; dB.title = 'Duplicate (Ctrl+D)'; dB.onclick = function () { ed.duplicateSelected(); };
      var rmB = el('button', 'btn btn--sm danger', 'Del');
      rmB.type = 'button'; rmB.disabled = locked; rmB.onclick = function () { ed.deleteSelected(); };
      topActs.append(lockB, hideB, dB, rmB);
      hdSec.appendChild(topActs);

      if (locked) {
        hdSec.appendChild(el('p', 'clc-reason', 'This element is locked. Click Unlock to move, resize, or restyle it.'));
      }

      /* Position, size, rotation, opacity */
      var r1 = el('div', 'clc-prop-row');
      r1.append(
        makeField('X (' + unit + ')', numInput(toDisp(target.x), -800, 1600, unit === 'mm' ? 0.5 : 1, 'X position', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.x = fromDisp(v); });
        }), { disabled: locked }),
        makeField('Y (' + unit + ')', numInput(toDisp(target.y), -800, 2200, unit === 'mm' ? 0.5 : 1, 'Y position', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.y = fromDisp(v); });
        }), { disabled: locked })
      );
      var r2 = el('div', 'clc-prop-row');
      r2.append(
        makeField('W (' + unit + ')', numInput(toDisp(target.w), 2, 2000, unit === 'mm' ? 0.5 : 1, 'Width', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.w = Math.max(8, fromDisp(v)); });
        }), { disabled: locked }),
        makeField('H (' + unit + ')', numInput(toDisp(target.h), 1, 2400, unit === 'mm' ? 0.5 : 1, 'Height', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.h = Math.max(4, fromDisp(v)); });
        }), { disabled: locked })
      );
      var r3 = el('div', 'clc-prop-row');
      r3.append(
        makeField('Rotate (°)', numInput(target.rotation || 0, -360, 360, 1, 'Rotation degrees', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.rotation = v; });
        }), { disabled: locked, onReset: function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.rotation = 0; }); } }),
        makeField('Opacity (' + Math.round((target.opacity != null ? target.opacity : 1) * 100) + '%)', rangeInput(Math.round((target.opacity != null ? target.opacity : 1) * 100), 0, 100, 1, 'Element opacity', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.opacity = v / 100; });
        }), { disabled: locked, onReset: function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.opacity = 1; }); } })
      );
      hdSec.append(r1, r2, r3);

      var aln = el('div', 'clc-btn-strip');
      [['left', 'L'], ['center', 'C'], ['right', 'R'], ['top', 'T'], ['middle', 'M'], ['bottom', 'B']].forEach(function (it) {
        var b = el('button', 'btn btn--sm', it[1]);
        b.type = 'button'; b.disabled = locked; b.title = 'Align to page ' + it[0];
        b.setAttribute('aria-label', 'Align to page ' + it[0]);
        b.onclick = function () { ed.commit(function (d) { M.alignElements(d, [target.id], it[0]); }); };
        aln.appendChild(b);
      });
      hdSec.appendChild(aln);
      container.appendChild(hdSec);

      /* Group panel */
      if (target.type === 'group') {
        var gSec = el('div', 'clc-prop-sec');
        gSec.appendChild(el('h3', null, 'Group (' + (target.children ? target.children.length : 0) + ' items)'));
        var ung = el('button', 'btn btn--sm btn--primary', 'Ungroup elements');
        ung.type = 'button'; ung.style.width = '100%'; ung.disabled = locked;
        ung.onclick = function () { ed.ungroupSelected(); };
        gSec.appendChild(ung);
        gSec.appendChild(el('p', 'clc-reason', 'Ungroup to move, resize, or restyle each line inside this block independently.'));
        container.appendChild(gSec);
      }

      /* Text & bound field properties */
      if (target.type === 'text' || target.type === 'field') {
        if (target.type === 'field') {
          var fSec = el('div', 'clc-prop-sec');
          fSec.appendChild(el('h3', null, 'Form binding: ' + target.binding));
          var sl = el('label', 'tgl');
          var scb = document.createElement('input');
          scb.type = 'checkbox'; scb.checked = !!target.showLabel; scb.disabled = locked;
          scb.onchange = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.showLabel = scb.checked; }); };
          sl.append(scb, el('span', null, 'Show label prefix'));
          fSec.appendChild(sl);
          fSec.appendChild(makeField('Label text', (function () {
            var i = document.createElement('input');
            i.type = 'text'; i.value = target.labelText || '';
            i.setAttribute('aria-label', 'Label text');
            i.onchange = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.labelText = i.value; }); };
            return i;
          })(), { disabled: locked || !target.showLabel, reason: !target.showLabel ? 'Enable "Show label prefix" to edit' : '' }));
          if (target.binding === 'workTitle') {
            var afl = el('label', 'tgl');
            var acb = document.createElement('input');
            acb.type = 'checkbox'; acb.checked = !!target.autoFit && !target.userSized; acb.disabled = locked;
            acb.onchange = function () {
              ed.commit(function (d) {
                var t = M.findElement(d, target.id);
                if (t) { t.autoFit = acb.checked; t.userSized = !acb.checked; }
              });
            };
            afl.append(acb, el('span', null, 'Auto-fit title to box'));
            fSec.appendChild(afl);
          }
          container.appendChild(fSec);
        }

        var txSec = el('div', 'clc-prop-sec');
        txSec.appendChild(el('h3', null, 'Typography'));
        var fontOpts = M.FONT_OPTIONS.map(function (f) { return [f.stack, f.label]; });
        var curFont = st.fontFamily || M.FONT_OPTIONS[0].stack;
        if (!fontOpts.some(function (o) { return o[0] === curFont; })) fontOpts.unshift([curFont, 'Current (' + curFont.split(',')[0].replace(/["']/g, '') + ')']);
        txSec.appendChild(makeField('Font family', selectInput(curFont, fontOpts, 'Font family', function (v) {
          ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.fontFamily = v; });
        }), { disabled: locked }));

        var tr1 = el('div', 'clc-prop-row cols-3');
        tr1.append(
          makeField('Size', numInput(st.fontSize || 15, 8, 160, 1, 'Font size px', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) { t.style.fontSize = v; t.userSized = true; } });
          }), { disabled: locked }),
          makeField('Weight', selectInput(st.fontWeight || 400, [['400', 'Regular'], ['500', 'Medium'], ['600', 'SemiBold'], ['700', 'Bold'], ['800', 'Extra']], 'Font weight', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.fontWeight = Number(v); });
          }), { disabled: locked }),
          makeField('Color', colorInput(st.color || '#0f172a', 'Text color', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.color = v; });
          }), { disabled: locked })
        );
        txSec.appendChild(tr1);

        var tStyleRow = el('div', 'clc-btn-strip');
        var itB = el('button', 'btn btn--sm', 'I');
        itB.type = 'button'; itB.style.fontStyle = 'italic'; itB.disabled = locked;
        itB.setAttribute('aria-pressed', String(st.fontStyle === 'italic'));
        itB.setAttribute('aria-label', 'Italic');
        itB.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.fontStyle = st.fontStyle === 'italic' ? 'normal' : 'italic'; }); };
        var ulB = el('button', 'btn btn--sm', 'U');
        ulB.type = 'button'; ulB.style.textDecoration = 'underline'; ulB.disabled = locked;
        ulB.setAttribute('aria-pressed', String(st.textDecoration === 'underline'));
        ulB.setAttribute('aria-label', 'Underline');
        ulB.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.textDecoration = st.textDecoration === 'underline' ? 'none' : 'underline'; }); };
        [['left', 'Left'], ['center', 'Center'], ['right', 'Right']].forEach(function (al) {
          var ab = el('button', 'btn btn--sm', al[0].charAt(0).toUpperCase());
          ab.type = 'button'; ab.disabled = locked; ab.title = 'Align ' + al[1];
          ab.setAttribute('aria-pressed', String((st.textAlign || 'left') === al[0]));
          ab.setAttribute('aria-label', 'Text align ' + al[1]);
          ab.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.textAlign = al[0]; }); };
          tStyleRow.appendChild(ab);
        });
        tStyleRow.prepend(itB, ulB);
        txSec.appendChild(tStyleRow);

        var tr2 = el('div', 'clc-prop-row cols-3');
        tr2.append(
          makeField('Line ht', numInput(st.lineHeight != null ? st.lineHeight : 1.3, 0.8, 3, 0.05, 'Line height', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.lineHeight = v; });
          }), { disabled: locked }),
          makeField('Spacing', numInput(st.letterSpacing != null ? st.letterSpacing : 0, -0.1, 0.6, 0.01, 'Letter spacing em', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.letterSpacing = v; });
          }), { disabled: locked }),
          makeField('Case', selectInput(st.textTransform || 'none', [['none', 'Normal'], ['uppercase', 'UPPER'], ['lowercase', 'lower'], ['capitalize', 'Title']], 'Text case', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.textTransform = v; });
          }), { disabled: locked })
        );
        txSec.appendChild(tr2);
        container.appendChild(txSec);
      }

      /* Shape / Box style */
      if (target.type === 'shape') {
        var sSec = el('div', 'clc-prop-sec');
        sSec.appendChild(el('h3', null, 'Shape & border'));
        var sr1 = el('div', 'clc-prop-row');
        sr1.append(
          makeField('Fill mode', selectInput(st.bgMode || 'solid', [['solid', 'Solid'], ['linear', 'Gradient'], ['none', 'None']], 'Fill mode', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.bgMode = v; });
          }), { disabled: locked }),
          makeField('Fill color', colorInput(st.bg || '#e2e8f0', 'Fill color', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.bg = v; });
          }), { disabled: locked || st.bgMode === 'none', reason: st.bgMode === 'none' ? 'Fill set to None' : '' })
        );
        sSec.appendChild(sr1);
        if (st.bgMode === 'linear') {
          var srG = el('div', 'clc-prop-row');
          srG.append(
            makeField('End color', colorInput(st.bg2 || '#cbd5e1', 'Gradient end color', function (v) {
              ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.bg2 = v; });
            }), { disabled: locked }),
            makeField('Angle (°)', numInput(st.bgAngle != null ? st.bgAngle : 135, 0, 360, 5, 'Gradient angle', function (v) {
              ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.bgAngle = v; });
            }), { disabled: locked })
          );
          sSec.appendChild(srG);
        }
        var sr2 = el('div', 'clc-prop-row cols-3');
        sr2.append(
          makeField('Border px', numInput(st.borderWidth != null ? st.borderWidth : 0, 0, 24, 1, 'Border width', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) { t.style.borderWidth = v; t.style.strokeWidth = v; } });
          }), { disabled: locked }),
          makeField('Stroke', colorInput(st.strokeColor || st.borderColor || '#1e3a8a', 'Border color', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) { t.style.borderColor = v; t.style.strokeColor = v; } });
          }), { disabled: locked }),
          makeField('Style', selectInput(st.borderStyle || 'solid', [['solid', 'Solid'], ['dashed', 'Dash'], ['dotted', 'Dot']], 'Border style', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.borderStyle = v; });
          }), { disabled: locked })
        );
        sSec.appendChild(sr2);
        var sr3 = el('div', 'clc-prop-row');
        sr3.append(
          makeField('Radius', numInput(st.radius || 0, 0, 300, 1, 'Corner radius', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.radius = v; });
          }), { disabled: locked || (target.shape !== 'rect' && target.shape !== 'round') }),
          makeField('Drop shadow', (function () {
            var b = el('button', 'btn btn--sm', st.shadow ? 'On' : 'Off');
            b.type = 'button'; b.setAttribute('aria-pressed', String(!!st.shadow));
            b.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.shadow = !t.style.shadow; }); };
            return b;
          })(), { disabled: locked })
        );
        sSec.appendChild(sr3);
        container.appendChild(sSec);
      }

      /* Image properties */
      if (target.type === 'image') {
        var iSec = el('div', 'clc-prop-sec');
        iSec.appendChild(el('h3', null, 'Image fit & filters'));
        var ir1 = el('div', 'clc-prop-row');
        ir1.append(
          makeField('Fit', selectInput(st.objectFit || 'contain', [['contain', 'Contain'], ['cover', 'Cover / Crop'], ['fill', 'Stretch']], 'Image fit', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.objectFit = v; });
          }), { disabled: locked }),
          makeField('Zoom (' + (st.cropScale || 1).toFixed(1) + '×)', rangeInput(st.cropScale || 1, 1, 3, 0.05, 'Crop zoom', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.cropScale = v; });
          }), { disabled: locked, onReset: function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) { t.style.cropScale = 1; t.style.cropX = 0; t.style.cropY = 0; } }); } })
        );
        var ir2 = el('div', 'clc-prop-row');
        ir2.append(
          makeField('Grayscale (' + (st.grayscale || 0) + '%)', rangeInput(st.grayscale || 0, 0, 100, 1, 'Grayscale', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.grayscale = v; });
          }), { disabled: locked }),
          makeField('Brightness (' + (st.brightness != null ? st.brightness : 100) + '%)', rangeInput(st.brightness != null ? st.brightness : 100, 40, 180, 2, 'Brightness', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.brightness = v; });
          }), { disabled: locked })
        );
        var ir3 = el('div', 'clc-prop-row');
        ir3.append(
          makeField('Contrast (' + (st.contrast != null ? st.contrast : 100) + '%)', rangeInput(st.contrast != null ? st.contrast : 100, 40, 180, 2, 'Contrast', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.contrast = v; });
          }), { disabled: locked }),
          makeField('Blur (' + (st.blur || 0) + 'px)', rangeInput(st.blur || 0, 0, 16, 0.5, 'Blur', function (v) {
            ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.style.blur = v; });
          }), { disabled: locked })
        );
        iSec.append(ir1, ir2, ir3);
        container.appendChild(iSec);
      }

      /* Table properties */
      if (target.type === 'table') {
        var tSec = el('div', 'clc-prop-sec');
        tSec.appendChild(el('h3', null, 'Table cells & layout'));
        var rows = Array.isArray(target.rows) ? target.rows : [['']];
        var cols = (rows[0] && rows[0].length) || 1;
        var tAct = el('div', 'clc-prop-row');
        var addRowBtn = el('button', 'btn btn--sm', '+ Row'); addRowBtn.type = 'button'; addRowBtn.disabled = locked || rows.length >= 10;
        addRowBtn.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t && t.rows.length < 10) { t.rows.push(new Array(t.rows[0].length).fill('')); t.h = Math.min(M.PAGE_H - 80, t.h + 34); } }); };
        var delRowBtn = el('button', 'btn btn--sm', '- Row'); delRowBtn.type = 'button'; delRowBtn.disabled = locked || rows.length <= 1;
        delRowBtn.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t && t.rows.length > 1) { t.rows.pop(); t.h = Math.max(40, t.h - 34); } }); };
        var addColBtn = el('button', 'btn btn--sm', '+ Col'); addColBtn.type = 'button'; addColBtn.disabled = locked || cols >= 6;
        addColBtn.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t && t.rows[0].length < 6) { t.rows.forEach(function (r) { r.push(''); }); } }); };
        var delColBtn = el('button', 'btn btn--sm', '- Col'); delColBtn.type = 'button'; delColBtn.disabled = locked || cols <= 1;
        delColBtn.onclick = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t && t.rows[0].length > 1) { t.rows.forEach(function (r) { r.pop(); }); } }); };
        tAct.append(addRowBtn, delRowBtn, addColBtn, delColBtn);
        tSec.appendChild(tAct);

        var hChkWrap = el('label', 'clx-check');
        var hChk = document.createElement('input');
        hChk.type = 'checkbox'; hChk.checked = target.headerRow !== false; hChk.disabled = locked;
        hChk.onchange = function () { ed.commit(function (d) { var t = M.findElement(d, target.id); if (t) t.headerRow = hChk.checked; }); };
        hChkWrap.append(hChk, el('span', null, 'Highlight header row'));
        tSec.appendChild(hChkWrap);

        var gridWrap = el('div', 'clc-tbl-ed');
        gridWrap.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
        rows.forEach(function (row, rIdx) {
          row.forEach(function (val, cIdx) {
            var ci = document.createElement('input');
            ci.type = 'text'; ci.value = val; ci.disabled = locked;
            ci.setAttribute('aria-label', 'Row ' + (rIdx + 1) + ' column ' + (cIdx + 1));
            ci.oninput = function () {
              var nv = ci.value;
              ed.commit(function (d) {
                var t = M.findElement(d, target.id);
                if (t && t.rows[rIdx]) t.rows[rIdx][cIdx] = nv.slice(0, 80);
              }, { coalesce: true });
            };
            gridWrap.appendChild(ci);
          });
        });
        tSec.appendChild(gridWrap);
        container.appendChild(tSec);
      }
      return;
    }

    /* Nothing selected -> guide to Page or selection */
    var hintSec = el('div', 'clc-prop-sec');
    hintSec.appendChild(el('h3', null, 'No element selected'));
    hintSec.appendChild(el('p', 'clc-reason', 'Click any text, logo, or shape on the cover to edit its position, size, font, or colour.'));
    var goRow = el('div', 'clc-btn-strip');
    goRow.style.marginTop = '8px';
    var toPage = el('button', 'btn btn--sm btn--primary', 'Page settings');
    toPage.type = 'button';
    toPage.onclick = function () { if (ctx.selectCategory) ctx.selectCategory('page'); };
    var toTok = el('button', 'btn btn--sm', 'Colours & fonts');
    toTok.type = 'button';
    toTok.onclick = function () { if (ctx.selectCategory) ctx.selectCategory('tokens'); };
    goRow.append(toPage, toTok);
    hintSec.appendChild(goRow);
    container.appendChild(hintSec);
  }

  /* =========================================================================
   * 3b. COLOURS & FONTS (CANVAS TOKENS + APPLY-TO-ALL)
   * ========================================================================= */
  function buildTokensPanel(container, ctx) {
    var doc = ctx.getDoc();
    if (!doc || !doc.enabled) {
      container.appendChild(el('p', 'clc-reason', 'Switch to Free canvas mode to recolour or swap fonts across canvas elements.'));
      return;
    }
    var ed = ctx.editor;
    var tok = M.sanitizeTokens ? M.sanitizeTokens(doc.tokens) : (doc.tokens || M.defaultTokens());

    var cSec = el('div', 'clc-prop-sec');
    cSec.appendChild(el('h3', null, 'Canvas colour tokens'));
    cSec.appendChild(el('p', 'clc-reason', 'Changes update every bound element on the page instantly.'));
    var colorPairs = [
      ['accent', 'Accent colour'],
      ['accent2', 'Secondary accent'],
      ['ink', 'Text colour'],
      ['muted', 'Muted text'],
      ['bg', 'Page background'],
      ['surface', 'Box fill'],
      ['line', 'Divider / line']
    ];
    for (var i = 0; i < colorPairs.length; i += 2) {
      var row = el('div', 'clc-prop-row');
      colorPairs.slice(i, i + 2).forEach(function (pair) {
        row.appendChild(makeField(pair[1], colorInput(tok.colors[pair[0]], pair[1], function (v) {
          ed.commit(function (d) {
            d.tokens = M.sanitizeTokens(d.tokens);
            d.tokens.colors[pair[0]] = v;
            if (pair[0] === 'bg' && d.page && d.page.bg) d.page.bg.color = v;
            M.applyTokensToElements(d);
          });
        })));
      });
      cSec.appendChild(row);
    }
    container.appendChild(cSec);

    var fSec = el('div', 'clc-prop-sec');
    fSec.appendChild(el('h3', null, 'Canvas fonts'));
    var fontOpts = M.FONT_OPTIONS.map(function (f) { return [f.stack, f.label]; });
    [
      ['heading', 'Heading font'],
      ['body', 'Body font'],
      ['mono', 'Mono / code font']
    ].forEach(function (pair) {
      var cur = tok.fonts[pair[0]] || fontOpts[0][0];
      if (!fontOpts.some(function (o) { return o[0] === cur; })) {
        fontOpts = [[cur, 'Current (' + cur.split(',')[0].replace(/["']/g, '') + ')']].concat(fontOpts);
      }
      fSec.appendChild(makeField(pair[1], selectInput(cur, fontOpts, pair[1], function (v) {
        ed.commit(function (d) {
          d.tokens = M.sanitizeTokens(d.tokens);
          d.tokens.fonts[pair[0]] = v;
          M.applyTokensToElements(d);
        });
      })));
    });
    container.appendChild(fSec);

    var aSec = el('div', 'clc-prop-sec');
    aSec.appendChild(el('h3', null, 'Quick apply to all elements'));
    var actions = [
      ['one-font', 'Use one font', 'Match all text to body font'],
      ['scale-90', 'Shrink text 90%', 'Reduce all font sizes by 10%'],
      ['center-all', 'Center all', 'Center every element horizontally'],
      ['reset-spacing', 'Reset spacing', 'Reset letter & line spacing'],
      ['snap-inside', 'Keep inside page', 'Pull off-page elements inside A4']
    ];
    var strip = el('div', 'clc-btn-strip');
    actions.forEach(function (act) {
      var b = el('button', 'btn btn--sm', act[1]);
      b.type = 'button';
      b.title = act[2];
      b.onclick = function () {
        ed.commit(function (d) { M.applyToAll(d, act[0], d.tokens && d.tokens.fonts && d.tokens.fonts.body); });
        ctx.toast(act[1] + ' applied');
      };
      strip.appendChild(b);
    });
    aSec.appendChild(strip);
    container.appendChild(aSec);
  }

  /* =========================================================================
   * 3c. PAGE PANEL (Background, Margins, Frame, Watermark, Guides)
   * ========================================================================= */
  function buildPagePanel(container, ctx) {
    var doc = ctx.getDoc();
    if (!doc || !doc.enabled) {
      container.appendChild(el('p', 'clc-reason', 'Switch to Free canvas mode to customize the canvas page directly.'));
      return;
    }
    var ed = ctx.editor;
    var pg = doc.page;
    var pSec = el('div', 'clc-prop-sec');
    pSec.appendChild(el('h3', null, 'Page background'));
    var bg = pg.bg;
    var pr1 = el('div', 'clc-prop-row');
    pr1.append(
      makeField('Style', selectInput(bg.mode, [['solid', 'Solid'], ['linear', 'Linear gradient'], ['radial', 'Radial gradient'], ['pattern', 'Pattern'], ['image', 'Image']], 'Background style', function (v) {
        ed.commit(function (d) { d.page.bg.mode = v; });
      })),
      makeField('Color', colorInput(bg.color, 'Background color', function (v) {
        ed.commit(function (d) {
          d.page.bg.color = v;
          if (d.tokens && d.tokens.colors) d.tokens.colors.bg = v;
        });
      }))
    );
    pSec.appendChild(pr1);
    if (bg.mode === 'linear' || bg.mode === 'radial') {
      var prG = el('div', 'clc-prop-row');
      prG.append(
        makeField('Color 2', colorInput(bg.color2, 'Second color', function (v) {
          ed.commit(function (d) { d.page.bg.color2 = v; });
        })),
        makeField('Angle (°)', numInput(bg.angle, 0, 360, 5, 'Gradient angle', function (v) {
          ed.commit(function (d) { d.page.bg.angle = v; });
        }), { disabled: bg.mode === 'radial', reason: bg.mode === 'radial' ? 'Radial has no angle' : '' })
      );
      pSec.appendChild(prG);
    }
    if (bg.mode === 'pattern') {
      var prP = el('div', 'clc-prop-row');
      prP.append(
        makeField('Pattern', selectInput(bg.pattern, [['dots', 'Dots'], ['grid', 'Grid'], ['lines', 'Lines'], ['diag', 'Diagonal'], ['cross', 'Cross']], 'Pattern', function (v) {
          ed.commit(function (d) { d.page.bg.pattern = v; });
        })),
        makeField('Pattern color', colorInput(bg.patternColor, 'Pattern color', function (v) {
          ed.commit(function (d) { d.page.bg.patternColor = v; });
        }))
      );
      var prP2 = el('div', 'clc-prop-row');
      prP2.append(
        makeField('Opacity', rangeInput(Math.round(bg.patternOpacity * 100), 1, 60, 1, 'Pattern opacity', function (v) {
          ed.commit(function (d) { d.page.bg.patternOpacity = v / 100; });
        })),
        makeField('Size px', numInput(bg.patternSize, 8, 80, 2, 'Pattern size', function (v) {
          ed.commit(function (d) { d.page.bg.patternSize = v; });
        }))
      );
      pSec.append(prP, prP2);
    }
    if (bg.mode === 'image') {
      var bgUp = el('label', 'btn btn--sm');
      bgUp.style.cssText = 'width:100%;justify-content:center;cursor:pointer;margin-bottom:6px';
      bgUp.textContent = bg.image ? 'Replace background image' : 'Upload background image';
      var bgInp = document.createElement('input');
      bgInp.type = 'file'; bgInp.accept = 'image/*'; bgInp.hidden = true;
      bgInp.onchange = function () {
        var f = bgInp.files && bgInp.files[0]; if (!f) return;
        compressImageFile(f, 1200, 400000, function (err, uri) {
          if (err) return ctx.toast(err.message);
          ed.commit(function (d) { d.page.bg.mode = 'image'; d.page.bg.image = uri; });
        });
      };
      bgUp.appendChild(bgInp);
      pSec.appendChild(bgUp);
      var prI = el('div', 'clc-prop-row');
      prI.append(
        makeField('Opacity', rangeInput(Math.round(bg.imageOpacity * 100), 5, 100, 1, 'BG image opacity', function (v) {
          ed.commit(function (d) { d.page.bg.imageOpacity = v / 100; });
        })),
        makeField('Blur px', rangeInput(bg.imageBlur || 0, 0, 24, 1, 'BG image blur', function (v) {
          ed.commit(function (d) { d.page.bg.imageBlur = v; });
        }))
      );
      pSec.appendChild(prI);
    }
    container.appendChild(pSec);

    /* Safe Margins */
    var mgSec = el('div', 'clc-prop-sec');
    mgSec.appendChild(el('h3', null, 'Safe margins (px)'));
    var mg = pg.margins || { top: 48, right: 48, bottom: 48, left: 48 };
    var mgR1 = el('div', 'clc-prop-row');
    mgR1.append(
      makeField('Top', numInput(mg.top, 0, 180, 2, 'Top margin', function (v) { ed.commit(function (d) { d.page.margins.top = v; }); })),
      makeField('Bottom', numInput(mg.bottom, 0, 180, 2, 'Bottom margin', function (v) { ed.commit(function (d) { d.page.margins.bottom = v; }); }))
    );
    var mgR2 = el('div', 'clc-prop-row');
    mgR2.append(
      makeField('Left', numInput(mg.left, 0, 180, 2, 'Left margin', function (v) { ed.commit(function (d) { d.page.margins.left = v; }); })),
      makeField('Right', numInput(mg.right, 0, 180, 2, 'Right margin', function (v) { ed.commit(function (d) { d.page.margins.right = v; }); }))
    );
    mgSec.append(mgR1, mgR2);
    container.appendChild(mgSec);

    /* Frame & Watermark */
    var frSec = el('div', 'clc-prop-sec');
    frSec.appendChild(el('h3', null, 'Page frame & watermark'));
    var fr1 = el('div', 'clc-prop-row');
    fr1.append(
      makeField('Frame', selectInput(pg.frame.style, [['none', 'None'], ['single', 'Single'], ['double', 'Double'], ['dashed', 'Dashed'], ['corners', 'Corners'], ['bold', 'Bold']], 'Frame style', function (v) {
        ed.commit(function (d) { d.page.frame.style = v; });
      })),
      makeField('Frame color', colorInput(pg.frame.color, 'Frame color', function (v) {
        ed.commit(function (d) { d.page.frame.color = v; });
      }), { disabled: pg.frame.style === 'none' })
    );
    var fr2 = el('div', 'clc-prop-row');
    fr2.append(
      makeField('Width px', numInput(pg.frame.width != null ? pg.frame.width : 2, 1, 16, 1, 'Frame width', function (v) {
        ed.commit(function (d) { d.page.frame.width = v; });
      }), { disabled: pg.frame.style === 'none' }),
      makeField('Inset px', numInput(pg.frame.inset != null ? pg.frame.inset : 26, 8, 80, 2, 'Frame inset', function (v) {
        ed.commit(function (d) { d.page.frame.inset = v; });
      }), { disabled: pg.frame.style === 'none' })
    );
    var wmTgl = el('label', 'tgl');
    var wmCb = document.createElement('input');
    wmCb.type = 'checkbox'; wmCb.checked = !!pg.watermark.enabled;
    wmCb.onchange = function () { ed.commit(function (d) { d.page.watermark.enabled = wmCb.checked; }); };
    wmTgl.append(wmCb, el('span', null, 'Enable watermark'));
    frSec.append(fr1, fr2, wmTgl);
    if (pg.watermark.enabled) {
      var wmR = el('div', 'clc-prop-row');
      wmR.append(
        makeField('Text', (function () {
          var i = document.createElement('input'); i.type = 'text'; i.value = pg.watermark.text || '';
          i.onchange = function () { ed.commit(function (d) { d.page.watermark.text = i.value; }); };
          return i;
        })()),
        makeField('Opacity', rangeInput(Math.round(pg.watermark.opacity * 100), 1, 40, 1, 'Watermark opacity', function (v) {
          ed.commit(function (d) { d.page.watermark.opacity = v / 100; });
        }))
      );
      frSec.appendChild(wmR);
    }
    container.appendChild(frSec);

    var gSec = el('div', 'clc-prop-sec');
    gSec.appendChild(el('h3', null, 'Guides & snapping (never exported)'));
    var gRow = el('div', 'clc-btn-strip');
    [['showMarginGuide', 'Safe margins'], ['showGrid', 'Grid'], ['snap', 'Snap'], ['showBleed', 'Bleed warn']].forEach(function (it) {
      var b = el('button', 'btn btn--sm', it[1]);
      b.type = 'button'; b.setAttribute('aria-pressed', String(!!pg[it[0]]));
      b.onclick = function () { ed.commit(function (d) { d.page[it[0]] = !d.page[it[0]]; }, true); };
      gRow.appendChild(b);
    });
    gSec.appendChild(gRow);
    container.appendChild(gSec);
  }

  /* =========================================================================
   * 4. LAYERS PANEL (drag reorder, rename, lock, hide, bring forward/back)
   * ========================================================================= */
  function buildLayersPanel(container, ctx) {
    var doc = ctx.getDoc();
    if (!doc || !doc.enabled) {
      container.appendChild(el('p', 'clc-reason', 'Convert a template to canvas or start from a blank page to manage layers.'));
      return;
    }
    var ed = ctx.editor;
    var selIds = ed.getSelection();
    var list = doc.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
    if (!list.length) {
      var emp = el('div', 'clc-prop-sec');
      emp.appendChild(el('p', 'clc-reason', 'Your canvas page is empty. Add text, fields, shapes, or ornaments to begin.'));
      if (ctx.selectCategory) {
        var addNow = el('button', 'btn btn--sm btn--primary', 'Add your first element');
        addNow.type = 'button';
        addNow.style.marginTop = '8px';
        addNow.style.width = '100%';
        addNow.onclick = function () { ctx.selectCategory('add'); };
        emp.appendChild(addNow);
      }
      container.appendChild(emp);
      return;
    }

    var wrap = el('div', 'clc-layers');
    var dragId = null;

    list.forEach(function (item) {
      var row = el('div', 'clc-layer' + (selIds.indexOf(item.id) >= 0 ? ' is-selected' : '') + (item.hidden ? ' is-hidden-el' : ''));
      row.draggable = true;
      row.dataset.layerId = item.id;

      var grip = el('span', 'clc-layer-grip', '⋮⋮');
      grip.setAttribute('aria-hidden', 'true');
      var nameSpan = el('span', 'clc-layer-name', item.name);
      nameSpan.title = 'Double-click to rename';
      nameSpan.ondblclick = function (e) {
        e.stopPropagation();
        var inp = document.createElement('input');
        inp.type = 'text'; inp.className = 'clc-layer-name-inp'; inp.value = item.name;
        nameSpan.replaceWith(inp);
        inp.focus(); inp.select();
        var saveName = function () {
          var v = inp.value.trim();
          if (v) ed.commit(function (d) { var t = M.findElement(d, item.id); if (t) t.name = v.slice(0, 48); });
          else ctx.rebuild();
        };
        inp.onblur = saveName;
        inp.onkeydown = function (ev) { if (ev.key === 'Enter') inp.blur(); if (ev.key === 'Escape') ctx.rebuild(); ev.stopPropagation(); };
      };

      var upB = el('button', 'clc-layer-act', '↑');
      upB.type = 'button'; upB.title = 'Bring forward'; upB.setAttribute('aria-label', 'Bring ' + item.name + ' forward');
      upB.onclick = function (e) { e.stopPropagation(); ed.commit(function (d) { M.moveLayer(d, item.id, 'up'); }); };

      var dnB = el('button', 'clc-layer-act', '↓');
      dnB.type = 'button'; dnB.title = 'Send backward'; dnB.setAttribute('aria-label', 'Send ' + item.name + ' backward');
      dnB.onclick = function (e) { e.stopPropagation(); ed.commit(function (d) { M.moveLayer(d, item.id, 'down'); }); };

      var lkB = el('button', 'clc-layer-act', item.locked ? '🔒' : '🔓');
      lkB.type = 'button'; lkB.setAttribute('aria-pressed', String(!!item.locked));
      lkB.setAttribute('aria-label', (item.locked ? 'Unlock ' : 'Lock ') + item.name);
      lkB.onclick = function (e) { e.stopPropagation(); ed.commit(function (d) { var t = M.findElement(d, item.id); if (t) t.locked = !t.locked; }); };

      var hdB = el('button', 'clc-layer-act', item.hidden ? '◌' : '👁');
      hdB.type = 'button'; hdB.setAttribute('aria-pressed', String(!!item.hidden));
      hdB.setAttribute('aria-label', (item.hidden ? 'Show ' : 'Hide ') + item.name);
      hdB.onclick = function (e) { e.stopPropagation(); ed.commit(function (d) { var t = M.findElement(d, item.id); if (t) t.hidden = !t.hidden; }); };

      row.onclick = function (e) {
        if (e.shiftKey) {
          var cur = ed.getSelection();
          if (cur.indexOf(item.id) >= 0) ed.setSelection(cur.filter(function (x) { return x !== item.id; }));
          else ed.setSelection(cur.concat([item.id]));
        } else {
          ed.setSelection([item.id]);
        }
      };

      row.addEventListener('dragstart', function (e) {
        dragId = item.id;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', item.id);
      });
      row.addEventListener('dragover', function (e) {
        if (!dragId || dragId === item.id) return;
        e.preventDefault();
        row.classList.add('is-dragover');
      });
      row.addEventListener('dragleave', function () { row.classList.remove('is-dragover'); });
      row.addEventListener('drop', function (e) {
        e.preventDefault();
        row.classList.remove('is-dragover');
        if (!dragId || dragId === item.id) return;
        var src = dragId; dragId = null;
        ed.commit(function (d) {
          var order = d.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
          var si = order.findIndex(function (x) { return x.id === src; });
          var ti = order.findIndex(function (x) { return x.id === item.id; });
          if (si < 0 || ti < 0) return;
          var moved = order.splice(si, 1)[0];
          order.splice(ti, 0, moved);
          order.reverse().forEach(function (x, i) {
            var real = M.findElement(d, x.id);
            if (real) real.z = i + 1;
          });
        });
      });

      row.append(grip, nameSpan, upB, dnB, lkB, hdB);
      wrap.appendChild(row);
    });
    container.appendChild(wrap);
  }

  root.CLCanvas = root.CLCanvas || {};
  root.CLCanvas.panels = {
    buildStartSection: buildStartSection,
    buildAddPanel: buildAddPanel,
    buildPropertiesPanel: buildPropertiesPanel,
    buildTokensPanel: buildTokensPanel,
    buildPagePanel: buildPagePanel,
    buildLayersPanel: buildLayersPanel
  };
})(typeof window !== 'undefined' ? window : globalThis);
