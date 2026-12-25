/* CoverLab Studio Workspace — Full-screen same-tab editor shell
 * Hosts: top bar (Back, template name, undo, redo, compare, inspect, zoom, Export),
 * 12-item left icon rail (Templates .. Output), ~320px resizable & collapsible tool panel
 * with collapsible sections, neutral live canvas (moves live #stage in/out so Edit/Inspect/Zoom
 * share the exact same cover DOM), reset-all confirmation dialog, shortcuts '?' dialog,
 * F1 changed-only filter, F2 hold-to-compare, F6 inspect jump, and phone bottom-sheet layout.
 */
(function () {
  'use strict';

  var CFG = window.CLDesignConfig;
  var MAX_UNDO = 25;

  var ICONS = {
    templates: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    add: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>',
    props: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="17" r="2" fill="currentColor"/>',
    layers: '<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17 12 22 21 17"/>',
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
    tokens: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>',
    page: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    output: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'
  };

  /* Groups controls inside long Studio panes into collapsible sections (common open, advanced closed) */
  var SEC_GROUPS = {
    styles: [
      { title: 'Quick styles & saved', open: true, targets: ['quick-styles', 'saved-styles'] },
      { title: 'Snapshots A / B', open: false, targets: ['snapshots'] },
      { title: 'Apply scope & sharing', open: false, targets: ['apply-scope', 'share-code'] }
    ],
    colors: [
      { title: 'Core colours', open: true, targets: ['effective-accent', 'c-bg', 'c-ink', 'c-accent', 'c-accent2'] },
      { title: 'Advanced colours & contrast', open: false, targets: ['c-muted', 'c-surface', 'c-line', 'c-contrast'] }
    ],
    typography: [
      { title: 'Fonts & scale', open: true, targets: ['t-head', 't-body', 't-mono', 't-scale'] },
      { title: 'Spacing & title style', open: false, targets: ['t-spacing', 't-style'] },
      { title: 'Upload custom font', open: false, targets: ['t-upload'] }
    ],
    layout: [
      { title: 'Margins & spacing', open: true, targets: ['l-pad', 'l-gap', 'l-align'] },
      { title: 'Shape, people & order', open: false, targets: ['l-radius', 'l-people', 'l-order', 'l-hidden'] }
    ],
    output: [
      { title: 'Export settings', open: true, targets: ['out-qual', 'out-name', 'out-workflows'] },
      { title: 'Preview guides', open: false, targets: ['out-guides'] },
      { title: 'Backup, maintenance & CSS', open: false, targets: ['out-backup', 'out-diag', 'out-css'] }
    ]
  };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function svgIcon(name, d) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = d || ICONS[name] || '';
    return s;
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function mount(host, api) {
    if (!host || !api || !window.CLDesignPanel) return null;

    var slotVault = document.getElementById('studioSlots');
    var slotIds = ['slotAdvCover', 'slotDateFmt', 'slotTsz', 'slotExportQual'];
    var mainStage = document.getElementById('stage');
    var stageHome = mainStage ? mainStage.parentNode : null;
    var stageNextSibling = mainStage ? mainStage.nextSibling : null;

    var undoStack = [];
    var redoStack = [];
    var lastSnap = '';
    var commitTimer = 0;

    var studioState = (api.getS && api.getS().studio) || {};
    var activeCat = studioState.cat || 'templates';
    if (!CFG.SECTIONS.some(function (s) { return s.id === activeCat; })) activeCat = 'templates';
    var changedOnly = false;
    var searchQuery = '';
    var compareHeld = false;
    var inspectActive = false;
    var isOpen = false;
    var canvasEd = null;
    var mobileCtrl = null;
    var advMode = !!studioState.adv;
    function isMob() {
      return !!(mobileCtrl && mobileCtrl.isMobile());
    }
    function isCanvasMode() {
      var d = api.getCV && api.getCV();
      return !!(d && d.enabled);
    }
    function visibleSections() {
      var mode = isCanvasMode() ? 'canvas' : 'template';
      return CFG.SECTIONS.filter(function (s) {
        return !s.modes || s.modes.indexOf(mode) !== -1;
      });
    }
    var closeTimer = 0;
    var panelWidth = Number(studioState.panelWidth) || 320;
    if (!isFinite(panelWidth) || panelWidth < 250 || panelWidth > 520) panelWidth = 320;
    var panelCollapsed = !!studioState.panelCollapsed;
    var mobileSheetState = studioState.sheetState || 'half'; // 'min' | 'half' | 'full'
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
      if (compareHeld) return;
      pushUndo(opts);
      var x = clone(api.getX());
      mutator(x);
      api.setX(CFG.sanitize(x), opts);
      syncUndoBtns();
      updateRailDots();
    }
    function doUndo() {
      if (isCanvasMode() && canvasEd && canvasEd.canUndo()) {
        canvasEd.undo();
        syncUndoBtns();
        return;
      }
      if (!undoStack.length) return;
      redoStack.push(takeSnap());
      applySnap(undoStack.pop());
      rebuildPane();
      updateRailDots();
      syncUndoBtns();
      api.toast('Undid Studio change');
    }
    function doRedo() {
      if (isCanvasMode() && canvasEd && canvasEd.canRedo()) {
        canvasEd.redo();
        syncUndoBtns();
        return;
      }
      if (!redoStack.length) return;
      undoStack.push(takeSnap());
      applySnap(redoStack.pop());
      rebuildPane();
      updateRailDots();
      syncUndoBtns();
      api.toast('Redid Studio change');
    }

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

    /* Dialogs (Shortcuts '?' & Confirm) */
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
        ['Exit Inspect / close Studio', 'Esc']
      ].forEach(function (pair) {
        var li = el('li');
        li.appendChild(el('span', null, pair[0]));
        li.appendChild(el('kbd', null, pair[1]));
        ul.appendChild(li);
      });
      var foot = el('p', 'clx-help', 'Shortcuts are active only when Studio is open and you are not typing inside an input.');
      inner.append(h, ul, foot);
      shortcutDlg.appendChild(inner);
      document.body.appendChild(shortcutDlg);
      return shortcutDlg;
    }

    function openConfirmDialog(summary, onConfirm, opts) {
      opts = opts || {};
      if (!confirmDlg) {
        confirmDlg = el('dialog', 'st-dlg');
        confirmDlg.id = 'stImportDlg';
        confirmDlg.setAttribute('aria-labelledby', 'stImportTitle');
        document.body.appendChild(confirmDlg);
      }
      confirmDlg.textContent = '';
      var inner = el('div', 'dlg-in');
      var h = el('div', 'dlg-h');
      var t = el('h2', null, opts.title || 'Restore project backup?');
      t.id = 'stImportTitle';
      var xBtn = el('button', 'btn btn--icon', '✕');
      xBtn.type = 'button';
      xBtn.setAttribute('aria-label', 'Cancel');
      xBtn.onclick = function () { confirmDlg.close(); };
      h.append(t, xBtn);
      var sum = el('div', 'st-dlg-summary');
      if (opts.lines) {
        opts.lines.forEach(function (ln) { sum.appendChild(el('span', null, ln)); });
      } else {
        sum.appendChild(el('span', null, 'Cover text & mode: ' + summary.modeLabel));
        sum.appendChild(el('span', null, 'Saved courses: ' + summary.coursesCount));
        sum.appendChild(el('span', null, 'Saved styles: ' + summary.stylesCount));
        sum.appendChild(el('span', null, 'Embedded images/fonts: ' + summary.assetsCount));
        sum.appendChild(el('span', null, 'You can undo this import right afterward from the toast.'));
      }
      var foot = el('div', 'st-dlg-foot');
      var cancel = el('button', 'btn btn--sm', 'Cancel');
      cancel.type = 'button';
      cancel.onclick = function () { confirmDlg.close(); };
      var ok = el('button', 'btn btn--sm ' + (opts.danger ? 'danger' : 'btn--primary'), opts.confirmLabel || 'Restore backup');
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

    var promptDlg = null;
    function openPromptDialog(title, label, initial, confirmLabel, onOk) {
      if (!promptDlg) {
        promptDlg = el('dialog', 'st-dlg');
        promptDlg.id = 'stPromptDlg';
        document.body.appendChild(promptDlg);
      }
      promptDlg.textContent = '';
      var inner = el('div', 'dlg-in');
      var h = el('div', 'dlg-h');
      h.appendChild(el('h2', null, title || 'Enter name'));
      var xBtn = el('button', 'btn btn--icon', '✕');
      xBtn.type = 'button'; xBtn.setAttribute('aria-label', 'Cancel');
      xBtn.onclick = function () { promptDlg.close(); };
      h.appendChild(xBtn);
      var form = el('form', 'clc-field');
      form.style.padding = '12px 16px';
      var lbl = el('label', null, label || 'Name');
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.value = initial || '';
      inp.maxLength = 48;
      inp.setAttribute('aria-label', label || 'Name');
      form.append(lbl, inp);
      var foot = el('div', 'st-dlg-foot');
      var cancel = el('button', 'btn btn--sm', 'Cancel');
      cancel.type = 'button'; cancel.onclick = function () { promptDlg.close(); };
      var ok = el('button', 'btn btn--sm btn--primary', confirmLabel || 'OK');
      ok.type = 'submit';
      foot.append(cancel, ok);
      form.appendChild(foot);
      form.onsubmit = function (e) {
        e.preventDefault();
        var v = inp.value;
        promptDlg.close();
        if (onOk) onOk(v);
      };
      inner.append(h, form);
      promptDlg.appendChild(inner);
      if (promptDlg.showModal) promptDlg.showModal();
      else promptDlg.open = true;
      setTimeout(function () { inp.focus(); inp.select(); }, 20);
    }

    var builderPack = window.CLDesignPanel.createBuilders({
      getX: function () { return api.getX(); },
      getMeta: function () { return api.getMeta(); },
      commit: commit,
      pushUndo: pushUndo,
      doUndo: doUndo,
      rebuild: function () { rebuildPane(); updateRailDots(); syncTplName(); },
      api: api,
      getScope: function () { return applyScope; },
      setScope: function (s) { applyScope = s; },
      attachSlot: attachSlot,
      openConfirmDialog: openConfirmDialog,
      get openCssOnJump() { return openCssOnJump; }
    });

    /* Build full-screen Studio workspace DOM (mounted directly on body overlay host) */
    var ws = el('div', 'st-ws');
    ws.id = 'studioWorkspace';
    ws.hidden = true;
    ws.setAttribute('role', 'dialog');
    ws.setAttribute('aria-modal', 'false');
    ws.setAttribute('aria-label', 'CoverLab Studio');
    document.body.appendChild(ws);
    // Keep legacy host container quietly clear
    host.textContent = '';

    /* --- TOP BAR --- */
    var topbar = el('header', 'st-topbar');
    var tbLeft = el('div', 'st-tb-grp');
    var backBtn = el('button', 'btn btn--sm st-back-btn');
    backBtn.type = 'button';
    backBtn.appendChild(svgIcon(null, '<path d="M19 12H5M11 6l-6 6 6 6"/>'));
    backBtn.appendChild(el('span', null, 'Back to editor'));
    backBtn.onclick = function () { if (api.closeStudio) api.closeStudio(); };
    var tplBadge = el('span', 'st-tpl-name', 'Classic');
    tplBadge.id = 'stTplName';
    var savePill = el('span', 'st-save-pill', 'Saved');
    savePill.id = 'stSavePill';
    savePill.setAttribute('aria-live', 'polite');
    tbLeft.append(backBtn, tplBadge, savePill);

    var tbMid = el('div', 'st-tb-grp st-tb-tools');
    var undoBtn = el('button', 'btn btn--sm', 'Undo');
    undoBtn.type = 'button'; undoBtn.title = 'Undo (Ctrl+Z)'; undoBtn.onclick = doUndo;
    var redoBtn = el('button', 'btn btn--sm', 'Redo');
    redoBtn.type = 'button'; redoBtn.title = 'Redo (Ctrl+Y)'; redoBtn.onclick = doRedo;
    var compareBtn = el('button', 'btn btn--sm st-compare', 'Compare');
    compareBtn.type = 'button'; compareBtn.title = 'Hold to preview default cover (C)';
    var inspectBtn = el('button', 'btn btn--sm', 'Inspect');
    inspectBtn.type = 'button'; inspectBtn.title = 'Click cover element to jump to control (I)';
    inspectBtn.setAttribute('aria-pressed', 'false');
    var zOutBtn = el('button', 'btn btn--icon st-z-btn');
    zOutBtn.type = 'button'; zOutBtn.setAttribute('aria-label', 'Zoom out');
    zOutBtn.appendChild(svgIcon(null, '<path d="M5 12h14"/>'));
    zOutBtn.onclick = function () { if (api.zoomBy) api.zoomBy(-0.1); syncZoom(); };
    var zPctEl = el('span', 'st-z-pct', '100%');
    var zInBtn = el('button', 'btn btn--icon st-z-btn');
    zInBtn.type = 'button'; zInBtn.setAttribute('aria-label', 'Zoom in');
    zInBtn.appendChild(svgIcon(null, '<path d="M5 12h14M12 5v14"/>'));
    zInBtn.onclick = function () { if (api.zoomBy) api.zoomBy(0.1); syncZoom(); };
    var zFitBtn = el('button', 'btn btn--sm st-z-fit', 'Fit');
    zFitBtn.type = 'button'; zFitBtn.onclick = function () { if (api.setZoomMode) api.setZoomMode('fit'); syncZoom(); };
    tbMid.append(undoBtn, redoBtn, compareBtn, inspectBtn, zOutBtn, zPctEl, zInBtn, zFitBtn);

    var tbRight = el('div', 'st-tb-grp');
    var panelToggleBtn = el('button', 'btn btn--icon st-panel-toggle');
    panelToggleBtn.type = 'button';
    panelToggleBtn.title = 'Collapse or expand tool panel';
    panelToggleBtn.setAttribute('aria-label', 'Toggle tool panel');
    panelToggleBtn.appendChild(svgIcon(null, '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'));
    panelToggleBtn.onclick = function () {
      panelCollapsed = !panelCollapsed;
      applyPanelWidth();
      if (api.setStudioPref) api.setStudioPref('panelCollapsed', panelCollapsed);
      if (api.layoutPreview) api.layoutPreview();
    };
    var modeSwitch = el('div', 'st-mode-switch');
    modeSwitch.setAttribute('role', 'group');
    modeSwitch.setAttribute('aria-label', 'Editing mode');
    var modeTplBtn = el('button', 'st-mode-btn', 'Template');
    modeTplBtn.type = 'button';
    modeTplBtn.title = 'Template mode: guided layout, colours, fonts & fields';
    var modeCvBtn = el('button', 'st-mode-btn', 'Free canvas');
    modeCvBtn.type = 'button';
    modeCvBtn.title = 'Free canvas mode: drag, resize & arrange every element';
    modeTplBtn.onclick = function () {
      if (isCanvasMode()) canvasCtx.exitCanvasMode();
    };
    function switchToCanvasMode() {
      if (isCanvasMode()) return;
      var M = window.CLCanvas && window.CLCanvas.model;
      var parked = api.getParkedCV && api.getParkedCV();
      var doc = parked && M ? M.sanitizeDoc(parked) : null;
      if (!doc) { convertCurrentTemplate(); return; }
      doc.enabled = true;
      activateCanvasDoc(doc, 'Restored your saved canvas');
      if (isMob()) {
        if (mobileCtrl) mobileCtrl.onModeChanged();
      } else {
        selectCategory('props');
      }
    }
    modeCvBtn.onclick = switchToCanvasMode;
    modeSwitch.append(modeTplBtn, modeCvBtn);

    var preflightBtn = el('button', 'btn btn--sm st-pf-btn', 'Check');
    preflightBtn.type = 'button';
    preflightBtn.title = 'Check cover for empty fields, contrast & overflow';
    preflightBtn.onclick = function () {
      if (window.CLWorkflows && window.CLWorkflows.openPreflight) window.CLWorkflows.openPreflight();
    };

    var exportBtn = el('button', 'btn btn--sm btn--primary st-export-btn');
    exportBtn.type = 'button';
    exportBtn.appendChild(svgIcon(null, '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'));
    exportBtn.appendChild(el('span', null, 'Export'));
    exportBtn.onclick = function () { if (api.exportPdf) api.exportPdf(); };
    tbRight.append(modeSwitch, panelToggleBtn, preflightBtn, exportBtn);

    topbar.append(tbLeft, tbMid, tbRight);
    ws.appendChild(topbar);

    /* --- MAIN WORKSPACE GRID --- */
    var main = el('div', 'st-main');
    ws.appendChild(main);

    /* --- LEFT ICON RAIL (12 items with icon + label) --- */
    var rail = el('nav', 'st-rail');
    rail.setAttribute('role', 'tablist');
    rail.setAttribute('aria-orientation', 'vertical');
    rail.setAttribute('aria-label', 'Studio categories');
    main.appendChild(rail);

    var railBtns = {};
    var railGroups = {};
    var railList = Array.isArray(CFG.GROUPS) && CFG.GROUPS.length ? CFG.GROUPS : [{ id: 'all', label: '' }];
    railList.forEach(function (grp) {
      var secsInGrp = CFG.SECTIONS.filter(function (s) { return (s.group || 'all') === grp.id; });
      if (!secsInGrp.length) return;
      if (grp.label) {
        var gl = el('div', 'st-rail-grp', grp.label);
        gl.dataset.grp = grp.id;
        rail.appendChild(gl);
        railGroups[grp.id] = gl;
      }
      secsInGrp.forEach(function (sec) {
        var btn = el('button', 'st-rail-btn');
        btn.type = 'button';
        btn.id = 'st-tab-' + sec.id;
        btn.dataset.cat = sec.id;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(sec.id === activeCat));
        btn.tabIndex = sec.id === activeCat ? 0 : -1;
        btn.appendChild(svgIcon(sec.id));
        btn.appendChild(el('span', 'st-rail-lbl', sec.shortLabel || sec.label));
        var dot = el('span', 'st-rail-dot');
        dot.hidden = true;
        btn.appendChild(dot);
        btn.onclick = function () {
          if (panelCollapsed) {
            panelCollapsed = false;
            applyPanelWidth();
            if (api.setStudioPref) api.setStudioPref('panelCollapsed', false);
          }
          selectCategory(sec.id);
        };
        btn.onkeydown = function (e) {
          var vis = visibleSections().map(function (it) { return it.id; });
          var idx = vis.indexOf(sec.id);
          if (idx < 0) return;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            selectCategory(vis[(idx + 1) % vis.length], true);
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            selectCategory(vis[(idx - 1 + vis.length) % vis.length], true);
          }
        };
        rail.appendChild(btn);
        railBtns[sec.id] = { btn: btn, dot: dot, sec: sec };
      });
    });

    /* --- TOOL PANEL (~320px, resizable & collapsible, own scroll) --- */
    var toolPanel = el('aside', 'st-tool-panel');
    toolPanel.setAttribute('aria-label', 'Studio tools');

    // Phone bottom-sheet handle bar
    var sheetGrip = el('div', 'st-sheet-bar');
    var gripBtn = el('button', 'st-sheet-grip');
    gripBtn.type = 'button';
    gripBtn.setAttribute('aria-label', 'Resize tools sheet');
    var sheetCycle = el('div', 'st-sheet-btns');
    [['min', 'Min'], ['half', 'Half'], ['full', 'Full']].forEach(function (pair) {
      var b = el('button', 'btn btn--sm st-sh-b', pair[1]);
      b.type = 'button'; b.dataset.sz = pair[0];
      b.onclick = function () { setSheetState(pair[0]); };
      sheetCycle.appendChild(b);
    });
    sheetGrip.append(gripBtn, sheetCycle);
    toolPanel.appendChild(sheetGrip);

    var introBar = el('div', 'st-intro');
    introBar.hidden = !!(api.getS && api.getS().studio && api.getS().studio.introDismissed);
    introBar.appendChild(el('span', null, 'Tip: click Inspect and tap any text or block on the cover to jump to its control.'));
    var introClose = el('button', 'btn btn--sm', 'Got it');
    introClose.type = 'button';
    introClose.onclick = function () {
      introBar.hidden = true;
      if (api.setStudioPref) api.setStudioPref('introDismissed', true);
    };
    introBar.appendChild(introClose);
    toolPanel.appendChild(introBar);

    var toolHead = el('div', 'st-head');
    var searchInp = el('input', 'clx-search');
    searchInp.id = 'clxSearch';
    searchInp.type = 'search';
    searchInp.placeholder = 'Search controls… (/)';
    searchInp.setAttribute('aria-label', 'Search Studio controls');
    toolHead.appendChild(searchInp);

    var metaRow = el('div', 'st-meta-bar');
    var statusTxt = el('span', null, 'Default style');
    var acts = el('div', 'st-actions');
    var changedBtn = el('button', 'btn btn--sm', 'Edited only');
    changedBtn.type = 'button'; changedBtn.title = 'Show only edited settings';
    changedBtn.setAttribute('aria-label', 'Show only edited settings');
    changedBtn.setAttribute('aria-pressed', 'false');
    var advBtn = el('button', 'btn btn--sm st-adv-btn', advMode ? 'Advanced' : 'Essentials');
    advBtn.type = 'button';
    advBtn.title = 'Switch between Essentials and Advanced groups';
    advBtn.setAttribute('aria-pressed', String(advMode));
    function toggleAdvMode() {
      advMode = !advMode;
      advBtn.textContent = advMode ? 'Advanced' : 'Essentials';
      advBtn.setAttribute('aria-pressed', String(advMode));
      if (api.setStudioPref) api.setStudioPref('adv', advMode);
      if (!isMob()) rebuildPane();
    }
    advBtn.onclick = toggleAdvMode;
    var helpKeyBtn = el('button', 'btn btn--sm', '?');
    helpKeyBtn.type = 'button'; helpKeyBtn.title = 'Keyboard shortcuts (?)';
    helpKeyBtn.setAttribute('aria-label', 'Keyboard shortcuts');
    function openHelp() {
      var d = ensureShortcutDlg();
      if (d.showModal) d.showModal();
      else d.open = true;
    }
    helpKeyBtn.onclick = openHelp;
    var resetAllBtn = el('button', 'btn btn--sm danger', 'Reset');
    resetAllBtn.type = 'button';
    resetAllBtn.title = 'Reset everything to template';
    resetAllBtn.setAttribute('aria-label', 'Reset everything to template');
    function triggerResetAll() {
      if (!CFG.hasAnyOverride(api.getX())) return api.toast('Already using template defaults');
      openConfirmDialog(null, function () {
        pushUndo();
        api.setX(CFG.defaults());
        rebuildPane();
        updateRailDots();
        if (mobileCtrl) mobileCtrl.onExternalRebuild();
        api.toast('Reset everything to template', { label: 'Undo', fn: doUndo });
      }, {
        title: 'Reset everything to template?',
        lines: [
          'This restores colours, background, typography, layout, frame, logo, marks, and custom CSS back to template defaults.',
          'Your typed cover text, university logo, and favourites will stay untouched. You can undo right afterward.'
        ],
        confirmLabel: 'Reset everything',
        danger: true
      });
    }
    resetAllBtn.onclick = triggerResetAll;
    acts.append(changedBtn, advBtn, helpKeyBtn, resetAllBtn);
    metaRow.append(statusTxt, acts);
    toolHead.appendChild(metaRow);

    var searchHits = el('div', 'st-search-hits');
    searchHits.hidden = true;
    searchHits.setAttribute('aria-live', 'polite');
    toolHead.appendChild(searchHits);

    var comparePill = el('span', 'st-compare-pill', 'Comparing with default');
    comparePill.hidden = true;
    toolHead.appendChild(comparePill);

    toolPanel.appendChild(toolHead);

    var pane = el('div', 'st-pane');
    pane.setAttribute('role', 'tabpanel');
    toolPanel.appendChild(pane);

    /* --- SPLITTER (desktop resize) --- */
    var splitter = el('div', 'st-splitter');
    splitter.setAttribute('role', 'separator');
    splitter.setAttribute('aria-orientation', 'vertical');
    splitter.setAttribute('aria-label', 'Resize tool panel');
    splitter.tabIndex = 0;

    /* --- CANVAS SLOT (live #stage moves here while Studio is open) --- */
    var canvasWrap = el('section', 'st-canvas');
    canvasWrap.setAttribute('aria-label', 'Live cover canvas');
    var warnBar = el('div', 'st-warn-bar');
    warnBar.id = 'stWarnBar';
    warnBar.setAttribute('role', 'status');
    warnBar.hidden = true;
    var canvasSlot = el('div', 'st-canvas-slot');
    canvasSlot.id = 'stCanvasSlot';
    canvasWrap.append(warnBar, canvasSlot);

    main.append(toolPanel, splitter, canvasWrap);

    /* --- OPEN CANVAS EDITOR CONTROLLER --- */
    if (window.CLCanvas && window.CLCanvas.createEditor && api.getCV && api.setCV) {
      canvasEd = window.CLCanvas.createEditor({
        getDoc: function () { return api.getCV(); },
        setDoc: function (doc, opts) { api.setCV(doc, opts); },
        getScale: function () { return api.getScale ? api.getScale() : 1; },
        setScale: function (sc) { if (api.setScale) api.setScale(sc); syncZoom(); },
        getStage: function () { return mainStage; },
        getPageEl: function () { return api.getPageEl ? api.getPageEl() : null; },
        onFormField: function (binding, val) { if (api.setFormField) api.setFormField(binding, val); },
        onSelect: function (ids) {
          if (isMob()) {
            mobileCtrl.onCanvasSelect(ids);
            return;
          }
          if (isOpen && ids && ids.length && activeCat !== 'props' && activeCat !== 'layers') {
            selectCategory('props');
          } else if (isOpen && (activeCat === 'props' || activeCat === 'layers')) {
            rebuildPane();
          }
        },
        onChange: function () {
          syncUndoBtns();
          syncTplName();
          updateRailDots();
          if (isMob()) {
            mobileCtrl.onExternalRebuild();
            return;
          }
          if (isOpen && (activeCat === 'props' || activeCat === 'layers' || activeCat === 'templates' || activeCat === 'tokens' || activeCat === 'page')) {
            rebuildPane();
          }
        },
        toast: function (m, a) { if (api.toast) api.toast(m, a); }
      });
    }

    function maybeConfirmReplace(label, proceed) {
      var cur = (api.getCV && api.getCV()) || (api.getParkedCV && api.getParkedCV());
      if (cur && cur.enabled && cur.dirty) {
        openConfirmDialog(null, proceed, {
          title: label + '?',
          lines: [
            'Your current canvas page has unsaved layout edits.',
            'Save it under Templates → My templates first if you want to keep it, or continue to replace it.'
          ],
          confirmLabel: label,
          danger: true
        });
        return;
      }
      proceed();
    }

    function activateCanvasDoc(doc, msg) {
      if (!api.setCV || !doc) return;
      if (canvasEd) {
        canvasEd.clearHistory();
        canvasEd.setSelection([], true);
      }
      api.setCV(doc, { render: true });
      if (canvasEd) canvasEd.setActive(isOpen && !!doc.enabled);
      syncTplName();
      syncUndoBtns();
      updateRailDots();
      if (isOpen) {
        if (isMob()) mobileCtrl.onModeChanged();
        else rebuildPane();
      }
      if (msg && api.toast) api.toast(msg);
    }

    function convertCurrentTemplate(cb, tplOverride) {
      var CT = window.CLCanvas && window.CLCanvas.templates;
      var M = window.CLCanvas && window.CLCanvas.model;
      if (!CT || !M) { if (api.toast) api.toast('Canvas converter unavailable'); return; }
      var tplId = tplOverride || (api.getMeta ? api.getMeta().tpl : 'classic');
      var doIt = function () {
        var doc = CT.convertTemplateToDoc(api, {
          tpl: tplId,
          mode: api.getMode ? api.getMode() : 'assignment'
        });
        if (!doc) { if (api.toast) api.toast('Could not convert template'); return; }
        activateCanvasDoc(doc, 'Converted "' + (tplId === 'blank' ? 'Blank A4' : (api.getTemplateName ? api.getTemplateName(tplId) : tplId)) + '" to editable canvas');
        if (cb) cb(doc);
        else if (isOpen && !isMob() && activeCat === 'templates') selectCategory('props');
      };
      maybeConfirmReplace('Replace canvas', doIt);
    }

    var canvasCtx = {
      getDoc: function () { return api.getCV ? api.getCV() : null; },
      getMode: function () { return api.getMode ? api.getMode() : 'assignment'; },
      getTemplateName: function () { return api.getTemplateName ? api.getTemplateName() : ''; },
      toast: function (m, a) { if (api.toast) api.toast(m, a); },
      editor: canvasEd,
      rebuild: function () { if (isOpen) rebuildPane(); },
      selectCategory: function (cat) { selectCategory(cat); },
      promptText: openPromptDialog,
      convertCurrentTemplate: function (cb) { convertCurrentTemplate(cb); },
      startBlankPage: function () {
        var M = window.CLCanvas && window.CLCanvas.model;
        if (!M) return;
        maybeConfirmReplace('Start blank page', function () {
          var blank = M.createBlankDoc(api.getMode ? api.getMode() : 'assignment');
          activateCanvasDoc(blank, 'Started blank A4 page');
          if (isOpen && !isMob()) selectCategory('add');
        });
      },
      startStarterLayout: function (starterId) {
        var M = window.CLCanvas && window.CLCanvas.model;
        if (!M || !M.createStarterDoc) return;
        maybeConfirmReplace('Load starter layout', function () {
          var st = M.createStarterDoc(starterId, api.getMode ? api.getMode() : 'assignment');
          activateCanvasDoc(st, 'Started "' + starterId.replace(/-/g, ' ') + '" canvas');
          if (isOpen && !isMob()) selectCategory('tokens');
        });
      },
      loadCanvasDoc: function (doc, name) {
        if (!doc) return;
        maybeConfirmReplace('Load template', function () {
          doc.enabled = true;
          doc.dirty = false;
          activateCanvasDoc(doc, 'Loaded "' + (name || 'template') + '"');
          if (isOpen && !isMob()) selectCategory('props');
        });
      },
      exitCanvasMode: function () {
        var cur = api.getCV && api.getCV();
        var finishExit = function () {
          if (canvasEd) { canvasEd.clearHistory(); canvasEd.setSelection([], true); canvasEd.setActive(false); }
          if (api.setCV) api.setCV(null, { render: true });
          syncTplName();
          syncUndoBtns();
          updateRailDots();
          if (isOpen) {
            if (isMob()) mobileCtrl.onModeChanged();
            else selectCategory('templates');
          }
          if (api.toast) api.toast('Switched to Template mode');
        };
        if (cur && cur.enabled && cur.dirty) {
          var M = window.CLCanvas && window.CLCanvas.model;
          openConfirmDialog(null, function () {
            if (M && M.saveMyTemplates && M.loadMyTemplates) {
              var list = M.loadMyTemplates();
              list.unshift({
                id: M.uid('mytpl'),
                name: ('Canvas backup ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })).slice(0, 48),
                createdAt: new Date().toISOString(),
                doc: M.clone(cur)
              });
              M.saveMyTemplates(list);
              if (api.toast) api.toast('Saved copy to My templates');
            }
            finishExit();
          }, {
            title: 'Return to Template mode?',
            lines: [
              'Your free canvas has unsaved edits.',
              'Click "Save & switch" to keep a recoverable copy in Templates → My templates before returning to Template mode.'
            ],
            confirmLabel: 'Save & switch',
            danger: false
          });
          return;
        }
        finishExit();
      },
      addElement: function (spec, dropPt) {
        var M = window.CLCanvas && window.CLCanvas.model;
        if (!M || !canvasEd) return;
        var doc = api.getCV && api.getCV();
        if (!doc || !doc.enabled) return;
        var createdId = null;
        canvasEd.commit(function (d) {
          var node = null;
          if (spec.kind === 'text') node = M.createText(spec.preset || 'body', d);
          else if (spec.kind === 'field') node = M.createField(spec.binding || 'workTitle', d);
          else if (spec.kind === 'shape') node = M.createShape(spec.shape || 'rect', d);
          else if (spec.kind === 'table') node = M.createTable(spec.preset || 'marks', d);
          else if (spec.kind === 'group') node = M.createPresetGroup(spec.groupKind || 'course-box', d.mode, d);
          else if (spec.kind === 'image') node = M.createImage(spec.src, spec.name, spec.w, spec.h, d);
          if (!node) return;
          if (dropPt && isFinite(dropPt.x) && isFinite(dropPt.y)) {
            node.x = M.round1(Math.max(0, Math.min(M.PAGE_W - node.w, dropPt.x - node.w / 2)));
            node.y = M.round1(Math.max(0, Math.min(M.PAGE_H - node.h, dropPt.y - node.h / 2)));
          } else {
            var n = d.elements.length;
            if (spec.kind === 'text' && spec.preset === 'heading') node.y = 140 + (n % 4) * 20;
            else if (spec.kind === 'text' && spec.preset === 'subheading') node.y = 220 + (n % 4) * 20;
            else if (spec.kind === 'field' && spec.binding === 'workTitle') node.y = 300 + (n % 4) * 18;
            else if (spec.kind === 'shape') node.y = 480 + (n % 4) * 22;
            else if (spec.kind === 'group' && spec.groupKind === 'teacher-block') { node.x = 76; node.y = 740; }
            else if (spec.kind === 'group' && spec.groupKind === 'student-block') { node.x = 448; node.y = 740; }
          }
          d.elements.push(node);
          createdId = node.id;
        });
        if (createdId) {
          canvasEd.setSelection([createdId]);
          if (isOpen && !isMob()) selectCategory('props');
          if (api.toast) api.toast('Added element');
        }
      }
    };

    /* Drag-and-drop from Add panel directly onto the A4 canvas */
    canvasWrap.addEventListener('dragover', function (e) {
      if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'application/x-coverlab-add') >= 0) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }
    });
    canvasWrap.addEventListener('drop', function (e) {
      if (!e.dataTransfer) return;
      var raw = e.dataTransfer.getData('application/x-coverlab-add');
      if (!raw) return;
      e.preventDefault();
      var spec;
      try { spec = JSON.parse(raw); } catch (err) { return; }
      var pageEl = api.getPageEl ? api.getPageEl() : null;
      var sc = (api.getScale && api.getScale()) || 1;
      var dropPt = null;
      if (pageEl) {
        var r = pageEl.getBoundingClientRect();
        dropPt = { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
      }
      if (!isCanvasMode()) {
        convertCurrentTemplate(function () { canvasCtx.addElement(spec, dropPt); });
      } else {
        canvasCtx.addElement(spec, dropPt);
      }
    });

    function applyPanelWidth() {
      ws.style.setProperty('--st-panel-w', panelWidth + 'px');
      ws.classList.toggle('is-panel-collapsed', panelCollapsed);
      panelToggleBtn.setAttribute('aria-pressed', String(panelCollapsed));
      panelToggleBtn.title = panelCollapsed ? 'Expand tool panel' : 'Collapse tool panel';
    }
    function setSheetState(st) {
      mobileSheetState = st;
      ws.dataset.sheet = st;
      sheetCycle.querySelectorAll('.st-sh-b').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.sz === st));
      });
      if (api.setStudioPref) api.setStudioPref('sheetState', st);
      requestAnimationFrame(function () { if (api.layoutPreview) api.layoutPreview(); });
    }
    gripBtn.onclick = function () {
      var order = ['min', 'half', 'full'];
      setSheetState(order[(order.indexOf(mobileSheetState) + 1) % order.length]);
    };

    /* Drag resize splitter on desktop */
    (function () {
      var dragging = false, sx = 0, sw = 0;
      splitter.addEventListener('pointerdown', function (e) {
        if (window.innerWidth < 900 || panelCollapsed) return;
        dragging = true; sx = e.clientX; sw = panelWidth;
        ws.classList.add('is-resizing');
        try { splitter.setPointerCapture(e.pointerId); } catch (err) {}
      });
      splitter.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        panelWidth = Math.max(250, Math.min(520, Math.round(sw + (e.clientX - sx))));
        ws.style.setProperty('--st-panel-w', panelWidth + 'px');
      });
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        ws.classList.remove('is-resizing');
        if (api.setStudioPref) api.setStudioPref('panelWidth', panelWidth);
        if (api.layoutPreview) api.layoutPreview();
      }
      splitter.addEventListener('pointerup', endDrag);
      splitter.addEventListener('pointercancel', endDrag);
      splitter.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); panelWidth = Math.max(250, panelWidth - 16); applyPanelWidth(); if (api.setStudioPref) api.setStudioPref('panelWidth', panelWidth); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); panelWidth = Math.min(520, panelWidth + 16); applyPanelWidth(); if (api.setStudioPref) api.setStudioPref('panelWidth', panelWidth); }
      });
    })();

    /* Mobile bottom-sheet touch drag */
    (function () {
      var sy = 0, dragging = false;
      sheetGrip.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.st-sh-b')) return;
        dragging = true; sy = e.clientY;
        try { sheetGrip.setPointerCapture(e.pointerId); } catch (err) {}
      });
      sheetGrip.addEventListener('pointerup', function (e) {
        if (!dragging) return; dragging = false;
        var dy = e.clientY - sy;
        if (dy < -40) setSheetState(mobileSheetState === 'min' ? 'half' : 'full');
        else if (dy > 40) setSheetState(mobileSheetState === 'full' ? 'half' : 'min');
      });
    })();

    function syncTplName() {
      var d = api.getCV && api.getCV();
      if (d && d.enabled) {
        var base = d.sourceTpl === 'blank' ? 'Blank A4' : ((api.getTemplateName ? api.getTemplateName(d.sourceTpl) : '') || d.sourceTpl || 'Canvas');
        tplBadge.textContent = base + ' (Canvas)';
        return;
      }
      var name = api.getTemplateName ? api.getTemplateName() : '';
      if (name) tplBadge.textContent = name;
    }
    function syncZoom() {
      var pct = document.getElementById('zPct');
      if (pct) zPctEl.textContent = pct.textContent;
    }
    function syncUndoBtns() {
      if (isCanvasMode() && canvasEd) {
        undoBtn.disabled = !canvasEd.canUndo();
        redoBtn.disabled = !canvasEd.canRedo();
      } else {
        undoBtn.disabled = undoStack.length === 0;
        redoBtn.disabled = redoStack.length === 0;
      }
      if (mobileCtrl) mobileCtrl.syncUndo();
    }

    function syncWarnBar() {
      if (!warnBar) return;
      var M = window.CLCanvas && window.CLCanvas.model;
      var doc = api.getCV && api.getCV();
      var msgs = [];
      if (doc && doc.enabled && M && M.detectPageIssues) {
        var iss = M.detectPageIssues(doc);
        if (iss.outOfPage && iss.outOfPage.length) msgs.push(iss.outOfPage.length + ' item(s) outside A4 page');
        if (iss.overlaps && iss.overlaps.length) msgs.push(iss.overlaps.length + ' possible overlap(s)');
      } else {
        var ofw = document.getElementById('ofWarn');
        if (ofw && !ofw.hidden) msgs.push('Cover content is near overflow — shorten text or lower font size');
      }
      if (!msgs.length) { warnBar.hidden = true; warnBar.textContent = ''; return; }
      warnBar.textContent = '⚠ ' + msgs.join(' · ');
      warnBar.hidden = false;
    }

    function syncModeButtons() {
      var cv = isCanvasMode();
      modeTplBtn.setAttribute('aria-pressed', String(!cv));
      modeCvBtn.setAttribute('aria-pressed', String(cv));
      compareBtn.hidden = cv;
      inspectBtn.hidden = cv;
      changedBtn.hidden = cv;
      advBtn.hidden = cv;
      resetAllBtn.hidden = cv;
      syncWarnBar();
    }

    function updateRailDots() {
      var cv = isCanvasMode();
      var mode = cv ? 'canvas' : 'template';
      var x = api.getX();
      var lb = api.getLB ? api.getLB() : {};
      var dirtyMap = window.CLDesignPanel.getCategoryDirtyMap(x, lb, api);
      var count = 0;
      var grpHasVisible = {};
      CFG.SECTIONS.forEach(function (sec) {
        var entry = railBtns[sec.id];
        if (!entry) return;
        var inMode = !sec.modes || sec.modes.indexOf(mode) !== -1;
        var isDirty = !cv && !!dirtyMap[sec.id];
        entry.dot.hidden = !isDirty;
        if (isDirty) count++;
        var show = inMode && (!changedOnly || cv || isDirty || sec.id === 'templates' || sec.id === 'output');
        entry.btn.hidden = !show;
        if (show && sec.group) grpHasVisible[sec.group] = true;
      });
      Object.keys(railGroups).forEach(function (gid) {
        railGroups[gid].hidden = !grpHasVisible[gid];
      });
      if (cv) {
        var doc = api.getCV && api.getCV();
        var n = doc && doc.elements ? doc.elements.length : 0;
        statusTxt.textContent = 'Free canvas · ' + n + (n === 1 ? ' item' : ' items');
      } else {
        statusTxt.textContent = count ? (count + ' edited') : 'Default style';
      }
      syncModeButtons();
    }

    /* Group rows inside a pane body into collapsible <details> sections */
    function groupPaneSections(catId, pBody) {
      var groups = SEC_GROUPS[catId];
      if (!groups || !groups.length) return;
      var nodes = Array.prototype.slice.call(pBody.children);
      if (!nodes.length) return;
      var used = [];
      var frag = document.createDocumentFragment();
      groups.forEach(function (grp, gi) {
        var det = el('details', 'st-subsec');
        det.dataset.secKey = catId + ':' + gi;
        var matched = [];
        nodes.forEach(function (n) {
          var tgt = n.dataset && n.dataset.target;
          if (tgt && grp.targets.indexOf(tgt) !== -1 && used.indexOf(n) === -1) {
            matched.push(n);
            used.push(n);
          }
        });
        if (!matched.length) return;
        var hasDirty = matched.some(function (n) { return n.dataset && n.dataset.changed === '1'; });
        det.open = changedOnly ? hasDirty : (advMode || grp.open || hasDirty);
        var sum = el('summary', 'st-subsec-sum');
        sum.appendChild(el('span', null, grp.title));
        if (hasDirty) sum.appendChild(el('span', 'st-subsec-dot', '•'));
        var inner = el('div', 'st-subsec-b');
        matched.forEach(function (n) { inner.appendChild(n); });
        det.append(sum, inner);
        frag.appendChild(det);
      });
      nodes.forEach(function (n) {
        if (used.indexOf(n) === -1) frag.appendChild(n);
      });
      pBody.appendChild(frag);
    }

    function selectCategory(catId, focusBtn, jumpTarget) {
      if (!railBtns[catId]) catId = 'templates';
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
        var p = elT.closest('details');
        while (p && pane.contains(p)) {
          p.open = true;
          p = p.parentElement ? p.parentElement.closest('details') : null;
        }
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
        if (r.classList.contains('clx-row') || r.classList.contains('st-fs-row') || r.classList.contains('st-label-row') || r.classList.contains('clx-tgl') || r.classList.contains('st-callout') || r.classList.contains('st-slot-box')) {
          var isCh = r.dataset.changed === '1';
          r.classList.toggle('st-unchanged', !isCh);
          if (isCh) visible++;
        }
      });
      container.querySelectorAll('details.st-subsec').forEach(function (det) {
        var anyVis = det.querySelector('[data-changed="1"]');
        det.hidden = !anyVis;
        if (anyVis) det.open = true;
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
        var rb = el('button', 'btn btn--sm', 'Reset');
        rb.type = 'button';
        rb.title = 'Reset ' + sec.label;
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
      var CP = window.CLCanvas && window.CLCanvas.panels;
      if (CP && sec.id === 'add') {
        CP.buildAddPanel(pBody, canvasCtx);
      } else if (CP && sec.id === 'tokens') {
        CP.buildTokensPanel(pBody, canvasCtx);
      } else if (CP && sec.id === 'props') {
        CP.buildPropertiesPanel(pBody, canvasCtx);
      } else if (CP && sec.id === 'page') {
        CP.buildPagePanel(pBody, canvasCtx);
      } else if (CP && sec.id === 'layers') {
        CP.buildLayersPanel(pBody, canvasCtx);
      } else {
        if (CP && sec.id === 'templates') CP.buildStartSection(pBody, canvasCtx);
        var fn = builderPack.builders[sec.id];
        if (fn) fn(pBody);
        groupPaneSections(sec.id, pBody);
      }

      if (changedOnly && !isCanvasMode() && ['templates', 'add', 'tokens', 'props', 'page', 'layers'].indexOf(sec.id) === -1) {
        var hasAny = applyChangedOnlyFilter(pBody);
        if (!hasAny) {
          pBody.appendChild(el('p', 'clx-empty', 'Nothing changed yet.'));
        }
      }
      pane.appendChild(pBody);
      if (api.syncSteppers) api.syncSteppers();
      if (api.renderCards) api.renderCards();
    }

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

    function runSearch() {
      if (isMob()) return;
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
        if (!ok) ok = words.some(function (w) { return hay.indexOf(w) !== -1; });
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
      var vis = visibleSections();
      hits.slice(0, 8).forEach(function (hit) {
        var sec = vis.find(function (s) { return s.id === hit.sec; });
        if (!sec) return;
        var chip = el('button', 'st-hit-chip', sec.shortLabel + (hit.target ? ' → ' + hit.target.replace(/-/g, ' ') : ''));
        chip.type = 'button';
        chip.onclick = function () { selectCategory(hit.sec, false, hit.target || ''); };
        searchHits.appendChild(chip);
      });
      var firstVis = hits.find(function (h) { return vis.some(function (s) { return s.id === h.sec; }); });
      if (firstVis && firstVis.sec !== activeCat) {
        selectCategory(firstVis.sec, false, firstVis.target || '');
      }
    }
    searchInp.oninput = runSearch;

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
      if (e.key === ' ' || e.key === 'Enter') setCompare(false);
    });
    window.addEventListener('blur', function () { setCompare(false); });

    function setInspect(on) {
      inspectActive = !!on;
      inspectBtn.setAttribute('aria-pressed', String(inspectActive));
      document.body.classList.toggle('clx-inspect', inspectActive);
      if (inspectActive && api.track) api.track('inspect_used', { editor_step: 'studio' }, 'inspect_used', 5000);
      if (inspectActive) api.toast('Inspect on — click any cover element to jump to its control');
    }
    inspectBtn.onclick = function () { setInspect(!inspectActive); };

    function jumpFromInspect(catId, target) {
      setInspect(false);
      if (isMob()) {
        mobileCtrl.onInspectJump(catId, target);
      } else {
        selectCategory(catId, false, target);
      }
    }
    var sheetEl = document.getElementById('sheet');
    if (sheetEl) {
      sheetEl.addEventListener('click', function (e) {
        if (!inspectActive || !isOpen || (canvasEd && canvasEd.isActive())) return;
        e.preventDefault();
        e.stopPropagation();
        var t = e.target;
        var elLabel = t.closest('[data-l]');
        if (elLabel) { jumpFromInspect('lines', elLabel.dataset.l); return; }
        var elDate = t.closest('[data-d]');
        if (elDate) { jumpFromInspect('fields', elDate.dataset.d); return; }
        var elField = t.closest('[data-f]');
        if (elField) { jumpFromInspect('fields', elField.dataset.f); return; }
        if (t.closest('.lg,.logo')) { jumpFromInspect('logo', 'logo-height'); return; }
        if (t.closest('.clx-wm,.clx-sig')) { jumpFromInspect('marks', 'wm-mode'); return; }
        if (t.closest('.clx-frame,.art,.fr1,.fr2')) { jumpFromInspect('frame', 'frame-style'); return; }
        if (t.closest('.ttl')) { jumpFromInspect('typography', 'type-title-scale'); return; }
        if (t.closest('.ppl,.cols,.pair,.info,.cb,.box')) { jumpFromInspect('layout', 'layout-gap'); return; }
        jumpFromInspect('bg', 'bg-mode');
      }, true);
    }

    /* Observe #zPct so Studio top bar zoom readout stays 100% synced */
    var mainZPct = document.getElementById('zPct');
    if (mainZPct && window.MutationObserver) {
      new MutationObserver(syncZoom).observe(mainZPct, { childList: true, characterData: true, subtree: true });
    }

    /* Open / close full-screen workspace (moving live #stage into #stCanvasSlot and back) */
    function openWorkspace() {
      if (isOpen) return;
      clearTimeout(closeTimer);
      isOpen = true;
      /* UX rule: "Show changed only" ALWAYS starts OFF every time Studio opens */
      changedOnly = false;
      changedBtn.setAttribute('aria-pressed', 'false');
      if (api.setStudioPref) api.setStudioPref('changedOnly', false);
      applyPanelWidth();
      setSheetState(mobileSheetState);
      syncTplName();
      if (mainStage && mainStage.parentNode !== canvasSlot) canvasSlot.appendChild(mainStage);
      ws.hidden = false;
      ws.classList.remove('is-closing');
      document.body.classList.add('is-studio-open');
      if (canvasEd) canvasEd.setActive(isCanvasMode());
      var visNow = visibleSections();
      if (!visNow.some(function (s) { return s.id === activeCat; })) {
        activeCat = visNow[0] ? visNow[0].id : 'templates';
      }
      requestAnimationFrame(function () {
        ws.classList.add('is-open');
        updateRailDots();
        if (isMob()) {
          mobileCtrl.onOpen();
        } else {
          rebuildPane();
        }
        syncUndoBtns();
        syncZoom();
        syncWarnBar();
        if (api.layoutPreview) api.layoutPreview();
        if (canvasEd && isCanvasMode()) canvasEd.syncOverlay();
      });
    }
    function closeWorkspace() {
      if (!isOpen) return;
      isOpen = false;
      setCompare(false);
      if (inspectActive) setInspect(false);
      if (mobileCtrl) mobileCtrl.onClose();
      if (canvasEd) canvasEd.setActive(false);
      ws.classList.remove('is-open');
      ws.classList.add('is-closing');
      document.body.classList.remove('is-studio-open');
      var done = function () {
        ws.hidden = true;
        ws.classList.remove('is-closing');
        if (mainStage && stageHome && mainStage.parentNode !== stageHome) {
          stageHome.insertBefore(mainStage, stageNextSibling);
        }
        if (api.layoutPreview) api.layoutPreview();
      };
      var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (rm) done();
      else closeTimer = setTimeout(done, 190);
    }

    /* Keyboard shortcuts (ONLY active while Studio is open) */
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      var a = document.activeElement;
      var typing = !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
      if (e.key === 'Escape') {
        if ((shortcutDlg && shortcutDlg.open) || (confirmDlg && confirmDlg.open) || (promptDlg && promptDlg.open)) return;
        if (isCanvasMode() && canvasEd && canvasEd.getSelection().length) return;
        if (inspectActive) { setInspect(false); e.stopPropagation(); return; }
        if (api.closeStudio) api.closeStudio();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchInp.focus(); return; }
      if (isCanvasMode() && canvasEd && !typing) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (!typing) { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); doRedo(); return; }
      if (typing) return;
      if (e.key === '/') { e.preventDefault(); searchInp.focus(); return; }
      if (e.key === '?') {
        e.preventDefault();
        openHelp();
        return;
      }
      if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        var ids = visibleSections().map(function (s) { return s.id; });
        var i = ids.indexOf(activeCat);
        selectCategory(ids[(i + (e.key === 'ArrowDown' ? 1 : ids.length - 1)) % ids.length], true);
        return;
      }
      if (e.key.toLowerCase() === 'i' && !e.ctrlKey && !e.metaKey && !e.altKey) { setInspect(!inspectActive); return; }
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) setCompare(true);
    });
    document.addEventListener('keyup', function (e) {
      if (e.key && e.key.toLowerCase() === 'c' && compareHeld) setCompare(false);
    });

    function flushPendingUndo() {
      if (commitTimer) { clearTimeout(commitTimer); commitTimer = 0; }
      if (lastSnap) { pushUndoSnapshot(lastSnap); lastSnap = ''; }
    }

    mobileCtrl = window.CLStudioMobile ? window.CLStudioMobile.attach({
      ws: ws,
      api: api,
      canvasWrap: canvasWrap,
      canvasSlot: canvasSlot,
      mainStage: mainStage,
      searchInp: searchInp,
      builderPack: builderPack,
      canvasCtx: canvasCtx,
      isOpen: function () { return isOpen; },
      isCanvasMode: isCanvasMode,
      getCanvasEd: function () { return canvasEd; },
      parkSlots: parkSlots,
      flushPendingUndo: flushPendingUndo,
      getTemplateHistory: function () {
        return { undo: undoStack.slice(), redo: redoStack.slice() };
      },
      restoreTemplateHistory: function (hist) {
        undoStack = hist && Array.isArray(hist.undo) ? hist.undo.slice() : [];
        redoStack = hist && Array.isArray(hist.redo) ? hist.redo.slice() : [];
        lastSnap = '';
        if (commitTimer) { clearTimeout(commitTimer); commitTimer = 0; }
        syncUndoBtns();
      },
      commit: commit,
      pushUndo: pushUndo,
      doUndo: doUndo,
      doRedo: doRedo,
      syncAll: function () {
        syncTplName();
        syncZoom();
        syncUndoBtns();
        updateRailDots();
        syncWarnBar();
        if (api.layoutPreview) api.layoutPreview();
        if (canvasEd && isCanvasMode()) canvasEd.syncOverlay();
      },
      rebuildDesktopPane: function () { rebuildPane(); updateRailDots(); syncUndoBtns(); },
      openConfirmDialog: openConfirmDialog,
      openHelp: openHelp,
      triggerResetAll: triggerResetAll,
      switchToCanvasMode: switchToCanvasMode,
      isCompareActive: function () { return compareHeld; },
      setCompare: function (on) { setCompare(on); if (mobileCtrl) mobileCtrl.syncStatusChip(); },
      isInspectActive: function () { return inspectActive; },
      setInspect: function (on) { setInspect(on); if (mobileCtrl) mobileCtrl.syncStatusChip(); },
      isChangedOnly: function () { return changedOnly; },
      toggleChangedOnly: function () {
        changedOnly = !changedOnly;
        changedBtn.setAttribute('aria-pressed', String(changedOnly));
        if (api.setStudioPref) api.setStudioPref('changedOnly', changedOnly);
        updateRailDots();
        return changedOnly;
      },
      isAdvMode: function () { return advMode; },
      toggleAdvMode: function () { toggleAdvMode(); return advMode; }
    }) : null;

    syncUndoBtns();
    applyPanelWidth();

    return {
      rebuild: function () {
        syncTplName();
        syncZoom();
        syncUndoBtns();
        if (isOpen) {
          updateRailDots();
          if (isMob()) mobileCtrl.onExternalRebuild();
          else rebuildPane();
        }
        if (canvasEd && isCanvasMode()) canvasEd.syncOverlay();
      },
      updateBadges: updateRailDots,
      syncMeta: function () { syncTplName(); syncZoom(); if (mobileCtrl) mobileCtrl.syncZoom(); },
      syncCanvasOverlay: function () { if (canvasEd && isCanvasMode()) canvasEd.syncOverlay(); },
      convertTemplate: function (tplId) { convertCurrentTemplate(null, tplId); },
      isCanvasActive: isCanvasMode,
      onTabLeave: closeWorkspace,
      onTabEnter: openWorkspace
    };
  }

  window.CLStudio = { mount: mount };
})();
