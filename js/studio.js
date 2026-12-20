/* CoverLab Studio Shell (5th tab: #p-studio)
 * Manages the 4-group / 11-category rail, header toolbar (Search · Undo · Redo · Changed only ·
 * Compare · Inspect · Reset all), 25-step {X, LB} Undo/Redo stack, F1 Changed-only filtering,
 * F2 hold-to-compare, F6 Inspect cover-to-control jump, F7 Keyboard shortcuts + '?' dialog,
 * F5 project import confirmation dialog, and safe DOM slot relocation.
 */
(function () {
  'use strict';

  var CFG = window.CLDesignConfig;
  var MAX_UNDO = 25;

  var ICONS = {
    styles: '<path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>',
    colors: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>',
    bg: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/>',
    typography: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
    frame: '<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
    logo: '<circle cx="12" cy="12" r="8"/><path d="M9 12l2 2 4-4"/>',
    marks: '<path d="M4 20h16M7 16l5-11 5 11M9.2 12h5.6"/>',
    lines: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    fields: '<path d="M4 7h10M4 12h16M4 17h12"/><circle cx="18" cy="7" r="2"/>',
    output: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'
  };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function svgIcon(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function mount(host, api) {
    if (!host || !api || !window.CLDesignPanel) return null;

    var slotVault = document.getElementById('studioSlots');
    var slotIds = ['slotAdvCover', 'slotDateFmt', 'slotTsz', 'slotExportQual'];

    var undoStack = [];
    var redoStack = [];
    var lastSnap = '';
    var commitTimer = 0;

    var studioState = (api.getS && api.getS().studio) || {};
    var activeCat = studioState.cat || 'styles';
    if (!CFG.SECTIONS.some(function (s) { return s.id === activeCat; })) activeCat = 'styles';
    var changedOnly = !!studioState.changedOnly;
    var searchQuery = '';
    var compareHeld = false;
    var inspectActive = false;
    var applyScope = { colors: true, bg: true, type: true, layout: true, frame: true, logo: true, marks: true, fields: true };
    var openCssOnJump = false;

    /* Snapshot helpers ({ X, LB }) for unified Undo/Redo */
    function takeSnap() {
      return JSON.stringify({
        X: api.getX(),
        LB: api.getLB ? clone(api.getLB()) : {}
      });
    }
    function applySnap(str) {
      var parsed = JSON.parse(str);
      if (api.restoreUndoState) {
        api.restoreUndoState(CFG.sanitize(parsed.X), parsed.LB || {});
      } else {
        api.setX(CFG.sanitize(parsed.X));
      }
    }
    function pushUndoSnapshot(beforeStr) {
      if (!beforeStr) return;
      if (undoStack.length && undoStack[undoStack.length - 1] === beforeStr) return;
      undoStack.push(beforeStr);
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      redoStack.length = 0;
      syncUndoBtns();
    }
    function pushUndo(opts) {
      var prev = takeSnap();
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
    }
    function commit(mutator, opts) {
      if (compareHeld) return; // Never mutate X during Compare hold
      pushUndo(opts);
      var x = clone(api.getX());
      mutator(x);
      api.setX(CFG.sanitize(x), opts);
      syncUndoBtns();
      updateRailDots();
    }
    function doUndo() {
      if (!undoStack.length) return;
      redoStack.push(takeSnap());
      applySnap(undoStack.pop());
      rebuildPane();
      updateRailDots();
      syncUndoBtns();
      api.toast('Undid Studio change');
    }
    function doRedo() {
      if (!redoStack.length) return;
      undoStack.push(takeSnap());
      applySnap(redoStack.pop());
      rebuildPane();
      updateRailDots();
      syncUndoBtns();
      api.toast('Redid Studio change');
    }

    /* Slot parking so live DOM elements (#customToggle, #dateFmt, #tszBody, #exportQual) never lose listeners */
    function parkSlots() {
      if (!slotVault) return;
      slotIds.forEach(function (id) {
        var node = document.getElementById(id);
        if (node && node.parentNode !== slotVault) slotVault.appendChild(node);
      });
    }
    function attachSlot(id, targetEl) {
      var node = document.getElementById(id);
      if (node && targetEl) targetEl.appendChild(node);
    }

    /* Dialogs (Shortcuts '?' & Project Import Confirm) */
    var shortcutDlg = null;
    var confirmDlg = null;
    function ensureShortcutDlg() {
      if (shortcutDlg) return shortcutDlg;
      shortcutDlg = el('dialog', 'st-dlg');
      shortcutDlg.id = 'stShortcutsDlg';
      shortcutDlg.setAttribute('aria-labelledby', 'stShortcutsTitle');
      var inner = el('div', 'dlg-in');
      var h = el('div', 'dlg-h');
      var t = el('h2', null, 'Studio keyboard shortcuts');
      t.id = 'stShortcutsTitle';
      var close = el('button', 'btn btn--icon', '✕');
      close.type = 'button';
      close.setAttribute('aria-label', 'Close shortcuts');
      close.onclick = function () { shortcutDlg.close(); };
      h.append(t, close);
      var ul = el('ul', 'st-sc-list');
      [
        ['Undo Studio change', 'Ctrl / Cmd + Z'],
        ['Redo Studio change', 'Ctrl + Y or Shift + Z'],
        ['Focus Studio search', 'Ctrl / Cmd + K or /'],
        ['Previous / next category', 'Alt + ↑ / ↓'],
        ['Toggle Inspect mode', 'I'],
        ['Hold to compare default', 'C'],
        ['Open this dialog', '?'],
        ['Close dialog / exit Inspect', 'Esc']
      ].forEach(function (pair) {
        var li = el('li');
        li.appendChild(el('span', null, pair[0]));
        li.appendChild(el('kbd', null, pair[1]));
        ul.appendChild(li);
      });
      var foot = el('p', 'clx-help', 'Shortcuts are active only when the Studio tab is open and you are not typing inside an input.');
      inner.append(h, ul, foot);
      shortcutDlg.appendChild(inner);
      document.body.appendChild(shortcutDlg);
      return shortcutDlg;
    }

    function openConfirmDialog(summary, onConfirm) {
      if (!confirmDlg) {
        confirmDlg = el('dialog', 'st-dlg');
        confirmDlg.id = 'stImportDlg';
        confirmDlg.setAttribute('aria-labelledby', 'stImportTitle');
        document.body.appendChild(confirmDlg);
      }
      confirmDlg.textContent = '';
      var inner = el('div', 'dlg-in');
      var h = el('div', 'dlg-h');
      var t = el('h2', null, 'Restore project backup?');
      t.id = 'stImportTitle';
      var xBtn = el('button', 'btn btn--icon', '✕');
      xBtn.type = 'button';
      xBtn.setAttribute('aria-label', 'Cancel import');
      xBtn.onclick = function () { confirmDlg.close(); };
      h.append(t, xBtn);
      var sum = el('div', 'st-dlg-summary');
      sum.appendChild(el('span', null, 'Cover text & mode: ' + summary.modeLabel));
      sum.appendChild(el('span', null, 'Saved courses: ' + summary.coursesCount));
      sum.appendChild(el('span', null, 'Saved styles: ' + summary.stylesCount));
      sum.appendChild(el('span', null, 'Embedded images/fonts: ' + summary.assetsCount));
      sum.appendChild(el('span', null, 'You can undo this import right afterward from the toast.'));
      var foot = el('div', 'st-dlg-foot');
      var cancel = el('button', 'btn btn--sm', 'Cancel');
      cancel.type = 'button';
      cancel.onclick = function () { confirmDlg.close(); };
      var ok = el('button', 'btn btn--sm btn--primary', 'Restore backup');
      ok.type = 'button';
      ok.onclick = function () {
        confirmDlg.close();
        onConfirm();
      };
      foot.append(cancel, ok);
      inner.append(h, sum, foot);
      confirmDlg.appendChild(inner);
      if (confirmDlg.showModal) confirmDlg.showModal();
      else confirmDlg.open = true;
    }

    /* Builders context */
    var builderPack = window.CLDesignPanel.createBuilders({
      getX: function () { return api.getX(); },
      getMeta: function () { return api.getMeta(); },
      commit: commit,
      pushUndo: pushUndo,
      doUndo: doUndo,
      rebuild: function () { rebuildPane(); updateRailDots(); },
      api: api,
      getScope: function () { return applyScope; },
      setScope: function (s) { applyScope = s; },
      attachSlot: attachSlot,
      openConfirmDialog: openConfirmDialog,
      get openCssOnJump() { return openCssOnJump; }
    });

    /* Build static shell */
    host.textContent = '';
    var introBar = el('div', 'st-intro');
    introBar.hidden = !!(api.getS && api.getS().studio && api.getS().studio.introDismissed);
    introBar.appendChild(el('span', null, 'Studio gives you full control. Nothing changes until you change it.'));
    var introClose = el('button', 'btn btn--sm', 'Got it');
    introClose.type = 'button';
    introClose.onclick = function () {
      introBar.hidden = true;
      if (api.setStudioPref) api.setStudioPref('introDismissed', true);
    };
    introBar.appendChild(introClose);
    host.appendChild(introBar);

    var head = el('div', 'st-head');
    var hTop = el('div', 'st-head-top');
    var searchInp = el('input', 'clx-search');
    searchInp.id = 'clxSearch';
    searchInp.type = 'search';
    searchInp.placeholder = 'Search Studio (extra lines, date, css…)';
    searchInp.setAttribute('aria-label', 'Search Studio controls');
    hTop.appendChild(searchInp);

    var acts = el('div', 'st-actions');
    var undoBtn = el('button', 'btn btn--sm', 'Undo');
    undoBtn.type = 'button'; undoBtn.title = 'Undo (Ctrl+Z)'; undoBtn.onclick = doUndo;
    var redoBtn = el('button', 'btn btn--sm', 'Redo');
    redoBtn.type = 'button'; redoBtn.title = 'Redo (Ctrl+Y)'; redoBtn.onclick = doRedo;
    var changedBtn = el('button', 'btn btn--sm', 'Changed only');
    changedBtn.type = 'button'; changedBtn.setAttribute('aria-pressed', String(changedOnly));
    var compareBtn = el('button', 'btn btn--sm st-compare', 'Compare');
    compareBtn.type = 'button'; compareBtn.title = 'Hold to preview default cover (C)';
    var inspectBtn = el('button', 'btn btn--sm', 'Inspect');
    inspectBtn.type = 'button'; inspectBtn.title = 'Click cover element to jump to control (I)';
    inspectBtn.setAttribute('aria-pressed', 'false');
    var helpKeyBtn = el('button', 'btn btn--sm', '?');
    helpKeyBtn.type = 'button'; helpKeyBtn.title = 'Keyboard shortcuts (?)';
    helpKeyBtn.setAttribute('aria-label', 'Keyboard shortcuts');
    helpKeyBtn.onclick = function () {
      var d = ensureShortcutDlg();
      if (d.showModal) d.showModal();
      else d.open = true;
    };
    var resetAllBtn = el('button', 'btn btn--sm danger', 'Reset all');
    resetAllBtn.type = 'button';
    resetAllBtn.onclick = function () {
      if (!CFG.hasAnyOverride(api.getX())) return api.toast('Already using template defaults');
      pushUndo();
      api.setX(CFG.defaults());
      rebuildPane();
      updateRailDots();
      api.toast('Studio overrides reset', { label: 'Undo', fn: doUndo });
    };
    acts.append(undoBtn, redoBtn, changedBtn, compareBtn, inspectBtn, helpKeyBtn, resetAllBtn);
    hTop.appendChild(acts);
    head.appendChild(hTop);

    var searchHits = el('div', 'st-search-hits');
    searchHits.hidden = true;
    searchHits.setAttribute('aria-live', 'polite');
    head.appendChild(searchHits);

    var metaBar = el('div', 'st-meta-bar');
    var statusTxt = el('span', null, 'Default style');
    var comparePill = el('span', 'st-compare-pill', 'Comparing with default');
    comparePill.hidden = true;
    metaBar.append(statusTxt, comparePill);
    head.appendChild(metaBar);
    host.appendChild(head);

    var body = el('div', 'st-body');
    var rail = el('div', 'st-rail');
    rail.setAttribute('role', 'tablist');
    rail.setAttribute('aria-orientation', 'vertical');
    rail.setAttribute('aria-label', 'Studio categories');
    var pane = el('div', 'st-pane');
    pane.setAttribute('role', 'tabpanel');
    body.append(rail, pane);
    host.appendChild(body);

    var railBtns = {};
    CFG.GROUPS.forEach(function (g) {
      var gl = el('div', 'st-group-lbl', g.label);
      rail.appendChild(gl);
      CFG.SECTIONS.filter(function (s) { return s.group === g.id; }).forEach(function (sec) {
        var btn = el('button', 'st-rail-btn');
        btn.type = 'button';
        btn.id = 'st-tab-' + sec.id;
        btn.dataset.cat = sec.id;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(sec.id === activeCat));
        btn.tabIndex = sec.id === activeCat ? 0 : -1;
        btn.appendChild(svgIcon(sec.id));
        btn.appendChild(el('span', null, sec.label));
        var dot = el('span', 'st-rail-dot');
        dot.hidden = true;
        btn.appendChild(dot);
        btn.onclick = function () { selectCategory(sec.id); };
        btn.onkeydown = function (e) {
          var ids = CFG.SECTIONS.map(function (it) { return it.id; });
          var idx = ids.indexOf(sec.id);
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            var nxt = ids[(idx + 1) % ids.length];
            selectCategory(nxt, true);
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            var prv = ids[(idx - 1 + ids.length) % ids.length];
            selectCategory(prv, true);
          }
        };
        rail.appendChild(btn);
        railBtns[sec.id] = { btn: btn, dot: dot, sec: sec };
      });
    });

    function syncUndoBtns() {
      undoBtn.disabled = undoStack.length === 0;
      redoBtn.disabled = redoStack.length === 0;
    }

    function updateRailDots() {
      var x = api.getX();
      var lb = api.getLB ? api.getLB() : {};
      var dirtyMap = window.CLDesignPanel.getCategoryDirtyMap(x, lb, api);
      var count = 0;
      CFG.SECTIONS.forEach(function (sec) {
        var isDirty = !!dirtyMap[sec.id];
        var entry = railBtns[sec.id];
        if (!entry) return;
        entry.dot.hidden = !isDirty;
        if (isDirty) count++;
        if (changedOnly) {
          entry.btn.hidden = !isDirty;
        } else {
          entry.btn.hidden = false;
        }
      });
      statusTxt.textContent = count ? (count + (count === 1 ? ' category edited' : ' categories edited')) : 'Default style';
    }

    function selectCategory(catId, focusBtn, jumpTarget) {
      if (!railBtns[catId]) catId = 'styles';
      activeCat = catId;
      if (api.setStudioPref) api.setStudioPref('cat', catId);
      if (api.track) api.track('studio_category_opened', { editor_step: catId }, 'st_cat:' + catId, 4000);
      CFG.SECTIONS.forEach(function (sec) {
        var on = sec.id === activeCat;
        var b = railBtns[sec.id].btn;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focusBtn) b.focus();
      });
      if (jumpTarget === 'custom-css') openCssOnJump = true;
      rebuildPane();
      openCssOnJump = false;
      if (jumpTarget) flashTarget(jumpTarget);
    }

    function flashTarget(target) {
      requestAnimationFrame(function () {
        var elT = pane.querySelector('[data-target="' + target + '"]') ||
          pane.querySelector('[data-field-id="' + target + '"]') ||
          pane.querySelector('[data-label-key="' + target + '"]') ||
          pane.querySelector('#' + target);
        if (!elT) return;
        if (elT.tagName === 'DETAILS') elT.open = true;
        elT.scrollIntoView({ block: 'center', behavior: 'smooth' });
        elT.classList.remove('st-flash');
        void elT.offsetWidth;
        elT.classList.add('st-flash');
      });
    }

    function applyChangedOnlyFilter(container) {
      if (!changedOnly) return true;
      var rows = container.querySelectorAll('[data-changed]');
      var visible = 0;
      rows.forEach(function (r) {
        if (r.parentElement === container || r.classList.contains('clx-row') || r.classList.contains('st-fs-row') || r.classList.contains('st-label-row')) {
          var isCh = r.dataset.changed === '1';
          r.classList.toggle('st-unchanged', !isCh);
          if (isCh) visible++;
        }
      });
      return visible > 0;
    }

    function rebuildPane() {
      parkSlots();
      pane.textContent = '';
      var sec = CFG.SECTIONS.filter(function (s) { return s.id === activeCat; })[0] || CFG.SECTIONS[0];
      pane.setAttribute('aria-labelledby', 'st-tab-' + sec.id);

      var pHead = el('div', 'st-pane-head');
      var hText = el('div');
      hText.appendChild(el('h2', null, sec.label));
      hText.appendChild(el('p', null, sec.desc));
      pHead.appendChild(hText);

      var resetFn = builderPack.resetCategoryFn(sec.id);
      if (resetFn) {
        var rb = el('button', 'btn btn--sm', 'Reset this category');
        rb.type = 'button';
        rb.onclick = function () {
          commit(resetFn);
          rebuildPane();
          updateRailDots();
          api.toast(sec.label + ' reset');
        };
        pHead.appendChild(rb);
      }
      pane.appendChild(pHead);

      var pBody = el('div', 'st-pane-body');
      var fn = builderPack.builders[sec.id];
      if (fn) fn(pBody);

      if (changedOnly) {
        var hasAny = applyChangedOnlyFilter(pBody);
        if (!hasAny) {
          pBody.appendChild(el('p', 'clx-empty', 'Nothing changed yet.'));
        }
      }
      pane.appendChild(pBody);
      if (api.syncSteppers) api.syncSteppers();
      if (api.renderCards) api.renderCards();
    }

    /* F1 Changed-only toggle */
    changedBtn.onclick = function () {
      changedOnly = !changedOnly;
      changedBtn.setAttribute('aria-pressed', String(changedOnly));
      if (api.setStudioPref) api.setStudioPref('changedOnly', changedOnly);
      updateRailDots();
      if (changedOnly) {
        var dirtyMap = window.CLDesignPanel.getCategoryDirtyMap(api.getX(), api.getLB ? api.getLB() : {}, api);
        if (!dirtyMap[activeCat]) {
          var firstDirty = CFG.SECTIONS.find(function (s) { return dirtyMap[s.id]; });
          if (firstDirty) { selectCategory(firstDirty.id); return; }
        }
      }
      rebuildPane();
    };

    /* Search across all 11 categories (case-insensitive, matches any word) */
    function runSearch() {
      var q = searchInp.value.trim().toLowerCase();
      searchQuery = q;
      searchHits.textContent = '';
      if (!q) { searchHits.hidden = true; return; }
      var words = q.split(/\s+/).filter(Boolean);
      var hits = [];
      var seenKey = {};
      CFG.SEARCH_INDEX.forEach(function (item) {
        var hay = item.text.toLowerCase();
        var ok = words.every(function (w) { return hay.indexOf(w) !== -1; });
        if (!ok) {
          ok = words.some(function (w) { return hay.indexOf(w) !== -1; });
        }
        if (ok) {
          var key = item.sec + ':' + (item.target || '');
          if (!seenKey[key]) { seenKey[key] = 1; hits.push(item); }
        }
      });
      CFG.SECTIONS.forEach(function (s) {
        var hay = (s.label + ' ' + s.keywords).toLowerCase();
        if (words.some(function (w) { return hay.indexOf(w) !== -1; })) {
          var key = s.id + ':';
          if (!seenKey[key] && !hits.some(function (h) { return h.sec === s.id; })) {
            seenKey[key] = 1;
            hits.push({ sec: s.id, text: s.label, target: '' });
          }
        }
      });
      searchHits.hidden = false;
      if (!hits.length) {
        searchHits.appendChild(el('span', 'clx-help', 'No controls match "' + searchQuery + '".'));
        return;
      }
      hits.slice(0, 8).forEach(function (hit) {
        var sec = CFG.SECTIONS.find(function (s) { return s.id === hit.sec; });
        if (!sec) return;
        var chip = el('button', 'st-hit-chip', sec.shortLabel + (hit.target ? ' → ' + hit.target.replace(/-/g, ' ') : ''));
        chip.type = 'button';
        chip.onclick = function () {
          selectCategory(hit.sec, false, hit.target || '');
        };
        searchHits.appendChild(chip);
      });
      // Auto-jump to first matching category if exact phrase matches
      if (hits[0] && hits[0].sec !== activeCat) {
        selectCategory(hits[0].sec, false, hits[0].target || '');
      }
    }
    searchInp.oninput = runSearch;

    /* F2 Compare with default (hold) — never mutates X or storage */
    function setCompare(on) {
      if (compareHeld === !!on) return;
      compareHeld = !!on;
      compareBtn.classList.toggle('is-holding', compareHeld);
      compareBtn.setAttribute('aria-pressed', String(compareHeld));
      comparePill.hidden = !compareHeld;
      if (api.setCompare) api.setCompare(compareHeld);
    }
    compareBtn.addEventListener('pointerdown', function () { setCompare(true); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      compareBtn.addEventListener(ev, function () { setCompare(false); });
    });
    compareBtn.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setCompare(true); }
    });
    compareBtn.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { setCompare(false); }
    });
    window.addEventListener('blur', function () { setCompare(false); });

    /* F6 Inspect mode (cover → control jump) */
    function setInspect(on) {
      inspectActive = !!on;
      inspectBtn.setAttribute('aria-pressed', String(inspectActive));
      document.body.classList.toggle('clx-inspect', inspectActive);
      if (inspectActive && api.track) api.track('inspect_used', { editor_step: 'studio' }, 'inspect_used', 5000);
      if (inspectActive) api.toast('Inspect on — click any cover element to jump to its control');
    }
    inspectBtn.onclick = function () { setInspect(!inspectActive); };

    var sheetEl = document.getElementById('sheet');
    if (sheetEl) {
      sheetEl.addEventListener('click', function (e) {
        if (!inspectActive) return;
        if (!api.getS || api.getS().tab !== 'studio') return;
        e.preventDefault();
        e.stopPropagation();
        var t = e.target;
        var elLabel = t.closest('[data-l]');
        if (elLabel) {
          selectCategory('lines', false, elLabel.dataset.l);
          setInspect(false);
          return;
        }
        var elDate = t.closest('[data-d]');
        if (elDate) {
          selectCategory('fields', false, elDate.dataset.d);
          setInspect(false);
          return;
        }
        var elField = t.closest('[data-f]');
        if (elField) {
          selectCategory('fields', false, elField.dataset.f);
          setInspect(false);
          return;
        }
        if (t.closest('.lg,.logo')) { selectCategory('logo', false, 'logo-height'); setInspect(false); return; }
        if (t.closest('.clx-wm,.clx-sig')) { selectCategory('marks', false, 'wm-mode'); setInspect(false); return; }
        if (t.closest('.clx-frame,.art,.fr1,.fr2')) { selectCategory('frame', false, 'frame-style'); setInspect(false); return; }
        if (t.closest('.ttl')) { selectCategory('typography', false, 'type-title-scale'); setInspect(false); return; }
        if (t.closest('.ppl,.cols,.pair,.info,.cb,.box')) { selectCategory('layout', false, 'layout-gap'); setInspect(false); return; }
        selectCategory('bg', false, 'bg-mode');
        setInspect(false);
      }, true);
    }

    /* F7 Keyboard shortcuts (ONLY active while Studio tab is open & not typing inside inputs) */
    document.addEventListener('keydown', function (e) {
      if (!api.getS || api.getS().tab !== 'studio') return;
      var a = document.activeElement;
      var typing = !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
      if (e.key === 'Escape') {
        if (inspectActive) { setInspect(false); e.stopPropagation(); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); searchInp.focus(); return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (!typing) {
          e.preventDefault();
          if (e.shiftKey) doRedo();
          else doUndo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) {
        e.preventDefault(); doRedo(); return;
      }
      if (typing) return;
      if (e.key === '/') { e.preventDefault(); searchInp.focus(); return; }
      if (e.key === '?') {
        e.preventDefault();
        var d = ensureShortcutDlg();
        if (d.showModal) d.showModal();
        else d.open = true;
        return;
      }
      if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        var ids = CFG.SECTIONS.map(function (s) { return s.id; });
        var i = ids.indexOf(activeCat);
        selectCategory(ids[(i + (e.key === 'ArrowDown' ? 1 : ids.length - 1)) % ids.length], true);
        return;
      }
      if (e.key.toLowerCase() === 'i' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setInspect(!inspectActive); return;
      }
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
        setCompare(true);
      }
    });
    document.addEventListener('keyup', function (e) {
      if (e.key && e.key.toLowerCase() === 'c' && compareHeld) setCompare(false);
    });

    /* Initial render */
    syncUndoBtns();
    updateRailDots();
    rebuildPane();

    return {
      rebuild: function () { rebuildPane(); updateRailDots(); },
      updateBadges: updateRailDots,
      onTabLeave: function () { setCompare(false); if (inspectActive) setInspect(false); },
      onTabEnter: function () { updateRailDots(); rebuildPane(); }
    };
  }

  window.CLStudio = { mount: mount };
})();
