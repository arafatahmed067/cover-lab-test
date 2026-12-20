/* CoverLab Full Customization — Step 4 Design Panel UI
 * Progressive disclosure (Simple / Pro), instant keyword search, Undo/Redo stack,
 * collapsible sections, accessible Up/Down block reorder, IndexedDB asset uploaders,
 * curated + custom presets, JSON export/import, and share code copy/apply.
 * Mounts cleanly inside #designStudio in Step 4 (#p-design) without changing tabs/header.
 */
(function () {
  'use strict';

  var CFG = window.CLDesignConfig;
  var ENG = window.CLDesignEngine;
  var PRE = window.CLDesignPresets;

  var MAX_UNDO = 25;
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

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function mount(host, api) {
    if (!host || !api) return null;

    var undoStack = [];
    var redoStack = [];
    var lastSnap = '';
    var searchQuery = '';
    var sectionEls = {};
    var openState = { presets: true, colors: true, bg: false, type: false, layout: false, frame: false, logo: false, wm: false, css: false };

    function getX() { return api.getX(); }
    function getMeta() { return api.getMeta(); }

    function pushUndoSnapshot(beforeStr) {
      if (!beforeStr) return;
      if (undoStack.length && undoStack[undoStack.length - 1] === beforeStr) return;
      undoStack.push(beforeStr);
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      redoStack.length = 0;
      syncUndoBtns();
    }

    var commitTimer = 0;
    function commit(mutator, opts) {
      var prev = JSON.stringify(getX());
      if (!opts || !opts.coalesce) {
        pushUndoSnapshot(prev);
        lastSnap = '';
      } else {
        if (!lastSnap) lastSnap = prev;
        clearTimeout(commitTimer);
        commitTimer = setTimeout(function () {
          if (lastSnap) { pushUndoSnapshot(lastSnap); lastSnap = ''; }
        }, 450);
      }
      var x = clone(getX());
      mutator(x);
      api.setX(CFG.sanitize(x), opts);
      syncUndoBtns();
      updateBadges();
    }

    var undoBtn, redoBtn, resetAllBtn, countBadge, searchInput, simpleBtn, proBtn, statusNote;

    function syncUndoBtns() {
      if (undoBtn) undoBtn.disabled = undoStack.length === 0;
      if (redoBtn) redoBtn.disabled = redoStack.length === 0;
    }

    function doUndo() {
      if (!undoStack.length) return;
      redoStack.push(JSON.stringify(getX()));
      var prev = JSON.parse(undoStack.pop());
      api.setX(CFG.sanitize(prev));
      rebuild();
      api.toast('Undid design change');
    }

    function doRedo() {
      if (!redoStack.length) return;
      undoStack.push(JSON.stringify(getX()));
      var next = JSON.parse(redoStack.pop());
      api.setX(CFG.sanitize(next));
      rebuild();
      api.toast('Redid design change');
    }

    /* ---------- reusable field builders ---------- */
    function rowWrap(labelTxt, level, ctrl, resetFn, helpTxt) {
      var r = el('div', 'clx-row' + (level === 'pro' ? ' is-pro' : ''));
      r.dataset.level = level || 'simple';
      var top = el('div', 'clx-row-top');
      var lbl = el('span', 'clx-lbl', labelTxt);
      top.appendChild(lbl);
      if (resetFn) {
        var rb = el('button', 'clx-mini-rs', 'Auto');
        rb.type = 'button';
        rb.title = 'Reset ' + labelTxt;
        rb.onclick = resetFn;
        top.appendChild(rb);
      }
      r.appendChild(top);
      r.appendChild(ctrl);
      if (helpTxt) r.appendChild(el('small', 'clx-help', helpTxt));
      return r;
    }

    function colorField(labelTxt, level, getVal, setVal, fallbackHex, allowTrans) {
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
      return rowWrap(labelTxt, level, wrap, function () { txt.value = ''; setVal(null, false); });
    }

    function sliderField(labelTxt, level, getVal, setVal, min, max, step, unit, defLabel) {
      var wrap = el('div', 'clx-slider');
      var cur = getVal();
      var inp = document.createElement('input');
      inp.type = 'range';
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
      return rowWrap(labelTxt, level, wrap, function () {
        out.textContent = defLabel || 'Auto';
        setVal(null, false);
      });
    }

    function selectField(labelTxt, level, getVal, setVal, options) {
      var sel = document.createElement('select');
      sel.className = 'clx-sel';
      sel.setAttribute('aria-label', labelTxt);
      var cur = getVal();
      options.forEach(function (opt) {
        var o = document.createElement('option');
        o.value = opt[0];
        o.textContent = opt[1];
        if ((cur === null ? '' : String(cur)) === String(opt[0])) o.selected = true;
        sel.appendChild(o);
      });
      sel.onchange = function () { setVal(sel.value === '' ? null : sel.value); };
      return rowWrap(labelTxt, level, sel, null);
    }

    function toggleField(labelTxt, level, getVal, setVal, helpTxt) {
      var lbl = el('label', 'clx-tgl' + (level === 'pro' ? ' is-pro' : ''));
      lbl.dataset.level = level || 'simple';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!getVal();
      cb.onchange = function () { setVal(cb.checked); };
      var sp = el('span', null, labelTxt);
      lbl.append(cb, sp);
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

    function makeSection(id, title, resetFn, buildBody) {
      var det = document.createElement('details');
      det.className = 'card clx-sec';
      det.dataset.sec = id;
      det.open = !!openState[id];
      det.ontoggle = function () { openState[id] = det.open; };
      var sum = document.createElement('summary');
      sum.appendChild(el('span', null, title));
      var badge = el('small', 'clx-sec-dot', '');
      badge.hidden = true;
      sum.appendChild(badge);
      det.appendChild(sum);

      var body = el('div', 'clx-sec-b');
      buildBody(body);
      if (resetFn) {
        var rf = el('div', 'clx-sec-foot');
        var rb = el('button', 'btn btn--sm', 'Reset section');
        rb.type = 'button';
        rb.onclick = function () {
          commit(resetFn);
          rebuild();
          api.toast(title + ' reset');
        };
        rf.appendChild(rb);
        body.appendChild(rf);
      }
      det.appendChild(body);
      sectionEls[id] = { det: det, body: body, badge: badge };
      return det;
    }

    function updateBadges() {
      var x = getX();
      var def = CFG.defaults();
      var modifiedCount = 0;
      Object.keys(sectionEls).forEach(function (id) {
        if (id === 'presets') return;
        var changed = false;
        if (id === 'css') {
          changed = x.css.custom !== def.css.custom || x.meta.maxCd !== def.meta.maxCd;
        } else if (id === 'wm') {
          changed = JSON.stringify(x.wm) !== JSON.stringify(def.wm) || JSON.stringify(x.sig) !== JSON.stringify(def.sig);
        } else if (x[id] && def[id]) {
          changed = JSON.stringify(x[id]) !== JSON.stringify(def[id]);
        }
        sectionEls[id].badge.hidden = !changed;
        sectionEls[id].badge.textContent = changed ? 'Edited' : '';
        if (changed) modifiedCount++;
      });
      if (countBadge) {
        countBadge.textContent = modifiedCount ? (modifiedCount + ' customized') : 'Default style';
        countBadge.classList.toggle('is-active', modifiedCount > 0);
      }
    }

    function applyFilterAndLevel() {
      var x = getX();
      var isPro = x.meta.level === 'pro';
      host.dataset.level = x.meta.level;
      if (simpleBtn) simpleBtn.setAttribute('aria-pressed', String(!isPro));
      if (proBtn) proBtn.setAttribute('aria-pressed', String(isPro));

      var q = searchQuery.trim().toLowerCase();
      var matchedSecs = {};
      if (q) {
        CFG.SECTIONS.forEach(function (s) {
          if (s.label.toLowerCase().indexOf(q) !== -1 || s.keywords.indexOf(q) !== -1) matchedSecs[s.id] = true;
        });
        CFG.SEARCH_INDEX.forEach(function (item) {
          if (item.text.indexOf(q) !== -1) matchedSecs[item.sec] = true;
        });
      }

      Object.keys(sectionEls).forEach(function (id) {
        var det = sectionEls[id].det;
        if (!q) {
          det.hidden = false;
        } else {
          det.hidden = !matchedSecs[id];
          if (matchedSecs[id]) det.open = true;
        }
      });

      var anyVisible = !q || Object.keys(matchedSecs).length > 0;
      if (statusNote) {
        statusNote.hidden = anyVisible;
        statusNote.textContent = 'No controls match "' + searchQuery + '".';
      }
    }

    /* ---------- section builders ---------- */
    function buildPresetsSection(b) {
      var x = getX();
      b.appendChild(el('div', 'clx-sub', 'Quick styles'));
      var grid = el('div', 'clx-preset-grid');
      PRE.BUILT_IN.forEach(function (p) {
        var btn = el('button', 'clx-preset-btn', '');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(x.meta.activeStyleId === p.id));
        btn.appendChild(el('b', null, p.name));
        btn.appendChild(el('small', null, p.desc));
        btn.onclick = function () {
          var next = PRE.mergePatch(getX(), p.patch);
          next.meta.activeStyleId = p.id;
          pushUndoSnapshot(JSON.stringify(getX()));
          api.setX(next);
          rebuild();
          api.toast('Applied: ' + p.name);
        };
        grid.appendChild(btn);
      });
      b.appendChild(grid);

      // User-saved design presets
      b.appendChild(el('div', 'clx-sub', 'Your saved styles'));
      var urow = el('div', 'clx-inline-row');
      var sel = document.createElement('select');
      sel.className = 'clx-sel';
      sel.setAttribute('aria-label', 'Saved design styles');
      var userPresets = api.getUserPresets();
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
      b.appendChild(urow);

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
        pushUndoSnapshot(JSON.stringify(getX()));
        api.loadUserPreset(+sel.value);
        rebuild();
      };
      var delBtn = el('button', 'btn btn--sm danger', 'Delete');
      delBtn.type = 'button';
      delBtn.onclick = function () {
        if (!sel.value) return api.toast('Choose a saved style first');
        api.deleteUserPreset(+sel.value);
        rebuild();
      };
      uact.append(saveName, saveBtn, loadBtn, delBtn);
      b.appendChild(uact);

      // Share code & JSON import/export
      b.appendChild(el('div', 'clx-sub', 'Share or back up style'));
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
            pushUndoSnapshot(JSON.stringify(getX()));
            api.applyDecodedStyle(decoded);
            rebuild();
            api.toast('Style imported');
          }).catch(function (err) { api.toast(err.message); });
        };
        r.readAsText(f);
      });
      sRow.append(copyCode, dlJson, upJson);
      b.appendChild(sRow);

      var codeRow = el('div', 'clx-inline-row');
      var codeInp = el('input', 'clx-hex');
      codeInp.type = 'text';
      codeInp.placeholder = 'Paste CLZ1: / CLX1: share code…';
      codeInp.setAttribute('aria-label', 'Share code input');
      var applyCode = el('button', 'btn btn--sm', 'Apply code');
      applyCode.type = 'button';
      applyCode.onclick = function () {
        PRE.decodeShareCode(codeInp.value).then(function (decoded) {
          pushUndoSnapshot(JSON.stringify(getX()));
          api.applyDecodedStyle(decoded);
          codeInp.value = '';
          rebuild();
          api.toast('Share code applied');
        }).catch(function (err) { api.toast(err.message); });
      };
      codeRow.append(codeInp, applyCode);
      b.appendChild(codeRow);
      b.appendChild(el('small', 'clx-help', 'Share codes & JSON include colours, fonts, spacing, frames, and CSS (uploaded images/fonts stay local).'));
    }

    function buildColorsSection(b) {
      var x = getX();
      b.appendChild(colorField('Page background', 'simple', function () { return getX().colors.bg; }, function (v, c) { commit(function (d) { d.colors.bg = v; }, { coalesce: c }); }, '#ffffff', false));
      b.appendChild(colorField('Body text ink', 'simple', function () { return getX().colors.ink; }, function (v, c) { commit(function (d) { d.colors.ink = v; }, { coalesce: c }); }, '#111111', false));
      b.appendChild(colorField('Primary accent', 'simple', function () { return getX().colors.accent; }, function (v, c) { commit(function (d) { d.colors.accent = v; }, { coalesce: c }); }, '#1d4ed8', false));
      b.appendChild(colorField('Secondary accent', 'pro', function () { return getX().colors.accent2; }, function (v, c) { commit(function (d) { d.colors.accent2 = v; }, { coalesce: c }); }, '#6f8fcf', false));
      b.appendChild(colorField('Muted text', 'pro', function () { return getX().colors.muted; }, function (v, c) { commit(function (d) { d.colors.muted = v; }, { coalesce: c }); }, '#555555', false));
      b.appendChild(colorField('Box / card fill', 'pro', function () { return getX().colors.surface; }, function (v, c) { commit(function (d) { d.colors.surface = v; }, { coalesce: c }); }, '#f4f6fa', false));
      b.appendChild(colorField('Divider / rule line', 'pro', function () { return getX().colors.line; }, function (v, c) { commit(function (d) { d.colors.line = v; }, { coalesce: c }); }, '#cbd5e1', false));
      b.appendChild(toggleField('Auto-readable contrast (WCAG 4.5:1)', 'simple', function () { return x.colors.contrastLock; }, function (v) { commit(function (d) { d.colors.contrastLock = v; }); }));
    }

    function buildBgSection(b) {
      var x = getX();
      b.appendChild(selectField('Background style', 'simple', function () { return x.bg.mode; }, function (v) {
        commit(function (d) { d.bg.mode = v || 'solid'; });
        rebuild();
      }, [['solid', 'Solid colour'], ['linear', 'Linear gradient'], ['radial', 'Radial gradient'], ['pattern', 'Pattern overlay'], ['image', 'Background image']]));

      if (x.bg.mode === 'linear' || x.bg.mode === 'radial') {
        b.appendChild(colorField('Gradient end colour', 'simple', function () { return getX().bg.gradColor2; }, function (v, c) { commit(function (d) { d.bg.gradColor2 = v; }, { coalesce: c }); }, '#dbeafe', false));
        if (x.bg.mode === 'linear') {
          b.appendChild(sliderField('Gradient angle', 'pro', function () { return x.bg.gradAngle; }, function (v, c) { commit(function (d) { d.bg.gradAngle = v === null ? 135 : v; }, { coalesce: c }); }, 0, 360, 5, '°', '135°'));
        }
      }
      if (x.bg.mode === 'pattern') {
        b.appendChild(selectField('Pattern type', 'simple', function () { return x.bg.pattern; }, function (v) {
          commit(function (d) { d.bg.pattern = v || 'none'; });
        }, [['none', 'None'], ['dots', 'Dots'], ['grid', 'Graph grid'], ['lines', 'Ruled lines'], ['diag', 'Diagonal hatch'], ['cross', 'Plus crosses'], ['hex', 'Hexagon mesh']]));
        b.appendChild(sliderField('Pattern strength', 'pro', function () { return x.bg.patternOpacity; }, function (v, c) { commit(function (d) { d.bg.patternOpacity = v === null ? 0.12 : v; }, { coalesce: c }); }, 0.02, 0.6, 0.02, '', '0.12'));
        b.appendChild(sliderField('Pattern spacing', 'pro', function () { return x.bg.patternSize; }, function (v, c) { commit(function (d) { d.bg.patternSize = v === null ? 24 : v; }, { coalesce: c }); }, 10, 80, 2, 'px', '24px'));
      }
      if (x.bg.mode === 'image') {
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
        b.appendChild(rowWrap('Background image', 'simple', row, null, 'Stored locally in IndexedDB so it stays offline and exports cleanly.'));
        b.appendChild(selectField('Image fit', 'pro', function () { return x.bg.imageFit; }, function (v) { commit(function (d) { d.bg.imageFit = v || 'cover'; }); }, [['cover', 'Fill page (cover)'], ['contain', 'Fit inside (contain)'], ['tile', 'Repeat tile']]));
        b.appendChild(sliderField('Image opacity', 'simple', function () { return x.bg.imageOpacity; }, function (v, c) { commit(function (d) { d.bg.imageOpacity = v === null ? 0.2 : v; }, { coalesce: c }); }, 0.05, 1, 0.05, '', '0.2'));
      }
    }

    function buildTypeSection(b) {
      var x = getX();
      var fontOpts = [
        ['', 'Template default'],
        ['clean', 'Clean sans'],
        ['formal', 'Formal serif'],
        ['elegant', 'Elegant serif'],
        ['soft', 'Soft rounded'],
        ['code', 'Code monospace'],
        ['bangla', 'Bangla friendly (Noto)'],
        ['georgia', 'Georgia'],
        ['times', 'Times New Roman'],
        ['trebuchet', 'Trebuchet MS']
      ];
      x.type.customFonts.forEach(function (cf) {
        fontOpts.push(['custom:' + cf.id, 'Uploaded: ' + cf.name]);
      });

      b.appendChild(selectField('Heading font', 'simple', function () { return x.type.headFont; }, function (v) { commit(function (d) { d.type.headFont = v; }); }, fontOpts));
      b.appendChild(selectField('Body font', 'simple', function () { return x.type.bodyFont; }, function (v) { commit(function (d) { d.type.bodyFont = v; }); }, fontOpts));
      b.appendChild(selectField('Mono / code font', 'pro', function () { return x.type.monoFont; }, function (v) { commit(function (d) { d.type.monoFont = v; }); }, fontOpts));

      b.appendChild(sliderField('Title scale', 'simple', function () { return x.type.titleScale; }, function (v, c) { commit(function (d) { d.type.titleScale = v === null ? 1 : v; }, { coalesce: c }); }, 0.6, 1.6, 0.05, '×', '1×'));
      b.appendChild(sliderField('Body text scale', 'simple', function () { return x.type.bodyScale; }, function (v, c) { commit(function (d) { d.type.bodyScale = v === null ? 1 : v; }, { coalesce: c }); }, 0.75, 1.35, 0.05, '×', '1×'));
      b.appendChild(selectField('Title alignment', 'simple', function () { return x.type.titleAlign; }, function (v) { commit(function (d) { d.type.titleAlign = v; }); }, [['', 'Template default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']]));

      b.appendChild(sliderField('Line spacing', 'pro', function () { return x.type.lineHeight; }, function (v, c) { commit(function (d) { d.type.lineHeight = v; }, { coalesce: c }); }, 1.0, 2.0, 0.05, '', 'Auto'));
      b.appendChild(sliderField('Letter spacing', 'pro', function () { return x.type.letterSpacing; }, function (v, c) { commit(function (d) { d.type.letterSpacing = v; }, { coalesce: c }); }, -0.05, 0.3, 0.01, 'em', 'Auto'));
      b.appendChild(selectField('Title casing', 'pro', function () { return x.type.titleTransform; }, function (v) { commit(function (d) { d.type.titleTransform = v; }); }, [['', 'Template default'], ['none', 'As typed'], ['uppercase', 'UPPERCASE'], ['capitalize', 'Title Case']]));
      b.appendChild(sliderField('Title weight', 'pro', function () { return x.type.titleWeight; }, function (v, c) { commit(function (d) { d.type.titleWeight = v; }, { coalesce: c }); }, 400, 900, 100, '', 'Auto'));
      b.appendChild(selectField('Title italic', 'pro', function () { return x.type.titleItalic === null ? '' : String(x.type.titleItalic); }, function (v) {
        commit(function (d) { d.type.titleItalic = v === null ? null : v === 'true'; });
      }, [['', 'Template default'], ['true', 'Italic'], ['false', 'Upright (normal)']]));

      // Custom local font upload (Pro)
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
      b.appendChild(rowWrap('Custom font file', 'pro', fCtrl, null, 'For exact custom font rendering on Safari, use Print → Save as PDF. Bengali falls back cleanly.'));
    }

    function buildLayoutSection(b) {
      var x = getX();
      b.appendChild(sliderField('Top margin', 'simple', function () { return x.layout.padTop; }, function (v, c) { commit(function (d) { d.layout.padTop = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto'));
      b.appendChild(sliderField('Bottom margin', 'simple', function () { return x.layout.padBottom; }, function (v, c) { commit(function (d) { d.layout.padBottom = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto'));
      b.appendChild(sliderField('Left margin', 'pro', function () { return x.layout.padLeft; }, function (v, c) { commit(function (d) { d.layout.padLeft = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto'));
      b.appendChild(sliderField('Right margin', 'pro', function () { return x.layout.padRight; }, function (v, c) { commit(function (d) { d.layout.padRight = v; }, { coalesce: c }); }, 16, 120, 2, 'px', 'Auto'));
      b.appendChild(sliderField('Section spacing', 'simple', function () { return x.layout.gapScale; }, function (v, c) { commit(function (d) { d.layout.gapScale = v === null ? 1 : v; }, { coalesce: c }); }, 0.5, 1.6, 0.05, '×', '1×'));
      b.appendChild(sliderField('Card corner radius', 'simple', function () { return x.layout.cardRadius; }, function (v, c) { commit(function (d) { d.layout.cardRadius = v; }, { coalesce: c }); }, 0, 40, 1, 'px', 'Auto'));
      b.appendChild(selectField('Content alignment', 'pro', function () { return x.layout.align; }, function (v) { commit(function (d) { d.layout.align = v; }); }, [['', 'Template default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']]));
      b.appendChild(selectField('Faculty & student layout', 'pro', function () { return x.layout.peopleCols; }, function (v) { commit(function (d) { d.layout.peopleCols = v; }); }, [['', 'Template default'], ['row', 'Side by side'], ['stack', 'Stacked vertically'], ['reverse', 'Swap left / right']]));

      // Accessible Up/Down section order (works reliably on touch + keyboard)
      var orderList = x.layout.blockOrder ? x.layout.blockOrder.slice() : CFG.SECTION_ROLES.slice();
      var ordWrap = el('div', 'clx-order');
      orderList.forEach(function (role, idx) {
        var r = el('div', 'clx-ord-item');
        r.appendChild(el('span', null, ROLE_LABELS[role] || role));
        var up = el('button', 'btn btn--sm', '↑');
        up.type = 'button'; up.disabled = idx === 0;
        up.setAttribute('aria-label', 'Move ' + ROLE_LABELS[role] + ' up');
        up.onclick = function () {
          var next = orderList.slice();
          var tmp = next[idx - 1]; next[idx - 1] = next[idx]; next[idx] = tmp;
          commit(function (d) { d.layout.blockOrder = next; });
          rebuild();
        };
        var dn = el('button', 'btn btn--sm', '↓');
        dn.type = 'button'; dn.disabled = idx === orderList.length - 1;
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
      b.appendChild(rowWrap('Section order', 'pro', ordWrap, function () {
        commit(function (d) { d.layout.blockOrder = null; });
        rebuild();
      }, 'Works on vertical layouts; use arrows to reorder cleanly on phones and desktop.'));

      // Show / hide toggle chips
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
      b.appendChild(rowWrap('Show / hide sections', 'simple', chipBox, function () {
        commit(function (d) { d.layout.hidden = []; });
        rebuild();
      }, 'Click any section to hide or show it on the cover.'));
    }

    function buildFrameSection(b) {
      var x = getX();
      b.appendChild(selectField('Page frame', 'simple', function () { return x.frame.style; }, function (v) {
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
      ]));
      if (x.frame.style !== 'template' && x.frame.style !== 'none') {
        b.appendChild(sliderField('Frame thickness', 'simple', function () { return x.frame.width; }, function (v, c) { commit(function (d) { d.frame.width = v === null ? 2 : v; }, { coalesce: c }); }, 1, 14, 1, 'px', '2px'));
        b.appendChild(colorField('Frame colour', 'simple', function () { return getX().frame.color; }, function (v, c) { commit(function (d) { d.frame.color = v; }, { coalesce: c }); }, '#1d4ed8', false));
        b.appendChild(sliderField('Frame inset', 'pro', function () { return x.frame.inset; }, function (v, c) { commit(function (d) { d.frame.inset = v === null ? 28 : v; }, { coalesce: c }); }, 8, 64, 2, 'px', '28px'));
        b.appendChild(sliderField('Frame corner radius', 'pro', function () { return x.frame.radius; }, function (v, c) { commit(function (d) { d.frame.radius = v === null ? 0 : v; }, { coalesce: c }); }, 0, 40, 2, 'px', '0px'));
      }
      b.appendChild(sliderField('Template artwork opacity', 'simple', function () { return x.frame.artOpacity; }, function (v, c) { commit(function (d) { d.frame.artOpacity = v === null ? 1 : v; }, { coalesce: c }); }, 0, 1, 0.05, '', '1'));
    }

    function buildLogoSection(b) {
      var x = getX();
      b.appendChild(sliderField('Logo size (height)', 'simple', function () { return x.logo.height; }, function (v, c) { commit(function (d) { d.logo.height = v; }, { coalesce: c }); }, 36, 180, 2, 'px', 'Auto'));
      b.appendChild(selectField('Logo alignment', 'simple', function () { return x.logo.align; }, function (v) { commit(function (d) { d.logo.align = v; }); }, [['', 'Template default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']]));
      b.appendChild(selectField('Logo plate shape', 'pro', function () { return x.logo.shape; }, function (v) { commit(function (d) { d.logo.shape = v || 'none'; }); }, [['none', 'None'], ['rounded', 'Rounded box'], ['circle', 'Circle'], ['badge', 'Bordered badge']]));
      b.appendChild(colorField('Logo plate fill', 'simple', function () { return getX().logo.bg; }, function (v, c) { commit(function (d) { d.logo.bg = v; }, { coalesce: c }); }, '#ffffff', true));
      b.appendChild(sliderField('Logo padding', 'pro', function () { return x.logo.pad; }, function (v, c) { commit(function (d) { d.logo.pad = v; }, { coalesce: c }); }, 0, 24, 1, 'px', 'Auto'));
      b.appendChild(toggleField('Monochrome (grayscale) logo for B&W printing', 'pro', function () { return x.logo.grayscale; }, function (v) { commit(function (d) { d.logo.grayscale = v; }); }));
    }

    function buildWmSection(b) {
      var x = getX();
      b.appendChild(selectField('Watermark', 'simple', function () { return x.wm.mode; }, function (v) {
        commit(function (d) { d.wm.mode = v || 'none'; });
        rebuild();
      }, [['none', 'Off'], ['text', 'Custom text'], ['logo', 'University logo'], ['image', 'Uploaded image']]));

      if (x.wm.mode === 'text') {
        var inp = el('input', 'clx-hex');
        inp.type = 'text'; inp.maxLength = 40; inp.placeholder = 'e.g. DRAFT or CSE';
        inp.value = x.wm.text || '';
        inp.oninput = function () { commit(function (d) { d.wm.text = inp.value; }, { coalesce: true }); };
        b.appendChild(rowWrap('Watermark text', 'simple', inp, null));
        b.appendChild(toggleField('Repeat watermark across page', 'pro', function () { return x.wm.repeat; }, function (v) { commit(function (d) { d.wm.repeat = v; }); }));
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
        b.appendChild(rowWrap('Watermark image', 'simple', wRow, null));
      }
      if (x.wm.mode !== 'none') {
        b.appendChild(sliderField('Watermark opacity', 'simple', function () { return x.wm.opacity; }, function (v, c) { commit(function (d) { d.wm.opacity = v === null ? 0.08 : v; }, { coalesce: c }); }, 0.02, 0.35, 0.01, '', '0.08'));
        b.appendChild(sliderField('Watermark angle', 'pro', function () { return x.wm.angle; }, function (v, c) { commit(function (d) { d.wm.angle = v === null ? -30 : v; }, { coalesce: c }); }, -90, 90, 5, '°', '-30°'));
        b.appendChild(sliderField('Watermark size', 'pro', function () { return x.wm.size; }, function (v, c) { commit(function (d) { d.wm.size = v === null ? 96 : v; }, { coalesce: c }); }, 32, 220, 4, '', '96'));
      }

      // Signature / Remarks block (Pro)
      b.appendChild(el('div', 'clx-sub is-pro', 'Signature block'));
      b.appendChild(toggleField('Show signature / grade line on cover', 'pro', function () { return x.sig.enabled; }, function (v) {
        commit(function (d) { d.sig.enabled = v; });
        rebuild();
      }));
      if (x.sig.enabled) {
        var sLbl = el('input', 'clx-hex');
        sLbl.type = 'text'; sLbl.maxLength = 40; sLbl.value = x.sig.label || 'Signature';
        sLbl.oninput = function () { commit(function (d) { d.sig.label = sLbl.value; }, { coalesce: true }); };
        b.appendChild(rowWrap('Signature label', 'pro', sLbl, null));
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
        b.appendChild(rowWrap('Signature image', 'pro', sRow, null));
      }
    }

    function buildCssSection(b) {
      var x = getX();
      b.appendChild(selectField('Max extra lines (Advanced cover)', 'pro', function () { return String(x.meta.maxCd); }, function (v) {
        commit(function (d) { d.meta.maxCd = v === '12' ? 12 : 8; });
        api.onMaxCdChange && api.onMaxCdChange();
      }, [['8', '8 lines (recommended)'], ['12', '12 lines (tighter spacing)']]));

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
        api.toast('Custom CSS applied & sanitized');
      };
      var clearCss = el('button', 'btn btn--sm', 'Clear CSS');
      clearCss.type = 'button';
      clearCss.onclick = function () {
        ta.value = '';
        commit(function (d) { d.css.custom = ''; });
      };
      var acts = el('div', 'clx-btn-row');
      acts.append(applyCss, clearCss);
      var wrap = el('div', 'clx-css-wrap');
      wrap.append(ta, acts);
      b.appendChild(rowWrap('Scoped custom CSS', 'pro', wrap, null, 'Rules are automatically scoped to .page and stripped of external URLs/@import for safe offline & PDF export.'));
    }

    function rebuild() {
      var prevFocusId = document.activeElement && document.activeElement.id;
      host.textContent = '';
      sectionEls = {};

      // Top studio bar (title, count, Simple/Pro, search, Undo/Redo, Reset)
      var head = el('div', 'clx-head');
      var hTop = el('div', 'clx-head-top');
      var hTitle = el('div', 'clx-title');
      hTitle.appendChild(el('h2', 'sec', 'Customize design'));
      countBadge = el('span', 'clx-badge', 'Default style');
      hTitle.appendChild(countBadge);
      hTop.appendChild(hTitle);

      var seg = el('div', 'clx-lvl');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', 'Control level');
      simpleBtn = el('button', 'clx-lvl-b', 'Simple');
      simpleBtn.type = 'button';
      simpleBtn.onclick = function () {
        commit(function (d) { d.meta.level = 'simple'; }, { silentUndo: true });
        applyFilterAndLevel();
      };
      proBtn = el('button', 'clx-lvl-b', 'Pro');
      proBtn.type = 'button';
      proBtn.onclick = function () {
        commit(function (d) { d.meta.level = 'pro'; }, { silentUndo: true });
        applyFilterAndLevel();
      };
      seg.append(simpleBtn, proBtn);
      hTop.appendChild(seg);
      head.appendChild(hTop);

      var tools = el('div', 'clx-tools');
      searchInput = el('input', 'clx-search');
      searchInput.id = 'clxSearch';
      searchInput.type = 'search';
      searchInput.placeholder = 'Search controls (margin, watermark, font…)';
      searchInput.value = searchQuery;
      searchInput.setAttribute('aria-label', 'Search customization controls');
      searchInput.oninput = function () {
        searchQuery = searchInput.value;
        applyFilterAndLevel();
      };
      undoBtn = el('button', 'btn btn--sm', 'Undo');
      undoBtn.type = 'button'; undoBtn.onclick = doUndo;
      redoBtn = el('button', 'btn btn--sm', 'Redo');
      redoBtn.type = 'button'; redoBtn.onclick = doRedo;
      resetAllBtn = el('button', 'btn btn--sm danger', 'Reset');
      resetAllBtn.type = 'button';
      resetAllBtn.title = 'Reset all custom design overrides to template defaults';
      resetAllBtn.onclick = function () {
        if (!CFG.hasAnyOverride(getX())) return api.toast('Already using template defaults');
        pushUndoSnapshot(JSON.stringify(getX()));
        var next = CFG.defaults();
        next.meta.level = getX().meta.level;
        api.setX(next);
        rebuild();
        api.toast('Design overrides reset', { label: 'Undo', fn: doUndo });
      };
      tools.append(searchInput, undoBtn, redoBtn, resetAllBtn);
      head.appendChild(tools);
      host.appendChild(head);

      statusNote = el('p', 'clx-empty', '');
      statusNote.hidden = true;
      host.appendChild(statusNote);

      // Build all 9 sections
      host.appendChild(makeSection('presets', 'Style presets & sharing', null, buildPresetsSection));
      host.appendChild(makeSection('colors', 'Colours & surfaces', function (d) { d.colors = CFG.defaults().colors; }, buildColorsSection));
      host.appendChild(makeSection('bg', 'Background & patterns', function (d) { d.bg = CFG.defaults().bg; }, buildBgSection));
      host.appendChild(makeSection('type', 'Typography & fonts', function (d) {
        d.type.headFont = null; d.type.bodyFont = null; d.type.monoFont = null;
        d.type.titleScale = 1; d.type.bodyScale = 1; d.type.lineHeight = null;
        d.type.letterSpacing = null; d.type.titleTransform = null; d.type.titleWeight = null;
        d.type.titleItalic = null; d.type.titleAlign = null;
      }, buildTypeSection));
      host.appendChild(makeSection('layout', 'Layout, spacing & order', function (d) { d.layout = CFG.defaults().layout; }, buildLayoutSection));
      host.appendChild(makeSection('frame', 'Borders & frames', function (d) { d.frame = CFG.defaults().frame; }, buildFrameSection));
      host.appendChild(makeSection('logo', 'Logo & branding', function (d) { d.logo = CFG.defaults().logo; }, buildLogoSection));
      host.appendChild(makeSection('wm', 'Watermark & signature', function (d) { d.wm = CFG.defaults().wm; d.sig = CFG.defaults().sig; }, buildWmSection));
      host.appendChild(makeSection('css', 'Extra lines & custom CSS', function (d) { d.css = CFG.defaults().css; d.meta.maxCd = 8; }, buildCssSection));

      syncUndoBtns();
      updateBadges();
      applyFilterAndLevel();

      if (prevFocusId === 'clxSearch' && searchInput) searchInput.focus();
    }

    rebuild();
    return { rebuild: rebuild, updateBadges: updateBadges };
  }

  window.CLDesignPanel = { mount: mount };
})();
