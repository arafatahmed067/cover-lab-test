/* CoverLab Studio Controls — mode-aware category builders
 * Pairs with js/studio.js shell. Exports:
 *   window.CLDesignPanel = { createBuilders, getCategoryDirtyMap, mount }
 */
(function () {
  'use strict';

  var CFG = window.CLDesignConfig;
  var PRE = window.CLDesignPresets;

  var ROLE_LABELS = {
    header: 'Header & logo',
    title: 'Main title & tag',
    course: 'Course details',
    people: 'Faculty & student',
    date: 'Submission date'
  };
  var HIDE_LABELS = {
    logo: 'Logo',
    dept: 'Department',
    on: 'Subtitle ("on")',
    course: 'Course box',
    people: 'People',
    date: 'Date',
    art: 'Artwork',
    loc: 'Location'
  };
  var SCOPE_LABELS = {
    colors: 'Colours',
    bg: 'Background',
    type: 'Typography',
    layout: 'Layout',
    frame: 'Frame & art',
    logo: 'Logo',
    marks: 'Watermark & sig',
    fields: 'Field styles'
  };
  var LABEL_NAMES = {
    type: 'Work type label',
    on: 'Topic / Experiment label',
    cname: 'Course name label',
    ccode: 'Course code label',
    perf: 'Performance date label',
    to: 'Submitted to heading',
    by: 'Submitted by heading',
    id: 'Student ID label',
    batch: 'Batch label',
    sec: 'Section label',
    sem: 'Semester label',
    group: 'Lab group label',
    sub: 'Submission date label',
    tname: 'Teacher name label',
    desg: 'Designation label',
    tdept: 'Teacher dept label',
    sname: 'Student name label',
    sdept: 'Student dept label',
    loc: 'Location line override'
  };
  var FALLBACK_FIELDS = [
    ['workTitle', 'Title / topic', 120, false],
    ['workNo', 'Work number', 160, false],
    ['courseName', 'Course name', 48, false],
    ['courseCode', 'Course code', 48, false],
    ['performDate', 'Date of performance', 48, true],
    ['teacherName', 'Teacher name', 48, false],
    ['teacherDesignation', 'Teacher designation', 48, false],
    ['teacherDept', 'Teacher department', 48, false],
    ['studentName', 'Student name', 48, false],
    ['studentId', 'Student ID', 48, false],
    ['studentBatch', 'Batch', 48, false],
    ['studentSection', 'Section', 48, false],
    ['semester', 'Semester', 48, false],
    ['labGroup', 'Lab group', 48, true],
    ['studentDept', 'Student department', 48, false],
    ['submissionDate', 'Submission date', 48, false],
    ['universityLine', 'University line', 48, false],
    ['locationLine', 'Location line', 48, false]
  ];

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* Contrast helper for F4 / WCAG readout */
  function hexToRgb(hex) {
    if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex.trim())) return null;
    var h = hex.trim().slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function relLum(rgb) {
    var c = rgb.map(function (v) {
      var x = v / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrastRatio(h1, h2) {
    var a = hexToRgb(h1), b = hexToRgb(h2);
    if (!a || !b) return null;
    var l1 = relLum(a), l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function countFieldsDirty(x, api) {
    if (x.fields && Object.keys(x.fields).length > 0) return true;
    var fs = api && api.getFS ? api.getFS() : null;
    if (fs && Object.keys(fs).length > 0) return true;
    return false;
  }

  function getCategoryDirtyMap(x, lb, api) {
    var def = CFG.defaults();
    var cur = CFG.sanitize(x);
    var map = {};
    map.templates = false;
    map.tokens = false;
    map.page = false;
    map.styles = !!cur.meta.activeStyleId;
    map.colors = !eq(cur.colors, def.colors);
    map.bg = !eq(cur.bg, def.bg);
    map.typography = !eq(cur.type, def.type);
    map.layout = !eq(cur.layout, def.layout);
    map.frame = !eq(cur.frame, def.frame);
    map.logo = !eq(cur.logo, def.logo);
    map.marks = !eq(cur.wm, def.wm) || !eq(cur.sig, def.sig);
    var hasLb = false;
    if (lb && typeof lb === 'object') {
      var defs = api && api.getLabelDefs ? api.getLabelDefs() : null;
      var mode = api && api.getMode ? api.getMode() : 'assignment';
      Object.keys(lb).forEach(function (k) {
        if (k.indexOf(mode + '.') === 0) {
          var sub = k.slice(mode.length + 1);
          var base = defs && defs[sub] !== undefined ? defs[sub] : undefined;
          if (base === undefined || lb[k] !== base) hasLb = true;
        }
      });
    }
    var hasAdv = api && api.isCustomMode ? api.isCustomMode() : false;
    var dateFmt = api && api.getS ? api.getS().dateFmt : 'long';
    map.lines = cur.meta.maxCd !== def.meta.maxCd || hasLb || hasAdv || (dateFmt && dateFmt !== 'long');
    map.fields = countFieldsDirty(cur, api);
    var s = api && api.getS ? api.getS() : {};
    var st = s.studio || {};
    var g = st.guides || {};
    var hasGuides = !!(g.margin || g.center || g.grid);
    var hasTpl = !!(st.filenameTpl && st.filenameTpl !== '{type}_{code}_{name}');
    map.output = cur.css.custom !== def.css.custom || (s.exportScale && s.exportScale !== 2) || hasGuides || hasTpl;
    return map;
  }

  function createBuilders(ctx) {
    var getX = ctx.getX;
    var getMeta = ctx.getMeta;
    var commit = ctx.commit;
    var pushUndo = ctx.pushUndo;
    var doUndo = ctx.doUndo;
    var rebuild = ctx.rebuild;
    var api = ctx.api;
    var getScope = ctx.getScope;
    var setScope = ctx.setScope;
    var attachSlot = ctx.attachSlot;
    var openConfirmDialog = ctx.openConfirmDialog;

    function rowWrap(labelTxt, ctrl, opts) {
      opts = opts || {};
      var r = el('div', 'clx-row');
      if (opts.target) r.dataset.target = opts.target;
      r.dataset.changed = opts.changed ? '1' : '0';
      var top = el('div', 'clx-row-top');
      var lbl = el('span', 'clx-lbl', labelTxt);
      top.appendChild(lbl);
      if (opts.resetFn) {
        var rb = el('button', 'clx-mini-rs', opts.resetLabel || 'Auto');
        rb.type = 'button';
        rb.title = 'Reset ' + labelTxt;
        rb.onclick = opts.resetFn;
        top.appendChild(rb);
      }
      r.appendChild(top);
      r.appendChild(ctrl);
      if (opts.help) r.appendChild(el('small', 'clx-help', opts.help));
      return r;
    }

    function markTargetId(row, id) {
      if (id && row) {
        var input = row.querySelector('input,select,textarea,button');
        if (input && !input.id) input.id = id;
      }
      return row;
    }

    function colorField(labelTxt, getVal, setVal, fallbackHex, allowTrans, target, isChanged) {
      var wrap = el('div', 'clx-color');
      var cur = getVal();
      var inp = document.createElement('input');
      inp.type = 'color';
      inp.value = (cur && /^#[0-9a-f]{6}$/i.test(cur)) ? cur : (fallbackHex || '#1d4ed8');
      inp.setAttribute('aria-label', labelTxt);
      var txt = el('input', 'clx-hex');
      txt.type = 'text';
      txt.placeholder = 'Auto';
      txt.maxLength = 12;
      txt.value = cur || '';
      txt.setAttribute('aria-label', labelTxt + ' hex value');
      inp.oninput = function () {
        txt.value = inp.value;
        setVal(inp.value, true);
      };
      txt.onchange = function () {
        var v = txt.value.trim().toLowerCase();
        if (!v) return setVal(null, false);
        if (allowTrans && v === 'transparent') return setVal('transparent', false);
        if (/^#[0-9a-f]{6}$/i.test(v)) {
          inp.value = v;
          setVal(v, false);
        } else {
          txt.value = getVal() || '';
        }
      };
      wrap.append(inp, txt);
      if (allowTrans) {
        var tb = el('button', 'btn btn--sm', 'Clear');
        tb.type = 'button';
        tb.onclick = function () { txt.value = 'transparent'; setVal('transparent', false); };
        wrap.appendChild(tb);
      }
      return rowWrap(labelTxt, wrap, {
        target: target,
        changed: isChanged,
        resetFn: function () { txt.value = ''; setVal(null, false); }
      });
    }

    function sliderField(labelTxt, getVal, setVal, min, max, step, unit, defLabel, target, isChanged, controlId) {
      var wrap = el('div', 'clx-slider');
      var cur = getVal();
      var inp = document.createElement('input');
      inp.type = 'range';
      if (controlId) inp.id = controlId;
      inp.min = min; inp.max = max; inp.step = step;
      inp.value = cur === null || cur === undefined ? (min + max) / 2 : cur;
      inp.setAttribute('aria-label', labelTxt);
      var out = el('span', 'clx-val', cur === null || cur === undefined ? (defLabel || 'Auto') : (cur + (unit || '')));
      inp.oninput = function () {
        var v = Number(inp.value);
        out.textContent = v + (unit || '');
        setVal(v, true);
      };
      wrap.append(inp, out);
      return rowWrap(labelTxt, wrap, {
        target: target,
        changed: isChanged,
        resetFn: function () {
          out.textContent = defLabel || 'Auto';
          setVal(null, false);
        }
      });
    }

    function selectField(labelTxt, getVal, setVal, options, target, isChanged, controlId, resetVal) {
      var sel = document.createElement('select');
      sel.className = 'clx-sel';
      if (controlId) sel.id = controlId;
      sel.setAttribute('aria-label', labelTxt);
      var cur = getVal();
      options.forEach(function (opt) {
        var o = document.createElement('option');
        o.value = opt[0];
        o.textContent = opt[1];
        if ((cur === null || cur === undefined ? '' : String(cur)) === String(opt[0])) o.selected = true;
        sel.appendChild(o);
      });
      sel.onchange = function () { setVal(sel.value === '' ? null : sel.value); };
      var defOpt = resetVal !== undefined ? resetVal : (options[0] && options[0][0] === '' ? null : (options[0] ? options[0][0] : null));
      return rowWrap(labelTxt, sel, {
        target: target,
        changed: isChanged,
        resetLabel: 'Reset',
        resetFn: isChanged ? function () { setVal(defOpt); rebuild(); } : null
      });
    }

    function toggleField(labelTxt, getVal, setVal, helpTxt, target, isChanged, resetVal) {
      var lbl = el('label', 'clx-tgl');
      if (target) lbl.dataset.target = target;
      lbl.dataset.changed = isChanged ? '1' : '0';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!getVal();
      cb.onchange = function () { setVal(cb.checked); };
      lbl.append(cb, el('span', null, labelTxt));
      if (isChanged && resetVal !== undefined) {
        var rb = el('button', 'clx-mini-rs', 'Reset');
        rb.type = 'button';
        rb.title = 'Reset ' + labelTxt;
        rb.style.marginLeft = 'auto';
        rb.onclick = function (e) { e.preventDefault(); e.stopPropagation(); setVal(resetVal); rebuild(); };
        lbl.appendChild(rb);
      }
      if (helpTxt) lbl.title = helpTxt;
      return lbl;
    }

    function fileBtn(labelTxt, accept, onFile) {
      var wrap = el('span', 'btn btn--sm filebtn clx-file');
      wrap.appendChild(document.createTextNode(labelTxt));
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = accept;
      inp.setAttribute('aria-label', labelTxt);
      inp.onchange = function () {
        var f = inp.files && inp.files[0];
        inp.value = '';
        if (f) onFile(f);
      };
      wrap.appendChild(inp);
      return wrap;
    }

    function applyIncomingWithScope(incomingX, metaPatch, toastMsg) {
      var scope = getScope ? getScope() : null;
      var cur = getX();
      var merged = PRE.applyWithScope ? PRE.applyWithScope(cur, incomingX, scope) : CFG.sanitize(incomingX);
      pushUndo();
      if (metaPatch && api.applyStyleMeta) {
        api.applyStyleMeta(metaPatch, merged);
      } else {
        api.setX(merged);
      }
      rebuild();
      if (toastMsg) api.toast(toastMsg);
    }

    function getSnapshots() {
      var s = api.getS ? api.getS() : {};
      var snaps = s.studio && s.studio.snapshots;
      return (snaps && typeof snaps === 'object') ? { a: snaps.a || null, b: snaps.b || null } : { a: null, b: null };
    }
    function setSnapshots(snaps) {
      if (api.setStudioPref) api.setStudioPref('snapshots', snaps);
    }

    /* =====================================================================
     * 0. TEMPLATES (with Favourites section, shared card builder)
     * ===================================================================== */
    function buildTemplates(b) {
      var wrap = el('div', 'st-tpl-panel');
      if (api.renderStudioTemplates) {
        api.renderStudioTemplates(wrap);
      } else {
        wrap.appendChild(el('p', 'clx-help', 'Templates unavailable.'));
      }
      b.appendChild(wrap);
    }

    /* =====================================================================
     * 1. STYLES & SHARING (F3 Snapshots, F9 Apply Scope, Presets, CLZ1/CLX1)
     * ===================================================================== */
    function buildStyles(b) {
      var x = getX();

      // Quick built-in styles
      var qBox = el('div', 'clx-row');
      qBox.dataset.target = 'quick-styles';
      qBox.dataset.changed = x.meta.activeStyleId ? '1' : '0';
      qBox.appendChild(el('div', 'clx-sub', 'Quick styles'));
      var grid = el('div', 'clx-preset-grid');
      PRE.BUILT_IN.forEach(function (p) {
        var btn = el('button', 'clx-preset-btn', '');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(x.meta.activeStyleId === p.id));
        btn.appendChild(el('b', null, p.name));
        btn.appendChild(el('small', null, p.desc));
        btn.onclick = function () {
          var fullNext = PRE.mergePatch(CFG.defaults(), p.patch);
          fullNext.meta.activeStyleId = p.id;
          var scoped = PRE.applyWithScope ? PRE.applyWithScope(getX(), fullNext, getScope()) : fullNext;
          scoped.meta.activeStyleId = p.id;
          pushUndo();
          api.setX(scoped);
          rebuild();
          api.toast('Applied: ' + p.name);
        };
        grid.appendChild(btn);
      });
      qBox.appendChild(grid);
      b.appendChild(qBox);

      // F9 Apply-scope checkboxes
      var scopeBox = el('div', 'clx-row');
      scopeBox.dataset.target = 'apply-scope';
      scopeBox.dataset.changed = '0';
      scopeBox.appendChild(el('div', 'clx-sub', 'Apply scope (what gets updated)'));
      var sGrid = el('div', 'st-scope-grid');
      var curScope = getScope ? Object.assign({}, getScope()) : {};
      CFG.APPLY_SCOPES.forEach(function (k) {
        var lbl = el('label', 'clx-tgl');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = curScope[k] !== false;
        cb.onchange = function () {
          var nextScope = Object.assign({}, getScope());
          nextScope[k] = cb.checked;
          setScope(nextScope);
        };
        lbl.append(cb, el('span', null, SCOPE_LABELS[k] || k));
        sGrid.appendChild(lbl);
      });
      scopeBox.appendChild(sGrid);
      scopeBox.appendChild(el('small', 'clx-help', 'Uncheck sections you want to keep untouched when applying styles, share codes, or snapshots.'));
      b.appendChild(scopeBox);

      // F3 Snapshots A / B
      var snapBox = el('div', 'clx-row');
      snapBox.dataset.target = 'snapshots';
      var snaps = getSnapshots();
      snapBox.dataset.changed = (snaps.a || snaps.b) ? '1' : '0';
      snapBox.appendChild(el('div', 'clx-sub', 'Snapshots (A / B compare)'));
      var snapGrid = el('div', 'st-snap-grid');
      ['a', 'b'].forEach(function (slot) {
        var data = snaps[slot];
        var card = el('div', 'st-snap-card');
        card.appendChild(el('b', null, 'Snapshot ' + slot.toUpperCase()));
        card.appendChild(el('small', null, data && data.at ? ('Saved ' + data.at) : 'Empty slot'));
        var btns = el('div', 'clx-btn-row');
        var saveS = el('button', 'btn btn--sm btn--primary', 'Save');
        saveS.type = 'button';
        saveS.onclick = function () {
          var nextSnaps = getSnapshots();
          var now = new Date();
          var stamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          nextSnaps[slot] = { at: stamp, meta: getMeta(), x: CFG.stripAssets(getX()) };
          setSnapshots(nextSnaps);
          rebuild();
          api.toast('Saved Snapshot ' + slot.toUpperCase());
        };
        var loadS = el('button', 'btn btn--sm', 'Restore');
        loadS.type = 'button';
        loadS.disabled = !data;
        loadS.onclick = function () {
          if (!data || !data.x) return;
          applyIncomingWithScope(data.x, data.meta || null, 'Restored Snapshot ' + slot.toUpperCase());
        };
        btns.append(saveS, loadS);
        card.appendChild(btns);
        snapGrid.appendChild(card);
      });
      snapBox.appendChild(snapGrid);
      var swapRow = el('div', 'clx-btn-row');
      var swapBtn = el('button', 'btn btn--sm', 'Swap A ↔ B');
      swapBtn.type = 'button';
      swapBtn.disabled = !(snaps.a || snaps.b);
      swapBtn.onclick = function () {
        var curSnaps = getSnapshots();
        setSnapshots({ a: curSnaps.b, b: curSnaps.a });
        rebuild();
        api.toast('Swapped Snapshot A & B');
      };
      var clearSnapBtn = el('button', 'btn btn--sm danger', 'Clear snapshots');
      clearSnapBtn.type = 'button';
      clearSnapBtn.disabled = !(snaps.a || snaps.b);
      clearSnapBtn.onclick = function () {
        setSnapshots({ a: null, b: null });
        rebuild();
        api.toast('Snapshots cleared');
      };
      swapRow.append(swapBtn, clearSnapBtn);
      snapBox.appendChild(swapRow);
      b.appendChild(snapBox);

      // User saved styles
      var uBox = el('div', 'clx-row');
      uBox.dataset.target = 'saved-styles';
      var userPresets = api.getUserPresets ? api.getUserPresets() : [];
      uBox.dataset.changed = userPresets.length ? '1' : '0';
      uBox.appendChild(el('div', 'clx-sub', 'Your saved styles'));
      var urow = el('div', 'clx-inline-row');
      var sel = document.createElement('select');
      sel.className = 'clx-sel';
      sel.setAttribute('aria-label', 'Saved design styles');
      var opt0 = document.createElement('option');
      opt0.value = '';
      opt0.textContent = userPresets.length ? 'Choose a saved style' : 'No saved styles yet';
      sel.appendChild(opt0);
      userPresets.forEach(function (up, idx) {
        var o = document.createElement('option');
        o.value = String(idx);
        o.textContent = up.name;
        sel.appendChild(o);
      });
      urow.appendChild(sel);
      uBox.appendChild(urow);

      var uact = el('div', 'clx-btn-row');
      var saveName = el('input', 'clx-hex');
      saveName.type = 'text';
      saveName.placeholder = 'Style name…';
      saveName.maxLength = 40;
      saveName.setAttribute('aria-label', 'Name for saved design style');
      var saveBtn = el('button', 'btn btn--sm btn--primary', 'Save');
      saveBtn.type = 'button';
      saveBtn.onclick = function () {
        var nm = saveName.value.trim();
        if (!nm) { saveName.focus(); return api.toast('Enter a style name first'); }
        api.saveUserPreset(nm);
        saveName.value = '';
        rebuild();
        api.toast('Style saved: ' + nm);
      };
      var loadBtn = el('button', 'btn btn--sm', 'Load');
      loadBtn.type = 'button';
      loadBtn.onclick = function () {
        if (!sel.value) return api.toast('Choose a saved style first');
        var p = userPresets[+sel.value];
        if (!p) return;
        applyIncomingWithScope(p.x || {}, { tpl: p.tpl, pal: p.pal, font: p.font, acc: p.acc }, 'Loaded style: ' + p.name);
      };
      var delBtn = el('button', 'btn btn--sm danger', 'Delete');
      delBtn.type = 'button';
      delBtn.onclick = function () {
        if (!sel.value) return api.toast('Choose a saved style first');
        api.deleteUserPreset(+sel.value);
        rebuild();
      };
      uact.append(saveName, saveBtn, loadBtn, delBtn);
      uBox.appendChild(uact);
      b.appendChild(uBox);

      // Share code & style JSON
      var shBox = el('div', 'clx-row');
      shBox.dataset.target = 'share-code';
      shBox.dataset.changed = '0';
      shBox.appendChild(el('div', 'clx-sub', 'Share or back up style'));
      var codeInp = el('input', 'clx-hex');
      codeInp.type = 'text';
      codeInp.placeholder = 'Paste CLZ1: / CLX1: share code…';
      codeInp.setAttribute('aria-label', 'Share code input');

      var sRow = el('div', 'clx-btn-row');
      var copyCode = el('button', 'btn btn--sm', 'Copy share code');
      copyCode.type = 'button';
      copyCode.onclick = function () {
        PRE.encodeShareCode(getX(), getMeta()).then(function (code) {
          codeInp.value = code;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).then(function () {
              api.toast('Share code copied');
            }).catch(function () { api.toast('Code ready below — copy it'); });
          } else {
            api.toast('Code ready below — copy it');
          }
        });
      };
      var dlJson = el('button', 'btn btn--sm', 'Export JSON');
      dlJson.type = 'button';
      dlJson.onclick = function () {
        var data = Object.assign({ v: 1 }, getMeta(), { x: CFG.stripAssets(getX()) });
        var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        var u = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = u; a.download = 'coverlab-style.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
        api.toast('Style JSON downloaded');
      };
      var upJson = fileBtn('Import JSON', 'application/json,.json', function (f) {
        var r = new FileReader();
        r.onload = function () {
          PRE.decodeShareCode(String(r.result || '')).then(function (decoded) {
            applyIncomingWithScope(decoded.x || {}, { tpl: decoded.tpl, pal: decoded.pal, font: decoded.font, acc: decoded.acc }, 'Style imported');
          }).catch(function (err) { api.toast(err.message); });
        };
        r.readAsText(f);
      });
      sRow.append(copyCode, dlJson, upJson);
      shBox.appendChild(sRow);

      var codeRow = el('div', 'clx-inline-row');
      var applyCode = el('button', 'btn btn--sm', 'Apply code');
      applyCode.type = 'button';
      applyCode.onclick = function () {
        PRE.decodeShareCode(codeInp.value).then(function (decoded) {
          applyIncomingWithScope(decoded.x || {}, { tpl: decoded.tpl, pal: decoded.pal, font: decoded.font, acc: decoded.acc }, 'Share code applied');
          codeInp.value = '';
        }).catch(function (err) { api.toast(err.message); });
      };
      codeRow.append(codeInp, applyCode);
      shBox.appendChild(codeRow);
      shBox.appendChild(el('small', 'clx-help', 'Share codes & JSON include colours, fonts, spacing, frames, field styles, and CSS (uploaded images/fonts stay local).'));
      b.appendChild(shBox);
    }

    /* =====================================================================
     * 2. COLOURS (with F4 Effective-Accent Callout & WCAG readout)
     * ===================================================================== */
    function buildColors(b) {
      var x = getX();
      var def = CFG.defaults().colors;
      var meta = getMeta();
      var eff = api.getEffectiveAccent ? api.getEffectiveAccent() : { hex: x.colors.accent || meta.acc || '#1d4ed8', source: 'template' };

      // F4 Effective accent precedence callout
      var callout = el('div', 'st-callout');
      callout.dataset.target = 'effective-accent';
      callout.dataset.changed = (x.colors.accent || meta.acc) ? '1' : '0';
      var sw = el('span', 'st-callout-sw');
      sw.style.background = eff.hex || '#1d4ed8';
      var txt = el('div');
      var srcTxt = x.colors.accent
        ? 'Studio override wins over Design quick accent.'
        : (meta.acc ? 'Using Design tab quick accent (' + meta.acc + ').' : 'Using active palette default (' + eff.hex + ').');
      txt.appendChild(el('strong', null, 'Effective accent: ' + (eff.hex || '').toUpperCase()));
      txt.appendChild(el('div', null, srcTxt));
      callout.append(sw, txt);
      if (x.colors.accent) {
        var clr = el('button', 'btn btn--sm', 'Clear Studio');
        clr.type = 'button';
        clr.onclick = function () { commit(function (d) { d.colors.accent = null; }); rebuild(); };
        callout.appendChild(clr);
      } else if (meta.acc && api.clearQuickAccent) {
        var clrQ = el('button', 'btn btn--sm', 'Clear quick');
        clrQ.type = 'button';
        clrQ.onclick = function () { api.clearQuickAccent(); rebuild(); };
        callout.appendChild(clrQ);
      }
      b.appendChild(callout);

      b.appendChild(colorField('Page background', function () { return getX().colors.bg; }, function (v, c) { commit(function (d) { d.colors.bg = v; }, { coalesce: c }); }, '#ffffff', false, 'c-bg', x.colors.bg !== def.bg));
      b.appendChild(colorField('Text colour', function () { return getX().colors.ink; }, function (v, c) { commit(function (d) { d.colors.ink = v; }, { coalesce: c }); }, '#111111', false, 'c-ink', x.colors.ink !== def.ink));
      b.appendChild(colorField('Muted text', function () { return getX().colors.muted; }, function (v, c) { commit(function (d) { d.colors.muted = v; }, { coalesce: c }); }, '#555555', false, 'c-muted', x.colors.muted !== def.muted));
      b.appendChild(colorField('Primary accent', function () { return getX().colors.accent; }, function (v, c) { commit(function (d) { d.colors.accent = v; }, { coalesce: c }); }, eff.hex || '#1d4ed8', false, 'c-accent', x.colors.accent !== def.accent));
      b.appendChild(colorField('Secondary accent', function () { return getX().colors.accent2; }, function (v, c) { commit(function (d) { d.colors.accent2 = v; }, { coalesce: c }); }, '#6f8fcf', false, 'c-accent2', x.colors.accent2 !== def.accent2));
      b.appendChild(colorField('Box / card fill', function () { return getX().colors.surface; }, function (v, c) { commit(function (d) { d.colors.surface = v; }, { coalesce: c }); }, '#f4f6fa', false, 'c-surface', x.colors.surface !== def.surface));
      b.appendChild(colorField('Divider / rule line', function () { return getX().colors.line; }, function (v, c) { commit(function (d) { d.colors.line = v; }, { coalesce: c }); }, '#cbd5e1', false, 'c-line', x.colors.line !== def.line));

      var cr = contrastRatio(x.colors.ink || '#111111', x.colors.bg || '#ffffff');
      var crHint = cr ? ('Ink vs background contrast: ' + cr.toFixed(2) + ':1 ' + (cr >= 4.5 ? '(AA pass)' : '(low — enable lock)')) : '';
      b.appendChild(toggleField('Auto-readable contrast (WCAG 4.5:1)', function () { return x.colors.contrastLock; }, function (v) { commit(function (d) { d.colors.contrastLock = v; }); rebuild(); }, crHint, 'c-contrast', x.colors.contrastLock !== def.contrastLock));
      if (crHint) {
        var note = el('small', 'clx-help', crHint);
        note.dataset.changed = '0';
        b.appendChild(note);
      }
    }

    /* =====================================================================
     * 3. BACKGROUND
     * ===================================================================== */
    function buildBg(b) {
      var x = getX();
      var def = CFG.defaults().bg;
      b.appendChild(selectField('Background style', function () { return x.bg.mode; }, function (v) {
        commit(function (d) { d.bg.mode = v || 'solid'; });
        rebuild();
      }, [['solid', 'Solid colour'], ['linear', 'Linear gradient'], ['radial', 'Radial gradient'], ['pattern', 'Pattern overlay'], ['image', 'Background image']], 'bg-mode', x.bg.mode !== def.mode));

      if (x.bg.mode === 'linear' || x.bg.mode === 'radial') {
        var gWrap = el('div', 'clx-row');
        gWrap.dataset.target = 'bg-grad';
        gWrap.dataset.changed = (x.bg.gradColor2 !== def.gradColor2 || x.bg.gradAngle !== def.gradAngle) ? '1' : '0';
        gWrap.appendChild(colorField('Gradient end colour', function () { return getX().bg.gradColor2; }, function (v, c) { commit(function (d) { d.bg.gradColor2 = v; }, { coalesce: c }); }, '#dbeafe', false, null, x.bg.gradColor2 !== def.gradColor2));
        if (x.bg.mode === 'linear') {
          gWrap.appendChild(sliderField('Gradient angle', function () { return x.bg.gradAngle; }, function (v, c) { commit(function (d) { d.bg.gradAngle = v === null ? 135 : v; }, { coalesce: c }); }, 0, 360, 5, '°', '135°', null, x.bg.gradAngle !== def.gradAngle));
        }
        b.appendChild(gWrap);
      }
      if (x.bg.mode === 'pattern') {
        var pWrap = el('div', 'clx-row');
        pWrap.dataset.target = 'bg-pattern';
        pWrap.dataset.changed = (x.bg.pattern !== def.pattern || x.bg.patternOpacity !== def.patternOpacity || x.bg.patternSize !== def.patternSize) ? '1' : '0';
        pWrap.appendChild(selectField('Pattern type', function () { return x.bg.pattern; }, function (v) {
          commit(function (d) { d.bg.pattern = v || 'none'; });
        }, [['none', 'None'], ['dots', 'Dots'], ['grid', 'Graph grid'], ['lines', 'Ruled lines'], ['diag', 'Diagonal hatch'], ['cross', 'Plus crosses'], ['hex', 'Hexagon mesh']], null, x.bg.pattern !== def.pattern));
        pWrap.appendChild(sliderField('Pattern strength', function () { return x.bg.patternOpacity; }, function (v, c) { commit(function (d) { d.bg.patternOpacity = v === null ? 0.12 : v; }, { coalesce: c }); }, 0.02, 0.6, 0.02, '', '0.12', null, x.bg.patternOpacity !== def.patternOpacity));
        pWrap.appendChild(sliderField('Pattern spacing', function () { return x.bg.patternSize; }, function (v, c) { commit(function (d) { d.bg.patternSize = v === null ? 24 : v; }, { coalesce: c }); }, 10, 80, 2, 'px', '24px', null, x.bg.patternSize !== def.patternSize));
        b.appendChild(pWrap);
      }
      if (x.bg.mode === 'image') {
        var iWrap = el('div', 'clx-row');
        iWrap.dataset.target = 'bg-image';
        iWrap.dataset.changed = (x.bg.imageId !== def.imageId || x.bg.imageFit !== def.imageFit || x.bg.imageOpacity !== def.imageOpacity) ? '1' : '0';
        var row = el('div', 'clx-btn-row');
        row.appendChild(fileBtn('Upload background', 'image/png,image/jpeg,image/webp,image/svg+xml', function (f) {
          CFG.readImageFile(f, 1600, 2240, false).then(function (uri) {
            var id = CFG.assetKey('bg');
            CFG.putAsset(id, uri).then(function (res) {
              var oldId = getX().bg.imageId;
              commit(function (d) { d.bg.imageId = id; d.bg.mode = 'image'; });
              if (oldId && oldId !== id) CFG.deleteAsset(oldId);
              rebuild();
              api.toast(res && res.fallback ? 'Image loaded (session only — storage unavailable)' : 'Background image applied');
            });
          }).catch(function (err) { api.toast(err.message); });
        }));
        if (x.bg.imageId) {
          var rm = el('button', 'btn btn--sm danger', 'Remove');
          rm.type = 'button';
          rm.onclick = function () {
            var oldId = getX().bg.imageId;
            commit(function (d) { d.bg.imageId = null; d.bg.mode = 'solid'; });
            if (oldId) CFG.deleteAsset(oldId);
            rebuild();
          };
          row.appendChild(rm);
        }
        iWrap.appendChild(rowWrap('Background image', row, { help: 'Stored locally in IndexedDB so it stays offline and exports cleanly.' }));
        iWrap.appendChild(selectField('Image fit', function () { return x.bg.imageFit; }, function (v) { commit(function (d) { d.bg.imageFit = v || 'cover'; }); }, [['cover', 'Fill page (cover)'], ['contain', 'Fit inside (contain)'], ['tile', 'Repeat tile']], null, x.bg.imageFit !== def.imageFit));
        iWrap.appendChild(sliderField('Image opacity', function () { return x.bg.imageOpacity; }, function (v, c) { commit(function (d) { d.bg.imageOpacity = v === null ? 0.2 : v; }, { coalesce: c }); }, 0.05, 1, 0.05, '', '0.2', null, x.bg.imageOpacity !== def.imageOpacity));
        b.appendChild(iWrap);
      }
    }

    /* =====================================================================
     * 4. TYPOGRAPHY
     * ===================================================================== */
    function buildTypography(b) {
      var x = getX();
      var def = CFG.defaults().type;
      var fontOpts = [
        ['', 'Template default'],
        ['clean', 'Clean sans'],
        ['formal', 'Formal serif'],
        ['elegant', 'Elegant serif'],
        ['soft', 'Soft rounded'],
        ['code', 'Code monospace'],
        ['inter', 'Inter (Sans)'],
        ['sourceserif', 'Source Serif 4'],
        ['merriweather', 'Merriweather'],
        ['playfair', 'Playfair Display'],
        ['spacegrotesk', 'Space Grotesk'],
        ['jetbrains', 'JetBrains Mono'],
        ['hindsiliguri', 'Hind Siliguri (বাংলা)'],
        ['notoserifbn', 'Noto Serif Bengali (বাংলা)'],
        ['bangla', 'Bangla system (Noto)'],
        ['georgia', 'Georgia'],
        ['times', 'Times New Roman'],
        ['trebuchet', 'Trebuchet MS']
      ];
      x.type.customFonts.forEach(function (cf) {
        fontOpts.push(['custom:' + cf.id, 'Uploaded: ' + cf.name]);
      });

      b.appendChild(selectField('Heading font', function () { return x.type.headFont; }, function (v) { commit(function (d) { d.type.headFont = v; }); }, fontOpts, 't-head', x.type.headFont !== def.headFont));
      b.appendChild(selectField('Body font', function () { return x.type.bodyFont; }, function (v) { commit(function (d) { d.type.bodyFont = v; }); }, fontOpts, 't-body', x.type.bodyFont !== def.bodyFont));
      b.appendChild(selectField('Mono / code font', function () { return x.type.monoFont; }, function (v) { commit(function (d) { d.type.monoFont = v; }); }, fontOpts, 't-mono', x.type.monoFont !== def.monoFont));

      b.appendChild(sliderField('Title scale', function () { return x.type.titleScale; }, function (v, c) { commit(function (d) { d.type.titleScale = v === null ? 1 : v; }, { coalesce: c }); }, 0.6, 1.6, 0.05, '×', '1×', 't-scale', x.type.titleScale !== def.titleScale, 'type-title-scale'));
      b.appendChild(sliderField('Body text scale', function () { return x.type.bodyScale; }, function (v, c) { commit(function (d) { d.type.bodyScale = v === null ? 1 : v; }, { coalesce: c }); }, 0.75, 1.35, 0.05, '×', '1×', 't-scale', x.type.bodyScale !== def.bodyScale));

      b.appendChild(sliderField('Line spacing', function () { return x.type.lineHeight; }, function (v, c) { commit(function (d) { d.type.lineHeight = v; }, { coalesce: c }); }, 1.0, 2.0, 0.05, '', 'Auto', 't-spacing', x.type.lineHeight !== def.lineHeight));
      b.appendChild(sliderField('Letter spacing', function () { return x.type.letterSpacing; }, function (v, c) { commit(function (d) { d.type.letterSpacing = v; }, { coalesce: c }); }, -0.05, 0.3, 0.01, 'em', 'Auto', 't-spacing', x.type.letterSpacing !== def.letterSpacing));

      b.appendChild(selectField('Title alignment', function () { return x.type.titleAlign; }, function (v) { commit(function (d) { d.type.titleAlign = v; }); }, [['', 'Template default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], 't-style', x.type.titleAlign !== def.titleAlign));
      b.appendChild(selectField('Title casing', function () { return x.type.titleTransform; }, function (v) { commit(function (d) { d.type.titleTransform = v; }); }, [['', 'Template default'], ['none', 'As typed'], ['uppercase', 'UPPERCASE'], ['capitalize', 'Title Case']], 't-style', x.type.titleTransform !== def.titleTransform));
      b.appendChild(sliderField('Title weight', function () { return x.type.titleWeight; }, function (v, c) { commit(function (d) { d.type.titleWeight = v; }, { coalesce: c }); }, 400, 900, 100, '', 'Auto', 't-style', x.type.titleWeight !== def.titleWeight));
      b.appendChild(selectField('Title italic', function () { return x.type.titleItalic === null ? '' : String(x.type.titleItalic); }, function (v) {
        commit(function (d) { d.type.titleItalic = v === null ? null : v === 'true'; });
      }, [['', 'Template default'], ['true', 'Italic'], ['false', 'Upright (normal)']], 't-style', x.type.titleItalic !== def.titleItalic));

      // Custom font upload
      var fCtrl = el('div', 'clx-font-up');
      var fRow = el('div', 'clx-btn-row');
      fRow.appendChild(fileBtn('Upload font (.woff2/.ttf)', '.woff2,.woff,.ttf,.otf', function (f) {
        if (getX().type.customFonts.length >= 2) return api.toast('Maximum 2 uploaded fonts. Remove one first.');
        CFG.readFontFile(f).then(function (parsed) {
          var id = CFG.assetKey('fn');
          CFG.putAsset(id, parsed.dataUri).then(function () {
            commit(function (d) {
              d.type.customFonts.push({ id: id, name: parsed.name, fmt: parsed.fmt });
              d.type.headFont = 'custom:' + id;
            });
            rebuild();
            api.toast('Font loaded: ' + parsed.name);
          });
        }).catch(function (err) { api.toast(err.message); });
      }));
      fCtrl.appendChild(fRow);
      if (x.type.customFonts.length) {
        x.type.customFonts.forEach(function (cf) {
          var chip = el('div', 'clx-asset-chip');
          chip.appendChild(el('span', null, cf.name + ' (' + cf.fmt + ')'));
          var rm = el('button', 'btn btn--sm danger', 'Remove');
          rm.type = 'button';
          rm.onclick = function () {
            commit(function (d) {
              d.type.customFonts = d.type.customFonts.filter(function (item) { return item.id !== cf.id; });
              if (d.type.headFont === 'custom:' + cf.id) d.type.headFont = null;
              if (d.type.bodyFont === 'custom:' + cf.id) d.type.bodyFont = null;
              if (d.type.monoFont === 'custom:' + cf.id) d.type.monoFont = null;
            });
            CFG.deleteAsset(cf.id);
            rebuild();
          };
          chip.appendChild(rm);
          fCtrl.appendChild(chip);
        });
      }
      b.appendChild(rowWrap('Custom font file', fCtrl, {
        target: 't-upload',
        changed: x.type.customFonts.length > 0,
        help: 'For exact custom font rendering on Safari, use Print → Save as PDF. Bengali falls back cleanly.'
      }));
    }

    /* =====================================================================
     * 5. PAGE LAYOUT
     * ===================================================================== */
    function buildLayout(b) {
      var x = getX();
      var def = CFG.defaults().layout;
      b.appendChild(sliderField('Top margin', function () { return x.layout.padTop; }, function (v, c) { commit(function (d) { d.layout.padTop = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto', 'l-pad', x.layout.padTop !== def.padTop));
      b.appendChild(sliderField('Bottom margin', function () { return x.layout.padBottom; }, function (v, c) { commit(function (d) { d.layout.padBottom = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto', 'l-pad', x.layout.padBottom !== def.padBottom));
      b.appendChild(sliderField('Left margin', function () { return x.layout.padLeft; }, function (v, c) { commit(function (d) { d.layout.padLeft = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto', 'l-pad', x.layout.padLeft !== def.padLeft));
      b.appendChild(sliderField('Right margin', function () { return x.layout.padRight; }, function (v, c) { commit(function (d) { d.layout.padRight = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto', 'l-pad', x.layout.padRight !== def.padRight));
      b.appendChild(sliderField('Section spacing', function () { return x.layout.gapScale; }, function (v, c) { commit(function (d) { d.layout.gapScale = v === null ? 1 : v; }, { coalesce: c }); }, 0.5, 1.6, 0.05, '×', '1×', 'l-gap', x.layout.gapScale !== def.gapScale, 'layout-gap'));
      b.appendChild(selectField('Content alignment', function () { return x.layout.align; }, function (v) { commit(function (d) { d.layout.align = v; }); }, [['', 'Template default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], 'l-align', x.layout.align !== def.align));
      b.appendChild(sliderField('Card corner radius', function () { return x.layout.cardRadius; }, function (v, c) { commit(function (d) { d.layout.cardRadius = v; }, { coalesce: c }); }, 0, 40, 1, 'px', 'Auto', 'l-radius', x.layout.cardRadius !== def.cardRadius));
      b.appendChild(selectField('Faculty & student layout', function () { return x.layout.peopleCols; }, function (v) { commit(function (d) { d.layout.peopleCols = v; }); }, [['', 'Template default'], ['row', 'Side by side'], ['stack', 'Stacked vertically'], ['reverse', 'Swap left / right']], 'l-people', x.layout.peopleCols !== def.peopleCols));

      var orderList = x.layout.blockOrder ? x.layout.blockOrder.slice() : CFG.SECTION_ROLES.slice();
      var curPage = document.querySelector('#stage .page');
      var canOrd = !(window.CLDesignEngine && window.CLDesignEngine.canReorder) || window.CLDesignEngine.canReorder(curPage);
      var movable = (window.CLDesignEngine && window.CLDesignEngine.movableRoles) ? window.CLDesignEngine.movableRoles(curPage) : CFG.SECTION_ROLES.slice();
      var ordWrap = el('div', 'clx-order');
      orderList.forEach(function (role, idx) {
        var r = el('div', 'clx-ord-item');
        r.appendChild(el('span', null, ROLE_LABELS[role] || role));
        var up = el('button', 'btn btn--sm', '↑');
        up.type = 'button'; up.disabled = !canOrd || movable.indexOf(role) < 0 || idx === 0;
        up.setAttribute('aria-label', 'Move ' + ROLE_LABELS[role] + ' up');
        up.onclick = function () {
          var next = orderList.slice();
          var tmp = next[idx - 1]; next[idx - 1] = next[idx]; next[idx] = tmp;
          commit(function (d) { d.layout.blockOrder = next; });
          rebuild();
        };
        var dn = el('button', 'btn btn--sm', '↓');
        dn.type = 'button'; dn.disabled = !canOrd || movable.indexOf(role) < 0 || idx === orderList.length - 1;
        dn.setAttribute('aria-label', 'Move ' + ROLE_LABELS[role] + ' down');
        dn.onclick = function () {
          var next = orderList.slice();
          var tmp = next[idx + 1]; next[idx + 1] = next[idx]; next[idx] = tmp;
          commit(function (d) { d.layout.blockOrder = next; });
          rebuild();
        };
        r.append(up, dn);
        ordWrap.appendChild(r);
      });
      b.appendChild(rowWrap('Section order', ordWrap, {
        target: 'l-order',
        changed: !eq(x.layout.blockOrder, def.blockOrder),
        resetFn: function () { commit(function (d) { d.layout.blockOrder = null; }); rebuild(); },
        help: canOrd ? (movable.length < 5 ? 'This template is a fixed sheet: only the main title and course details can swap places.' : 'Use the arrows to move blocks up or down on this template.') : 'This template has a fixed layout, so sections cannot be reordered. Pick another template to use this.'
      }));

      var chipBox = el('div', 'clx-chips');
      CFG.HIDE_ROLES.forEach(function (role) {
        var hiddenNow = x.layout.hidden.indexOf(role) !== -1;
        var chip = el('button', 'clx-chip' + (hiddenNow ? ' is-off' : ''), HIDE_LABELS[role] || role);
        chip.type = 'button';
        chip.setAttribute('aria-pressed', String(!hiddenNow));
        chip.onclick = function () {
          commit(function (d) {
            var pos = d.layout.hidden.indexOf(role);
            if (pos === -1) d.layout.hidden.push(role);
            else d.layout.hidden.splice(pos, 1);
          });
          rebuild();
        };
        chipBox.appendChild(chip);
      });
      b.appendChild(rowWrap('Show / hide sections', chipBox, {
        target: 'l-hidden',
        changed: x.layout.hidden.length > 0,
        resetFn: function () { commit(function (d) { d.layout.hidden = []; }); rebuild(); },
        help: 'Click any section to hide or show it on the cover.'
      }));
    }

    /* =====================================================================
     * 6. FRAME & ARTWORK
     * ===================================================================== */
    function buildFrame(b) {
      var x = getX();
      var def = CFG.defaults().frame;
      b.appendChild(selectField('Page frame', function () { return x.frame.style; }, function (v) {
        commit(function (d) { d.frame.style = v || 'template'; });
        rebuild();
      }, [
        ['template', 'Keep template frame'],
        ['none', 'No border'],
        ['single', 'Single line'],
        ['double', 'Double academic'],
        ['dashed', 'Dashed'],
        ['ornate', 'Ornate corners'],
        ['corners', 'Corner brackets'],
        ['bold', 'Bold poster frame']
      ], 'f-style', x.frame.style !== def.style, 'frame-style'));

      if (x.frame.style !== 'template' && x.frame.style !== 'none') {
        var gWrap = el('div', 'clx-row');
        gWrap.dataset.target = 'f-geom';
        gWrap.dataset.changed = (x.frame.width !== def.width || x.frame.color !== def.color || x.frame.inset !== def.inset || x.frame.radius !== def.radius) ? '1' : '0';
        gWrap.appendChild(sliderField('Frame thickness', function () { return x.frame.width; }, function (v, c) { commit(function (d) { d.frame.width = v === null ? 2 : v; }, { coalesce: c }); }, 1, 14, 1, 'px', '2px', null, x.frame.width !== def.width));
        gWrap.appendChild(colorField('Frame colour', function () { return getX().frame.color; }, function (v, c) { commit(function (d) { d.frame.color = v; }, { coalesce: c }); }, '#1d4ed8', false, null, x.frame.color !== def.color));
        gWrap.appendChild(sliderField('Frame inset', function () { return x.frame.inset; }, function (v, c) { commit(function (d) { d.frame.inset = v === null ? 28 : v; }, { coalesce: c }); }, 8, 64, 2, 'px', '28px', null, x.frame.inset !== def.inset));
        gWrap.appendChild(sliderField('Frame corner radius', function () { return x.frame.radius; }, function (v, c) { commit(function (d) { d.frame.radius = v === null ? 0 : v; }, { coalesce: c }); }, 0, 40, 2, 'px', '0px', null, x.frame.radius !== def.radius));
        b.appendChild(gWrap);
      }
      b.appendChild(sliderField('Template artwork opacity', function () { return x.frame.artOpacity; }, function (v, c) { commit(function (d) { d.frame.artOpacity = v === null ? 1 : v; }, { coalesce: c }); }, 0, 1, 0.05, '', '1', 'f-art', x.frame.artOpacity !== def.artOpacity));
    }

    /* =====================================================================
     * 7. LOGO
     * ===================================================================== */
    function buildLogo(b) {
      var x = getX();
      var def = CFG.defaults().logo;
      b.appendChild(sliderField('Logo size (height)', function () { return x.logo.height; }, function (v, c) { commit(function (d) { d.logo.height = v; }, { coalesce: c }); }, 36, 180, 2, 'px', 'Auto', 'lg-size', x.logo.height !== def.height, 'logo-height'));
      b.appendChild(selectField('Logo alignment', function () { return x.logo.align; }, function (v) { commit(function (d) { d.logo.align = v; }); }, [['', 'Template default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], 'lg-align', x.logo.align !== def.align));

      var pWrap = el('div', 'clx-row');
      pWrap.dataset.target = 'lg-plate';
      pWrap.dataset.changed = (x.logo.shape !== def.shape || x.logo.bg !== def.bg || x.logo.pad !== def.pad) ? '1' : '0';
      pWrap.appendChild(selectField('Logo plate shape', function () { return x.logo.shape; }, function (v) { commit(function (d) { d.logo.shape = v || 'none'; }); }, [['none', 'None'], ['rounded', 'Rounded box'], ['circle', 'Circle'], ['badge', 'Bordered badge']], null, x.logo.shape !== def.shape));
      pWrap.appendChild(colorField('Logo plate fill', function () { return getX().logo.bg; }, function (v, c) { commit(function (d) { d.logo.bg = v; }, { coalesce: c }); }, '#ffffff', true, null, x.logo.bg !== def.bg));
      pWrap.appendChild(sliderField('Logo padding', function () { return x.logo.pad; }, function (v, c) { commit(function (d) { d.logo.pad = v; }, { coalesce: c }); }, 0, 24, 1, 'px', 'Auto', null, x.logo.pad !== def.pad));
      b.appendChild(pWrap);

      b.appendChild(toggleField('Monochrome (grayscale) logo for B&W printing', function () { return x.logo.grayscale; }, function (v) { commit(function (d) { d.logo.grayscale = v; }); }, '', 'lg-gray', x.logo.grayscale !== def.grayscale));
    }

    /* =====================================================================
     * 8. MARKS (Watermark & Signature)
     * ===================================================================== */
    function buildMarks(b) {
      var x = getX();
      var defW = CFG.defaults().wm;
      var defS = CFG.defaults().sig;
      var wmWrap = el('div', 'clx-row');
      wmWrap.dataset.target = 'm-wm';
      wmWrap.dataset.changed = !eq(x.wm, defW) ? '1' : '0';

      wmWrap.appendChild(selectField('Watermark', function () { return x.wm.mode; }, function (v) {
        commit(function (d) { d.wm.mode = v || 'none'; });
        rebuild();
      }, [['none', 'Off'], ['text', 'Custom text'], ['logo', 'University logo'], ['image', 'Uploaded image']], null, x.wm.mode !== defW.mode, 'wm-mode'));

      if (x.wm.mode === 'text') {
        var inp = el('input', 'clx-hex');
        inp.type = 'text'; inp.maxLength = 40; inp.placeholder = 'e.g. DRAFT or CSE';
        inp.value = x.wm.text || '';
        inp.oninput = function () { commit(function (d) { d.wm.text = inp.value; }, { coalesce: true }); };
        wmWrap.appendChild(rowWrap('Watermark text', inp, { changed: x.wm.text !== defW.text }));
        wmWrap.appendChild(toggleField('Repeat watermark across page', function () { return x.wm.repeat; }, function (v) { commit(function (d) { d.wm.repeat = v; }); }, '', null, x.wm.repeat !== defW.repeat));
      }
      if (x.wm.mode === 'image') {
        var wRow = el('div', 'clx-btn-row');
        wRow.appendChild(fileBtn('Upload watermark', 'image/png,image/jpeg,image/webp,image/svg+xml', function (f) {
          CFG.readImageFile(f, 900, 900, true).then(function (uri) {
            var id = CFG.assetKey('wm');
            CFG.putAsset(id, uri).then(function () {
              var oldId = getX().wm.imageId;
              commit(function (d) { d.wm.imageId = id; d.wm.mode = 'image'; });
              if (oldId && oldId !== id) CFG.deleteAsset(oldId);
              rebuild();
              api.toast('Watermark image applied');
            });
          }).catch(function (err) { api.toast(err.message); });
        }));
        if (x.wm.imageId) {
          var wrm = el('button', 'btn btn--sm danger', 'Remove');
          wrm.type = 'button';
          wrm.onclick = function () {
            var oldId = getX().wm.imageId;
            commit(function (d) { d.wm.imageId = null; d.wm.mode = 'none'; });
            if (oldId) CFG.deleteAsset(oldId);
            rebuild();
          };
          wRow.appendChild(wrm);
        }
        wmWrap.appendChild(rowWrap('Watermark image', wRow, { changed: !!x.wm.imageId }));
      }
      if (x.wm.mode !== 'none') {
        wmWrap.appendChild(sliderField('Watermark opacity', function () { return x.wm.opacity; }, function (v, c) { commit(function (d) { d.wm.opacity = v === null ? 0.08 : v; }, { coalesce: c }); }, 0.02, 0.35, 0.01, '', '0.08', null, x.wm.opacity !== defW.opacity));
        wmWrap.appendChild(sliderField('Watermark angle', function () { return x.wm.angle; }, function (v, c) { commit(function (d) { d.wm.angle = v === null ? -30 : v; }, { coalesce: c }); }, -90, 90, 5, '°', '-30°', null, x.wm.angle !== defW.angle));
        wmWrap.appendChild(sliderField('Watermark size', function () { return x.wm.size; }, function (v, c) { commit(function (d) { d.wm.size = v === null ? 96 : v; }, { coalesce: c }); }, 32, 220, 4, '', '96', null, x.wm.size !== defW.size));
      }
      b.appendChild(wmWrap);

      var sigWrap = el('div', 'clx-row');
      sigWrap.dataset.target = 'm-sig';
      sigWrap.dataset.changed = !eq(x.sig, defS) ? '1' : '0';
      sigWrap.appendChild(el('div', 'clx-sub', 'Signature block'));
      sigWrap.appendChild(toggleField('Show signature / grade line on cover', function () { return x.sig.enabled; }, function (v) {
        commit(function (d) { d.sig.enabled = v; });
        rebuild();
      }, '', null, x.sig.enabled !== defS.enabled));
      if (x.sig.enabled) {
        var sLbl = el('input', 'clx-hex');
        sLbl.type = 'text'; sLbl.maxLength = 40; sLbl.value = x.sig.label || 'Signature';
        sLbl.oninput = function () { commit(function (d) { d.sig.label = sLbl.value; }, { coalesce: true }); };
        sigWrap.appendChild(rowWrap('Signature label', sLbl, { changed: x.sig.label !== defS.label }));
        var sRow = el('div', 'clx-btn-row');
        sRow.appendChild(fileBtn('Upload signature PNG', 'image/png,image/svg+xml,image/webp', function (f) {
          CFG.readImageFile(f, 500, 180, true).then(function (uri) {
            var id = CFG.assetKey('sg');
            CFG.putAsset(id, uri).then(function () {
              var oldId = getX().sig.imageId;
              commit(function (d) { d.sig.imageId = id; });
              if (oldId && oldId !== id) CFG.deleteAsset(oldId);
              rebuild();
              api.toast('Signature image added');
            });
          }).catch(function (err) { api.toast(err.message); });
        }));
        if (x.sig.imageId) {
          var srm = el('button', 'btn btn--sm danger', 'Remove');
          srm.type = 'button';
          srm.onclick = function () {
            var oldId = getX().sig.imageId;
            commit(function (d) { d.sig.imageId = null; });
            if (oldId) CFG.deleteAsset(oldId);
            rebuild();
          };
          sRow.appendChild(srm);
        }
        sigWrap.appendChild(rowWrap('Signature image', sRow, { changed: !!x.sig.imageId }));
      }
      b.appendChild(sigWrap);
    }

    /* =====================================================================
     * 9. LINES & LABELS (relocates #slotAdvCover & #slotDateFmt + LB editor)
     * ===================================================================== */
    function buildLines(b) {
      var x = getX();
      var def = CFG.defaults();
      var isLab = api.isLabMode ? api.isLabMode() : false;
      var mode = api.getMode ? api.getMode() : 'assignment';

      var advWrap = el('div', 'st-slot-box');
      advWrap.dataset.target = 'ln-adv';
      advWrap.dataset.changed = (api.isCustomMode && api.isCustomMode()) ? '1' : '0';
      attachSlot('slotAdvCover', advWrap);
      b.appendChild(advWrap);

      b.appendChild(selectField('Max extra lines (Advanced cover)', function () { return String(x.meta.maxCd); }, function (v) {
        commit(function (d) { d.meta.maxCd = v === '12' ? 12 : 8; });
        if (api.onMaxCdChange) api.onMaxCdChange();
      }, [['8', '8 lines (recommended)'], ['12', '12 lines (tighter spacing)']], 'ln-max', x.meta.maxCd !== def.meta.maxCd));

      var dfWrap = el('div', 'st-slot-box');
      dfWrap.dataset.target = 'ln-date';
      var curFmt = api.getS ? api.getS().dateFmt : 'long';
      dfWrap.dataset.changed = curFmt !== 'long' ? '1' : '0';
      attachSlot('slotDateFmt', dfWrap);
      b.appendChild(dfWrap);

      // Editable cover labels (writes LB[mode + '.' + k] with undo!)
      var lDefs = api.getLabelDefs ? api.getLabelDefs() : {};
      var lb = api.getLB ? api.getLB() : {};
      var lbWrap = el('div', 'clx-row');
      lbWrap.dataset.target = 'ln-labels';
      var anyLbDirty = false;
      var lbList = el('div', 'st-label-list');
      Object.keys(lDefs).forEach(function (k) {
        if ((k === 'perf' || k === 'group') && !isLab) return;
        var fullKey = mode + '.' + k;
        var defVal = lDefs[k];
        var hasCustom = lb[fullKey] !== undefined && lb[fullKey] !== defVal;
        if (hasCustom) anyLbDirty = true;

        var lr = el('div', 'st-label-row');
        lr.dataset.labelKey = fullKey;
        lr.dataset.changed = hasCustom ? '1' : '0';
        var top = el('div', 'clx-row-top');
        top.appendChild(el('span', 'st-lbl-name', LABEL_NAMES[k] || k));
        var inp = el('input', 'clx-hex');
        inp.type = 'text';
        inp.maxLength = 40;
        inp.placeholder = k === 'loc' ? 'Use Student location line' : defVal;
        inp.value = lb[fullKey] !== undefined ? lb[fullKey] : defVal;
        inp.setAttribute('aria-label', LABEL_NAMES[k] || k);
        inp.oninput = function () {
          pushUndo({ coalesce: true });
          if (api.setLB) api.setLB(fullKey, inp.value);
          var dirtyNow = inp.value !== defVal;
          lr.dataset.changed = dirtyNow ? '1' : '0';
        };
        if (hasCustom) {
          var rb = el('button', 'clx-mini-rs', 'Reset');
          rb.type = 'button';
          rb.onclick = function () {
            pushUndo();
            if (api.resetLB) api.resetLB(fullKey);
            rebuild();
          };
          top.appendChild(rb);
        }
        lr.append(top, inp);
        lbList.appendChild(lr);
      });
      lbWrap.dataset.changed = anyLbDirty ? '1' : '0';
      lbWrap.appendChild(el('div', 'clx-sub', 'Cover label text'));
      lbWrap.appendChild(lbList);
      lbWrap.appendChild(el('small', 'clx-help', 'Rename any heading or label printed on the cover. Changes save automatically and support Undo.'));
      b.appendChild(lbWrap);
    }

    /* =====================================================================
     * 10. FIELD STYLES (relocates #slotTsz + F11 per-field overrides)
     * ===================================================================== */
    function buildFields(b) {
      var x = getX();
      var fieldsMap = (x && x.fields) || {};
      var fs = api.getFS ? api.getFS() : {};
      var isLab = api.isLabMode ? api.isLabMode() : false;

      var tszWrap = el('div', 'st-slot-box');
      tszWrap.dataset.target = 'fl-sizes';
      tszWrap.dataset.changed = Object.keys(fs).length ? '1' : '0';
      tszWrap.appendChild(el('div', 'clx-sub', 'Text sizes (px steppers)'));
      attachSlot('slotTsz', tszWrap);
      b.appendChild(tszWrap);

      var listWrap = el('div', 'clx-row');
      listWrap.dataset.target = 'fl-styles';
      listWrap.dataset.changed = Object.keys(fieldsMap).length ? '1' : '0';
      listWrap.appendChild(el('div', 'clx-sub', 'Per-field styling & visibility'));
      var list = el('div', 'st-fs-list');

      var metaList = api.getFieldMetaList ? api.getFieldMetaList() : FALLBACK_FIELDS.map(function (it) {
        return { id: it[0], name: it[1], max: it[2], lab: it[3] };
      });

      metaList.forEach(function (fm) {
        if (fm.lab && !isLab) return;
        var fStyle = fieldsMap[fm.id] || {};
        var hasSize = fs[fm.id] != null;
        var isDirty = hasSize || !!(fStyle.color || fStyle.weight != null || fStyle.italic != null || fStyle.hidden);

        var row = el('div', 'st-fs-row');
        row.dataset.fieldId = fm.id;
        row.dataset.changed = isDirty ? '1' : '0';

        var top = el('div', 'st-fs-top');
        top.appendChild(el('span', 'clx-lbl', fm.name));
        var resetB = el('button', 'clx-mini-rs', 'Reset');
        resetB.type = 'button';
        resetB.disabled = !isDirty;
        resetB.onclick = function () {
          commit(function (d) { if (d.fields) delete d.fields[fm.id]; });
          if (api.setFieldSize) api.setFieldSize(fm.id, null);
          rebuild();
        };
        top.appendChild(resetB);
        row.appendChild(top);

        var ctrls = el('div', 'st-fs-ctrls');
        // Size input synced to D.fs[id]
        var szInp = el('input', 'clx-hex');
        szInp.type = 'number';
        szInp.min = '8';
        szInp.max = String(fm.max || 48);
        szInp.placeholder = 'Size';
        szInp.value = hasSize ? String(fs[fm.id]) : '';
        szInp.setAttribute('aria-label', fm.name + ' font size');
        szInp.onchange = function () {
          var raw = szInp.value.trim();
          var v = raw === '' ? null : Math.max(8, Math.min(fm.max || 48, Math.round(Number(raw))));
          pushUndo();
          if (api.setFieldSize) api.setFieldSize(fm.id, v);
          if (v !== null) szInp.value = String(v);
          row.dataset.changed = '1';
          resetB.disabled = false;
        };

        // Colour picker
        var col = document.createElement('input');
        col.type = 'color';
        col.value = fStyle.color || '#111111';
        col.title = fm.name + ' text colour';
        col.setAttribute('aria-label', fm.name + ' colour');
        col.oninput = function () {
          commit(function (d) {
            if (!d.fields) d.fields = {};
            d.fields[fm.id] = Object.assign({}, d.fields[fm.id], { color: col.value });
          }, { coalesce: true });
          row.dataset.changed = '1';
          resetB.disabled = false;
        };

        // Weight
        var wt = document.createElement('select');
        wt.className = 'clx-sel';
        wt.setAttribute('aria-label', fm.name + ' weight');
        [['', 'Wt: Auto'], ['400', 'Normal'], ['500', 'Medium'], ['600', 'Semi'], ['700', 'Bold'], ['800', 'Heavy']].forEach(function (o) {
          var opt = document.createElement('option');
          opt.value = o[0]; opt.textContent = o[1];
          if ((fStyle.weight == null ? '' : String(fStyle.weight)) === o[0]) opt.selected = true;
          wt.appendChild(opt);
        });
        wt.onchange = function () {
          commit(function (d) {
            if (!d.fields) d.fields = {};
            var next = Object.assign({}, d.fields[fm.id]);
            next.weight = wt.value ? Number(wt.value) : null;
            if (!next.color && next.weight == null && next.italic == null && !next.hidden) delete d.fields[fm.id];
            else d.fields[fm.id] = next;
          });
          rebuild();
        };

        // Italic
        var itSel = document.createElement('select');
        itSel.className = 'clx-sel';
        itSel.setAttribute('aria-label', fm.name + ' style');
        [['', 'Style: Auto'], ['false', 'Upright'], ['true', 'Italic']].forEach(function (o) {
          var opt = document.createElement('option');
          opt.value = o[0]; opt.textContent = o[1];
          var cur = fStyle.italic == null ? '' : String(fStyle.italic);
          if (cur === o[0]) opt.selected = true;
          itSel.appendChild(opt);
        });
        itSel.onchange = function () {
          commit(function (d) {
            if (!d.fields) d.fields = {};
            var next = Object.assign({}, d.fields[fm.id]);
            next.italic = itSel.value === '' ? null : itSel.value === 'true';
            if (!next.color && next.weight == null && next.italic == null && !next.hidden) delete d.fields[fm.id];
            else d.fields[fm.id] = next;
          });
          rebuild();
        };

        // Hide/Show toggle
        var hideBtn = el('button', 'btn btn--sm' + (fStyle.hidden ? ' danger' : ''), fStyle.hidden ? 'Hidden' : 'Visible');
        hideBtn.type = 'button';
        hideBtn.setAttribute('aria-pressed', String(!!fStyle.hidden));
        hideBtn.onclick = function () {
          commit(function (d) {
            if (!d.fields) d.fields = {};
            var next = Object.assign({}, d.fields[fm.id]);
            next.hidden = !next.hidden;
            if (!next.color && next.weight == null && next.italic == null && !next.hidden) delete d.fields[fm.id];
            else d.fields[fm.id] = next;
          });
          rebuild();
        };

        ctrls.append(szInp, col, wt, itSel, hideBtn);
        row.appendChild(ctrls);
        list.appendChild(row);
      });

      listWrap.appendChild(list);
      listWrap.appendChild(el('small', 'clx-help', 'Hidden fields are also removed cleanly during PDF, PNG, and Print export.'));
      b.appendChild(listWrap);
    }

    /* =====================================================================
     * 11. OUTPUT & PROJECT (F5, F8, F10, Diagnostics, Custom CSS)
     * ===================================================================== */
    function buildOutput(b) {
      var x = getX();
      var s = api.getS ? api.getS() : {};
      var st = s.studio || {};
      var g = st.guides || {};

      // Relocated export quality (#slotExportQual: 2x | 3x | 4x)
      var eqWrap = el('div', 'st-slot-box');
      eqWrap.dataset.target = 'out-qual';
      eqWrap.dataset.changed = (s.exportScale && s.exportScale !== 2) ? '1' : '0';
      attachSlot('slotExportQual', eqWrap);
      b.appendChild(eqWrap);

      // F10 Filename template
      var fnWrap = el('div', 'clx-row');
      fnWrap.dataset.target = 'out-name';
      var curTpl = st.filenameTpl || '{type}_{code}_{name}';
      fnWrap.dataset.changed = curTpl !== '{type}_{code}_{name}' ? '1' : '0';
      var fnInp = el('input', 'clx-hex');
      fnInp.type = 'text';
      fnInp.maxLength = 80;
      fnInp.value = curTpl;
      fnInp.placeholder = '{type}_{code}_{name}';
      fnInp.setAttribute('aria-label', 'Filename template');
      var preview = el('small', 'clx-help', 'Preview: ' + (api.previewFileBase ? api.previewFileBase(curTpl) : 'Assignment_Cover_Student') + '.pdf');
      fnInp.oninput = function () {
        var val = fnInp.value;
        if (api.setStudioPref) api.setStudioPref('filenameTpl', val);
        preview.textContent = 'Preview: ' + (api.previewFileBase ? api.previewFileBase(val) : 'Assignment_Cover_Student') + '.pdf';
        fnWrap.dataset.changed = val !== '{type}_{code}_{name}' ? '1' : '0';
      };
      var tokRow = el('div', 'clx-btn-row');
      ['{type}', '{code}', '{name}', '{id}', '{no}'].forEach(function (tok) {
        var tb = el('button', 'btn btn--sm', tok);
        tb.type = 'button';
        tb.onclick = function () {
          fnInp.value = (fnInp.value ? fnInp.value + '_' : '') + tok;
          fnInp.oninput();
        };
        tokRow.appendChild(tb);
      });
      var fnBox = el('div', 'clx-css-wrap');
      fnBox.append(fnInp, tokRow, preview);
      fnWrap.appendChild(rowWrap('Export filename template', fnBox, {
        resetLabel: 'Default',
        resetFn: function () {
          fnInp.value = '{type}_{code}_{name}';
          fnInp.oninput();
        }
      }));
      b.appendChild(fnWrap);

      // F8 Preview guides overlay
      var gdWrap = el('div', 'clx-row');
      gdWrap.dataset.target = 'out-guides';
      gdWrap.dataset.changed = (g.margin || g.center || g.grid) ? '1' : '0';
      gdWrap.appendChild(el('div', 'clx-sub', 'Preview guides (never exported)'));
      var gdGrid = el('div', 'st-scope-grid');
      [['margin', 'Safe margins'], ['center', 'Center crosshairs'], ['grid', '8px alignment grid']].forEach(function (pair) {
        gdGrid.appendChild(toggleField(pair[1], function () { return !!((api.getS().studio || {}).guides || {})[pair[0]]; }, function (v) {
          if (api.setGuide) api.setGuide(pair[0], v);
          gdWrap.dataset.changed = ((api.getS().studio || {}).guides && (api.getS().studio.guides.margin || api.getS().studio.guides.center || api.getS().studio.guides.grid)) ? '1' : '0';
        }));
      });
      gdWrap.appendChild(gdGrid);
      b.appendChild(gdWrap);

      // CoverLab v2 Student Workflows (Preflight, Department share link, Batch CSV->ZIP)
      var wfWrap = el('div', 'clx-row');
      wfWrap.dataset.target = 'out-workflows';
      wfWrap.dataset.changed = '0';
      wfWrap.appendChild(el('div', 'clx-sub', 'Checks, department link & batch'));
      var wfRow = el('div', 'clx-btn-row');
      var pfBtn = el('button', 'btn btn--sm', 'Check cover');
      pfBtn.type = 'button';
      pfBtn.onclick = function () {
        if (window.CLWorkflows && window.CLWorkflows.openPreflight) window.CLWorkflows.openPreflight();
      };
      var dlBtn = el('button', 'btn btn--sm', 'Department link');
      dlBtn.type = 'button';
      dlBtn.onclick = function () {
        if (window.CLWorkflows && window.CLWorkflows.openShareLink) window.CLWorkflows.openShareLink();
      };
      var btBtn = el('button', 'btn btn--sm', 'Batch CSV → ZIP');
      btBtn.type = 'button';
      btBtn.onclick = function () {
        if (window.CLWorkflows && window.CLWorkflows.openBatch) window.CLWorkflows.openBatch();
      };
      wfRow.append(pfBtn, dlBtn, btBtn);
      wfWrap.appendChild(wfRow);
      wfWrap.appendChild(el('small', 'clx-help', 'All checks, share links, and CSV batch exports run 100% in your browser — nothing is uploaded.'));
      b.appendChild(wfWrap);

      // F5 Full project backup / restore
      var bkWrap = el('div', 'clx-row');
      bkWrap.dataset.target = 'out-backup';
      bkWrap.dataset.changed = '0';
      bkWrap.appendChild(el('div', 'clx-sub', 'Full project backup & restore'));
      var bkRow = el('div', 'clx-btn-row');
      var exBtn = el('button', 'btn btn--sm btn--primary', 'Export project (.json)');
      exBtn.type = 'button';
      exBtn.onclick = function () {
        if (api.exportProjectJson) api.exportProjectJson();
      };
      var imBtn = fileBtn('Import project (.json)', 'application/json,.json', function (f) {
        var r = new FileReader();
        r.onload = function () {
          try {
            var parsed = api.parseImportProject ? api.parseImportProject(String(r.result || '')) : null;
            if (!parsed) throw new Error('Backup format not recognized.');
            openConfirmDialog(parsed.summary, function () {
              api.commitImportProject(parsed);
              rebuild();
            });
          } catch (err) {
            api.toast(err.message || 'Could not read project backup');
          }
        };
        r.onerror = function () { api.toast('Could not read file'); };
        r.readAsText(f);
      });
      bkRow.append(exBtn, imBtn);
      bkWrap.appendChild(bkRow);
      bkWrap.appendChild(el('small', 'clx-help', 'Includes cover text, saved courses, styles, Studio settings, custom CSS, and embedded images/fonts.'));
      b.appendChild(bkWrap);

      // Diagnostics
      var dgWrap = el('div', 'clx-row');
      dgWrap.dataset.target = 'out-diag';
      dgWrap.dataset.changed = '0';
      dgWrap.appendChild(el('div', 'clx-sub', 'Diagnostics & maintenance'));
      var diag = el('div', 'st-diag');
      var storageKb = 0;
      try { storageKb = Math.round(((localStorage.getItem('coverlab2') || '').length) / 1024); } catch (e) {}
      var assetCount = (CFG.listAssetIds && CFG.listAssetIds(x).length) || 0;
      diag.appendChild(el('span', null, 'Draft storage: ~' + storageKb + ' KB · Active embedded assets: ' + assetCount));
      var dgBtns = el('div', 'clx-btn-row');
      var rsStudio = el('button', 'btn btn--sm danger', 'Reset Studio overrides');
      rsStudio.type = 'button';
      rsStudio.onclick = function () {
        if (!CFG.hasAnyOverride(getX())) return api.toast('Already using template defaults');
        pushUndo();
        api.setX(CFG.defaults());
        rebuild();
        api.toast('Studio overrides reset', { label: 'Undo', fn: doUndo });
      };
      dgBtns.appendChild(rsStudio);
      dgWrap.append(diag, dgBtns);
      b.appendChild(dgWrap);

      // Scoped Custom CSS (collapsed by default; opens on search jump)
      var cssDet = document.createElement('details');
      cssDet.className = 'st-css-det';
      cssDet.dataset.target = 'out-css';
      cssDet.dataset.changed = x.css.custom ? '1' : '0';
      if (ctx.openCssOnJump) cssDet.open = true;
      var sum = document.createElement('summary');
      sum.textContent = 'Advanced: Scoped custom CSS';
      cssDet.appendChild(sum);

      var ta = document.createElement('textarea');
      ta.className = 'clx-css-ta';
      ta.rows = 6;
      ta.maxLength = 4000;
      ta.spellcheck = false;
      ta.placeholder = '.ttl { letter-spacing: 0.04em; }\n.dept { opacity: 0.85; }';
      ta.value = x.css.custom || '';
      var applyCss = el('button', 'btn btn--sm btn--primary', 'Apply CSS');
      applyCss.type = 'button';
      applyCss.onclick = function () {
        commit(function (d) { d.css.custom = ta.value; });
        cssDet.dataset.changed = ta.value.trim() ? '1' : '0';
        api.toast('Custom CSS applied & sanitized');
      };
      var clearCss = el('button', 'btn btn--sm', 'Clear CSS');
      clearCss.type = 'button';
      clearCss.onclick = function () {
        ta.value = '';
        commit(function (d) { d.css.custom = ''; });
        cssDet.dataset.changed = '0';
      };
      var acts = el('div', 'clx-btn-row');
      acts.append(applyCss, clearCss);
      var wrap = el('div', 'clx-css-wrap');
      wrap.append(ta, acts, el('small', 'clx-help', 'Rules are automatically scoped to .page and stripped of external URLs/@import for safe offline & PDF export.'));
      cssDet.appendChild(wrap);
      b.appendChild(cssDet);
    }

    function resetCategoryFn(catId) {
      var def = CFG.defaults();
      switch (catId) {
        case 'colors': return function (d) { d.colors = clone(def.colors); };
        case 'bg': return function (d) { d.bg = clone(def.bg); };
        case 'typography': return function (d) {
          d.type.headFont = null; d.type.bodyFont = null; d.type.monoFont = null;
          d.type.titleScale = 1; d.type.bodyScale = 1; d.type.lineHeight = null;
          d.type.letterSpacing = null; d.type.titleTransform = null; d.type.titleWeight = null;
          d.type.titleItalic = null; d.type.titleAlign = null;
        };
        case 'layout': return function (d) { d.layout = clone(def.layout); };
        case 'frame': return function (d) { d.frame = clone(def.frame); };
        case 'logo': return function (d) { d.logo = clone(def.logo); };
        case 'marks': return function (d) { d.wm = clone(def.wm); d.sig = clone(def.sig); };
        case 'lines': return function (d) {
          d.meta.maxCd = 8;
          if (api.resetAllLabelsForMode) api.resetAllLabelsForMode();
        };
        case 'fields': return function (d) {
          d.fields = {};
          if (api.resetAllFieldSizes) api.resetAllFieldSizes();
        };
        case 'output': return function (d) { d.css = clone(def.css); };
        default: return null;
      }
    }

    return {
      builders: {
        templates: buildTemplates,
        styles: buildStyles,
        colors: buildColors,
        bg: buildBg,
        typography: buildTypography,
        layout: buildLayout,
        frame: buildFrame,
        logo: buildLogo,
        marks: buildMarks,
        lines: buildLines,
        fields: buildFields,
        output: buildOutput
      },
      resetCategoryFn: resetCategoryFn
    };
  }

  /* Fallback mount if js/studio.js is absent */
  function mount(host, api) {
    if (!host || !api) return null;
    if (window.CLStudio && window.CLStudio.mount) return window.CLStudio.mount(host, api);
    var scope = { colors: true, bg: true, type: true, layout: true, frame: true, logo: true, marks: true, fields: true };
    var pack = createBuilders({
      getX: function () { return api.getX(); },
      getMeta: function () { return api.getMeta(); },
      commit: function (mutator, opts) {
        var x = clone(api.getX());
        mutator(x);
        api.setX(CFG.sanitize(x), opts);
      },
      pushUndo: function () {},
      doUndo: function () {},
      rebuild: function () { render(); },
      api: api,
      getScope: function () { return scope; },
      setScope: function (s) { scope = s; },
      attachSlot: function () {},
      openConfirmDialog: function (_s, fn) { if (fn) fn(); },
      openCssOnJump: false
    });
    function render() {
      host.textContent = '';
      CFG.SECTIONS.forEach(function (sec) {
        var det = el('details', 'card clx-sec');
        var sum = el('summary', null, sec.label);
        var body = el('div', 'clx-sec-b');
        if (pack.builders[sec.id]) pack.builders[sec.id](body);
        det.append(sum, body);
        host.appendChild(det);
      });
    }
    render();
    return { rebuild: render, updateBadges: function () {} };
  }

  window.CLDesignPanel = {
    createBuilders: createBuilders,
    getCategoryDirtyMap: getCategoryDirtyMap,
    mount: mount
  };
})();
