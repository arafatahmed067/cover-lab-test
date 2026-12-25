/* CoverLab Open Canvas Editor — Interactive Manipulation Controller
 * Handles click/shift/marquee selection, drag-move, 8-handle resize (Shift keeps ratio),
 * rotation handle (Shift snaps 15°), smart snap guides, grid, bleed warning, arrow nudge,
 * double-click inline text & two-way field editing, context menu / long-press, pinch-zoom,
 * two-finger pan, copy/paste/duplicate/delete, group/ungroup, and 60-step undo/redo.
 */
(function (root) {
  'use strict';

  var M = root.CLCanvas && root.CLCanvas.model;
  var T = root.CLCanvas && root.CLCanvas.templates;
  if (!M || !T) return;

  function createEditor(opts) {
    var getDoc = opts.getDoc;         // () => CV doc | null
    var setDoc = opts.setDoc;         // (nextDoc, meta) => void
    var getScale = opts.getScale;     // () => number
    var setScale = opts.setScale;     // (scale) => void
    var getStage = opts.getStage;     // () => #stage element
    var getPageEl = opts.getPageEl;   // () => current .clc-page element
    var onFormField = opts.onFormField; // (binding, value) => void
    var onSelect = opts.onSelect;     // (ids) => void
    var onChange = opts.onChange;     // () => void (rerender panels/layers)
    var toast = opts.toast || function () {};

    var selectedIds = [];
    var editingId = null;
    var hoverId = null;
    var activeGuides = [];
    var clipboard = null;
    var active = false;
    var undoStack = [];
    var redoStack = [];
    var overlay = null;
    var selBox = null;
    var hoverBox = null;
    var marqueeEl = null;
    var ctxMenu = null;
    var boundStage = null;
    var longPressTimer = 0;

    function snapshotDoc() {
      var d = getDoc();
      return d ? JSON.stringify(d) : '';
    }

    function pushUndo(beforeStr) {
      if (!beforeStr) return;
      if (undoStack.length && undoStack[undoStack.length - 1] === beforeStr) return;
      undoStack.push(beforeStr);
      if (undoStack.length > M.MAX_UNDO) undoStack.shift();
      redoStack.length = 0;
    }

    function commit(mutator, skipUndo, beforeOverride) {
      var doc = getDoc();
      if (!doc) return;
      var before = beforeOverride || snapshotDoc();
      var next = M.clone(doc);
      mutator(next);
      next.dirty = true;
      M.normalizeZ(next.elements);
      if (!skipUndo) pushUndo(before);
      setDoc(next, { render: true });
      selectedIds = selectedIds.filter(function (id) { return !!M.findElement(next, id); });
      syncOverlay();
      if (onChange) onChange();
    }

    function undo() {
      if (!undoStack.length) return false;
      var cur = snapshotDoc();
      if (cur) redoStack.push(cur);
      var prev = JSON.parse(undoStack.pop());
      setDoc(prev, { render: true });
      selectedIds = selectedIds.filter(function (id) { return !!M.findElement(prev, id); });
      editingId = null;
      syncOverlay();
      if (onChange) onChange();
      toast('Undid canvas action');
      return true;
    }

    function redo() {
      if (!redoStack.length) return false;
      var cur = snapshotDoc();
      if (cur) undoStack.push(cur);
      var next = JSON.parse(redoStack.pop());
      setDoc(next, { render: true });
      selectedIds = selectedIds.filter(function (id) { return !!M.findElement(next, id); });
      editingId = null;
      syncOverlay();
      if (onChange) onChange();
      toast('Redid canvas action');
      return true;
    }

    function clearHistory() {
      undoStack.length = 0;
      redoStack.length = 0;
    }

    function getSelectedElements() {
      var doc = getDoc();
      if (!doc) return [];
      return doc.elements.filter(function (e) { return selectedIds.indexOf(e.id) >= 0; });
    }

    function setSelection(ids, silent) {
      var doc = getDoc();
      selectedIds = doc ? ids.filter(function (id) { return !!M.findElement(doc, id); }) : [];
      if (editingId && selectedIds.indexOf(editingId) < 0) stopEditing();
      syncOverlay();
      if (!silent && onSelect) onSelect(selectedIds.slice());
    }

    function ensureOverlay() {
      var pageEl = getPageEl();
      if (!pageEl || !pageEl.classList.contains('clc-page')) return null;
      if (overlay && overlay.parentNode === pageEl) return overlay;
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = document.createElement('div');
      overlay.className = 'clc-overlay no-export' + (active ? ' is-active' : '');
      overlay.setAttribute('aria-hidden', 'true');
      pageEl.appendChild(overlay);
      return overlay;
    }

    function clearGuides() {
      activeGuides = [];
      if (overlay) overlay.querySelectorAll('.clc-guide-line').forEach(function (g) { g.remove(); });
    }

    function renderGuides() {
      if (!overlay) return;
      overlay.querySelectorAll('.clc-guide-line').forEach(function (g) { g.remove(); });
      activeGuides.forEach(function (g) {
        var ln = document.createElement('div');
        ln.className = 'clc-guide-line axis-' + g.axis;
        if (g.axis === 'x') ln.style.left = g.pos + 'px';
        else ln.style.top = g.pos + 'px';
        overlay.appendChild(ln);
      });
    }

    function syncOverlay() {
      var doc = getDoc();
      var ov = ensureOverlay();
      if (!ov) return;
      ov.classList.toggle('is-active', active && !editingId);
      ov.textContent = '';

      if (!doc || !active) return;

      // Optional grid
      if (doc.page.showGrid) {
        var grid = document.createElement('div');
        grid.className = 'clc-grid';
        ov.appendChild(grid);
      }

      // Hover outline
      if (hoverId && selectedIds.indexOf(hoverId) < 0 && !editingId) {
        var he = M.findElement(doc, hoverId);
        if (he && !he.hidden) {
          hoverBox = document.createElement('div');
          hoverBox.className = 'clc-hover-outline';
          hoverBox.style.left = he.x + 'px';
          hoverBox.style.top = he.y + 'px';
          hoverBox.style.width = he.w + 'px';
          hoverBox.style.height = he.h + 'px';
          if (he.rotation) hoverBox.style.transform = 'rotate(' + he.rotation + 'deg)';
          ov.appendChild(hoverBox);
        }
      }

      // Selection box + handles
      var sel = getSelectedElements();
      if (sel.length === 1 && !editingId) {
        var el = sel[0];
        var bleed = doc.page.showBleed && M.isOutOfPage(el);
        selBox = document.createElement('div');
        selBox.className = 'clc-sel-box' + (el.locked ? ' is-locked' : '') + (bleed ? ' is-bleed' : '');
        selBox.dataset.selFor = el.id;
        selBox.style.left = el.x + 'px';
        selBox.style.top = el.y + 'px';
        selBox.style.width = el.w + 'px';
        selBox.style.height = el.h + 'px';
        if (el.rotation) selBox.style.transform = 'rotate(' + el.rotation + 'deg)';
        if (bleed) {
          var bt = document.createElement('span');
          bt.className = 'clc-bleed-tag';
          bt.textContent = 'Outside A4 page';
          selBox.appendChild(bt);
        }
        if (!el.locked) {
          ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (dir) {
            var h = document.createElement('div');
            h.className = 'clc-handle h-' + dir;
            h.dataset.resize = dir;
            h.title = 'Resize (Shift keeps ratio)';
            selBox.appendChild(h);
          });
          var rot = document.createElement('div');
          rot.className = 'clc-handle-rot';
          rot.dataset.rotate = '1';
          rot.title = 'Rotate (Shift snaps 15°)';
          rot.textContent = '↻';
          selBox.appendChild(rot);
        }
        ov.appendChild(selBox);
      } else if (sel.length > 1) {
        var box = M.getSelectionBounds(sel);
        if (box) {
          var bleedMulti = doc.page.showBleed && sel.some(M.isOutOfPage);
          selBox = document.createElement('div');
          selBox.className = 'clc-sel-box is-multi' + (bleedMulti ? ' is-bleed' : '');
          selBox.style.left = box.left + 'px';
          selBox.style.top = box.top + 'px';
          selBox.style.width = box.w + 'px';
          selBox.style.height = box.h + 'px';
          if (bleedMulti) {
            var bm = document.createElement('span');
            bm.className = 'clc-bleed-tag';
            bm.textContent = 'Outside A4 page';
            selBox.appendChild(bm);
          }
          ov.appendChild(selBox);
        }
      }

      renderGuides();
    }

    function pagePoint(clientX, clientY) {
      var pageEl = getPageEl();
      if (!pageEl) return { x: 0, y: 0 };
      var r = pageEl.getBoundingClientRect();
      var sc = getScale() || 1;
      return { x: (clientX - r.left) / sc, y: (clientY - r.top) / sc };
    }

    /* Hit test top-most non-hidden element at page coordinates (x, y) */
    function hitTest(px, py) {
      var doc = getDoc();
      if (!doc) return null;
      var sorted = doc.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
      for (var i = 0; i < sorted.length; i++) {
        var el = sorted[i];
        if (el.hidden) continue;
        // Inverse-rotate point into element local frame
        var cx = el.x + el.w / 2, cy = el.y + el.h / 2;
        var rad = -(el.rotation || 0) * Math.PI / 180;
        var dx = px - cx, dy = py - cy;
        var lx = dx * Math.cos(rad) - dy * Math.sin(rad) + el.w / 2;
        var ly = dx * Math.sin(rad) + dy * Math.cos(rad) + el.h / 2;
        if (lx >= -3 && lx <= el.w + 3 && ly >= -3 && ly <= el.h + 3) return el;
      }
      return null;
    }

    /* Double-click inline editing (supports two-way binding on field elements) */
    function startEditing(el) {
      if (!el || el.locked || (el.type !== 'text' && el.type !== 'field')) return;
      var pageEl = getPageEl();
      var node = pageEl && pageEl.querySelector('[data-clc-id="' + el.id + '"]');
      if (!node) return;
      var editable = el.type === 'text' ? node.querySelector('[data-clc-text="1"]') : node.querySelector('[data-clc-val]');
      if (!editable) return;
      if (el.type === 'field' && (el.binding === 'submissionDate' || el.binding === 'performDate')) {
        toast('Edit dates using the form date picker');
        return;
      }
      editingId = el.id;
      node.classList.add('is-editing');
      editable.contentEditable = 'true';
      editable.spellcheck = false;
      syncOverlay();
      editable.focus();
      var beforeSnap = snapshotDoc();

      function finish() {
        editable.removeEventListener('blur', finish);
        editable.removeEventListener('input', onInp);
        editable.removeEventListener('keydown', onKey);
        editable.removeAttribute('contenteditable');
        node.classList.remove('is-editing');
        var val = editable.textContent || '';
        editingId = null;
        if (el.type === 'text') {
          commit(function (d) {
            var target = M.findElement(d, el.id);
            if (target) target.text = val;
          }, false, beforeSnap);
        } else if (el.type === 'field' && onFormField) {
          onFormField(el.binding, val);
          T.fitAutoFields(getPageEl(), getDoc());
        }
        syncOverlay();
      }
      function onInp() {
        if (el.type === 'field' && onFormField) {
          onFormField(el.binding, editable.textContent || '');
        }
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); editable.blur(); }
        if (e.key === 'Enter' && el.type === 'field' && el.binding !== 'workTitle') { e.preventDefault(); editable.blur(); }
        e.stopPropagation();
      }
      editable.addEventListener('blur', finish);
      editable.addEventListener('input', onInp);
      editable.addEventListener('keydown', onKey);
    }

    function stopEditing() {
      var ae = document.activeElement;
      if (ae && ae.isContentEditable && getPageEl() && getPageEl().contains(ae)) ae.blur();
      editingId = null;
    }

    /* Context menu */
    function closeCtxMenu() {
      if (ctxMenu) ctxMenu.hidden = true;
    }

    function openCtxMenu(clientX, clientY) {
      var doc = getDoc();
      if (!doc || !active) return;
      if (!ctxMenu) {
        ctxMenu = document.createElement('div');
        ctxMenu.className = 'clc-ctx no-export';
        ctxMenu.setAttribute('role', 'menu');
        ctxMenu.hidden = true;
        document.body.appendChild(ctxMenu);
      }
      ctxMenu.textContent = '';
      var sel = getSelectedElements();
      var one = sel.length === 1 ? sel[0] : null;
      var addItem = function (label, kbd, disabled, danger, fn) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitem');
        b.disabled = !!disabled;
        if (danger) b.className = 'is-danger';
        var sp = document.createElement('span'); sp.textContent = label;
        b.appendChild(sp);
        if (kbd) { var k = document.createElement('kbd'); k.textContent = kbd; b.appendChild(k); }
        b.onclick = function () { closeCtxMenu(); fn(); };
        ctxMenu.appendChild(b);
      };
      addItem('Duplicate', 'Ctrl+D', !sel.length, false, duplicateSelected);
      addItem('Copy', 'Ctrl+C', !sel.length, false, copySelected);
      addItem('Paste', 'Ctrl+V', !clipboard, false, pasteClipboard);
      ctxMenu.appendChild(document.createElement('hr'));
      addItem('Bring forward', '', !one, false, function () { commit(function (d) { M.moveLayer(d, one.id, 'up'); }); });
      addItem('Send backward', '', !one, false, function () { commit(function (d) { M.moveLayer(d, one.id, 'down'); }); });
      addItem('Bring to front', '', !one, false, function () { commit(function (d) { M.moveLayer(d, one.id, 'front'); }); });
      addItem('Send to back', '', !one, false, function () { commit(function (d) { M.moveLayer(d, one.id, 'back'); }); });
      ctxMenu.appendChild(document.createElement('hr'));
      if (sel.length >= 2) {
        addItem('Group selected', 'Ctrl+G', false, false, groupSelected);
      } else if (one && one.type === 'group') {
        addItem('Ungroup', 'Ctrl+Shift+G', false, false, ungroupSelected);
      }
      if (one) {
        addItem(one.locked ? 'Unlock' : 'Lock', '', false, false, function () {
          commit(function (d) { var t = M.findElement(d, one.id); if (t) t.locked = !t.locked; });
        });
        addItem(one.hidden ? 'Show' : 'Hide', '', false, false, function () {
          commit(function (d) { var t = M.findElement(d, one.id); if (t) t.hidden = !t.hidden; });
        });
      }
      ctxMenu.appendChild(document.createElement('hr'));
      addItem('Delete', 'Del', !sel.length || sel.every(function (e) { return e.locked; }), true, deleteSelected);

      ctxMenu.hidden = false;
      var w = 200, h = ctxMenu.offsetHeight || 260;
      ctxMenu.style.left = Math.min(window.innerWidth - w - 8, Math.max(8, clientX)) + 'px';
      ctxMenu.style.top = Math.min(window.innerHeight - h - 8, Math.max(8, clientY)) + 'px';
    }

    /* Actions */
    function duplicateSelected() {
      var sel = getSelectedElements();
      if (!sel.length) return;
      var newIds = [];
      commit(function (d) {
        sel.forEach(function (el) {
          var c = M.duplicateElement(el, 18, d);
          d.elements.push(c);
          newIds.push(c.id);
        });
      });
      setSelection(newIds);
    }
    function copySelected() {
      var sel = getSelectedElements();
      if (!sel.length) return;
      clipboard = M.clone(sel);
      toast('Copied ' + sel.length + (sel.length === 1 ? ' element' : ' elements'));
    }
    function pasteClipboard() {
      if (!clipboard || !clipboard.length) return;
      var newIds = [];
      commit(function (d) {
        clipboard.forEach(function (el) {
          var c = M.duplicateElement(el, 22, d);
          d.elements.push(c);
          newIds.push(c.id);
        });
      });
      setSelection(newIds);
      toast('Pasted');
    }
    function deleteSelected() {
      var sel = getSelectedElements().filter(function (e) { return !e.locked; });
      if (!sel.length) return;
      var delIds = sel.map(function (e) { return e.id; });
      commit(function (d) {
        d.elements = d.elements.filter(function (e) { return delIds.indexOf(e.id) < 0; });
      });
      setSelection([]);
      toast('Deleted ' + delIds.length + (delIds.length === 1 ? ' element' : ' elements'), { label: 'Undo', fn: undo });
    }
    function groupSelected() {
      if (selectedIds.length < 2) return;
      var newId = null;
      commit(function (d) {
        var g = M.groupElements(d, selectedIds);
        if (g) newId = g.id;
      });
      if (newId) setSelection([newId]);
    }
    function ungroupSelected() {
      var sel = getSelectedElements();
      if (sel.length !== 1 || sel[0].type !== 'group') return;
      var ids = [];
      commit(function (d) {
        ids = M.ungroupElement(d, sel[0].id);
      });
      if (ids.length) setSelection(ids);
    }

    /* Pointer interactions (drag, resize, rotate, marquee, pinch-zoom, two-finger pan) */
    var dragState = null;
    var touchPts = new Map();
    var pinchStart = null;

    function onStagePointerDown(e) {
      closeCtxMenu();
      if (!active || !getDoc() || !getDoc().enabled || editingId) return;
      var pageEl = getPageEl();
      if (!pageEl || !pageEl.classList.contains('clc-page')) return;

      if (e.pointerType === 'touch') {
        touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touchPts.size === 2) {
          var arr = Array.from(touchPts.values());
          var stg = getStage();
          pinchStart = {
            dist: Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y) || 1,
            scale: getScale() || 1,
            mx: (arr[0].x + arr[1].x) / 2,
            my: (arr[0].y + arr[1].y) / 2,
            sl: stg ? stg.scrollLeft : 0,
            st: stg ? stg.scrollTop : 0
          };
          dragState = null;
          clearTimeout(longPressTimer);
          return;
        }
      }

      if (e.button === 2) return; // contextmenu handles right-click
      var pt = pagePoint(e.clientX, e.clientY);
      var doc = getDoc();

      // Check resize handle
      var rh = e.target.closest && e.target.closest('[data-resize]');
      if (rh && selectedIds.length === 1) {
        var rel = M.findElement(doc, selectedIds[0]);
        if (rel && !rel.locked) {
          e.preventDefault(); e.stopPropagation();
          dragState = {
            mode: 'resize', dir: rh.dataset.resize, id: rel.id,
            sx: pt.x, sy: pt.y, orig: M.clone(rel), before: snapshotDoc()
          };
          try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
          return;
        }
      }

      // Check rotate handle
      var rotH = e.target.closest && e.target.closest('[data-rotate]');
      if (rotH && selectedIds.length === 1) {
        var roel = M.findElement(doc, selectedIds[0]);
        if (roel && !roel.locked) {
          e.preventDefault(); e.stopPropagation();
          var cx = roel.x + roel.w / 2, cy = roel.y + roel.h / 2;
          dragState = {
            mode: 'rotate', id: roel.id, cx: cx, cy: cy,
            origRot: roel.rotation || 0,
            startAngle: Math.atan2(pt.y - cy, pt.x - cx) * 180 / Math.PI,
            before: snapshotDoc()
          };
          try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
          return;
        }
      }

      // Only handle pointer inside the page or overlay
      if (!pageEl.contains(e.target)) {
        if (selectedIds.length) setSelection([]);
        return;
      }

      var hit = hitTest(pt.x, pt.y);
      if (hit) {
        e.preventDefault(); e.stopPropagation();
        if (e.shiftKey) {
          var idx = selectedIds.indexOf(hit.id);
          if (idx >= 0) setSelection(selectedIds.filter(function (x) { return x !== hit.id; }));
          else setSelection(selectedIds.concat([hit.id]));
        } else if (selectedIds.indexOf(hit.id) < 0) {
          setSelection([hit.id]);
        }
        var movable = getSelectedElements().filter(function (x) { return !x.locked; });
        if (movable.length) {
          dragState = {
            mode: 'move', sx: pt.x, sy: pt.y, moved: false,
            origs: movable.map(function (x) { return { id: x.id, x: x.x, y: x.y }; }),
            before: snapshotDoc()
          };
        }
        if (e.pointerType === 'touch') {
          clearTimeout(longPressTimer);
          var lx = e.clientX, ly = e.clientY;
          longPressTimer = setTimeout(function () {
            if (dragState && !dragState.moved) { dragState = null; openCtxMenu(lx, ly); }
          }, 520);
        }
      } else {
        // Marquee drag on empty canvas
        if (!e.shiftKey) setSelection([]);
        dragState = { mode: 'marquee', sx: pt.x, sy: pt.y, x: pt.x, y: pt.y, moved: false };
      }
    }

    function onStagePointerMove(e) {
      if (e.pointerType === 'touch' && touchPts.has(e.pointerId)) {
        touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touchPts.size === 2 && pinchStart) {
          var arr = Array.from(touchPts.values());
          var dist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
          var nextScale = M.clamp(pinchStart.scale * (dist / pinchStart.dist), 0.25, 2.2);
          if (setScale) setScale(nextScale);
          var stg = getStage();
          if (stg) {
            var mx = (arr[0].x + arr[1].x) / 2, my = (arr[0].y + arr[1].y) / 2;
            stg.scrollLeft = pinchStart.sl - (mx - pinchStart.mx);
            stg.scrollTop = pinchStart.st - (my - pinchStart.my);
          }
          return;
        }
      }
      if (!active || !getDoc()) return;
      var pt = pagePoint(e.clientX, e.clientY);

      if (!dragState) {
        if (e.pointerType === 'mouse' && getPageEl() && getPageEl().contains(e.target) && !editingId) {
          var h = hitTest(pt.x, pt.y);
          var nextH = h ? h.id : null;
          if (nextH !== hoverId) { hoverId = nextH; syncOverlay(); }
        }
        return;
      }

      var doc = getDoc();
      var pageEl = getPageEl();

      if (dragState.mode === 'move') {
        var dx = pt.x - dragState.sx, dy = pt.y - dragState.sy;
        if (Math.hypot(dx, dy) > 2) { dragState.moved = true; clearTimeout(longPressTimer); }
        if (!dragState.moved) return;

        // Smart snap based on selection bounds
        activeGuides = [];
        if (doc.page.snap && !e.altKey) {
          var moveIds = dragState.origs.map(function (o) { return o.id; });
          var shifted = dragState.origs.map(function (o) {
            var el = M.findElement(doc, o.id);
            return { x: o.x + dx, y: o.y + dy, w: el.w, h: el.h, rotation: el.rotation };
          });
          var box = M.getSelectionBounds(shifted);
          var others = doc.elements.filter(function (el) { return moveIds.indexOf(el.id) < 0; });
          var snap = M.computeSnap(box, others, doc.page, 6);
          dx += snap.dx; dy += snap.dy;
          activeGuides = snap.guides;
        }

        dragState.origs.forEach(function (o) {
          var el = M.findElement(doc, o.id);
          if (!el) return;
          el.x = M.round1(o.x + dx);
          el.y = M.round1(o.y + dy);
          var node = pageEl.querySelector('[data-clc-id="' + el.id + '"]');
          if (node) { node.style.left = el.x + 'px'; node.style.top = el.y + 'px'; }
        });
        syncOverlay();
      } else if (dragState.mode === 'resize') {
        var el = M.findElement(doc, dragState.id);
        if (!el) return;
        var orig = dragState.orig;
        var dir = dragState.dir;
        var rdx = pt.x - dragState.sx, rdy = pt.y - dragState.sy;
        var nx = orig.x, ny = orig.y, nw = orig.w, nh = orig.h;
        var ratio = orig.w / Math.max(1, orig.h);
        if (dir.indexOf('e') >= 0) nw = Math.max(12, orig.w + rdx);
        if (dir.indexOf('w') >= 0) { nw = Math.max(12, orig.w - rdx); nx = orig.x + (orig.w - nw); }
        if (dir.indexOf('s') >= 0) nh = Math.max(6, orig.h + rdy);
        if (dir.indexOf('n') >= 0) { nh = Math.max(6, orig.h - rdy); ny = orig.y + (orig.h - nh); }
        if (e.shiftKey && dir.length === 2) {
          if (nw / Math.max(1, nh) > ratio) nw = nh * ratio;
          else nh = nw / ratio;
          if (dir.indexOf('w') >= 0) nx = orig.x + (orig.w - nw);
          if (dir.indexOf('n') >= 0) ny = orig.y + (orig.h - nh);
        }
        el.x = M.round1(nx); el.y = M.round1(ny); el.w = M.round1(nw); el.h = M.round1(nh);
        var rNode = pageEl.querySelector('[data-clc-id="' + el.id + '"]');
        if (rNode) {
          rNode.style.left = el.x + 'px'; rNode.style.top = el.y + 'px';
          rNode.style.width = el.w + 'px'; rNode.style.height = el.h + 'px';
          if (el.type === 'shape') {
            var shWrap = rNode.querySelector('.clc-el-shape');
            if (shWrap) shWrap.innerHTML = T.shapeSvgMarkup(el);
          }
          if (el.autoFit) T.fitAutoFields(pageEl, doc);
        }
        syncOverlay();
      } else if (dragState.mode === 'rotate') {
        var rel = M.findElement(doc, dragState.id);
        if (!rel) return;
        var ang = Math.atan2(pt.y - dragState.cy, pt.x - dragState.cx) * 180 / Math.PI;
        var rot = dragState.origRot + (ang - dragState.startAngle);
        if (e.shiftKey) rot = Math.round(rot / 15) * 15;
        rot = ((rot + 180) % 360 + 360) % 360 - 180;
        rel.rotation = M.round1(rot);
        var rotNode = pageEl.querySelector('[data-clc-id="' + rel.id + '"]');
        if (rotNode) rotNode.style.transform = 'rotate(' + rel.rotation + 'deg)';
        syncOverlay();
        if (selBox) {
          var tag = selBox.querySelector('.clc-rot-tag') || document.createElement('span');
          tag.className = 'clc-rot-tag';
          tag.textContent = rel.rotation + '°';
          if (!tag.parentNode) selBox.appendChild(tag);
        }
      } else if (dragState.mode === 'marquee') {
        dragState.x = pt.x; dragState.y = pt.y;
        dragState.moved = Math.hypot(pt.x - dragState.sx, pt.y - dragState.sy) > 4;
        if (dragState.moved && overlay) {
          if (!marqueeEl || !marqueeEl.parentNode) {
            marqueeEl = document.createElement('div');
            marqueeEl.className = 'clc-marquee';
            overlay.appendChild(marqueeEl);
          }
          marqueeEl.style.left = Math.min(dragState.sx, dragState.x) + 'px';
          marqueeEl.style.top = Math.min(dragState.sy, dragState.y) + 'px';
          marqueeEl.style.width = Math.abs(dragState.x - dragState.sx) + 'px';
          marqueeEl.style.height = Math.abs(dragState.y - dragState.sy) + 'px';
        }
      }
    }

    function onStagePointerUp(e) {
      touchPts.delete(e.pointerId);
      if (touchPts.size < 2) pinchStart = null;
      clearTimeout(longPressTimer);
      if (!dragState) return;
      var ds = dragState;
      dragState = null;
      clearGuides();

      var doc = getDoc();
      if (ds.mode === 'move' && ds.moved) {
        pushUndo(ds.before);
        doc.dirty = true;
        setDoc(doc, { render: false });
        syncOverlay();
        if (onChange) onChange();
      } else if (ds.mode === 'resize' || ds.mode === 'rotate') {
        pushUndo(ds.before);
        doc.dirty = true;
        setDoc(doc, { render: false });
        syncOverlay();
        if (onChange) onChange();
      } else if (ds.mode === 'marquee' && ds.moved) {
        var ml = Math.min(ds.sx, ds.x), mt = Math.min(ds.sy, ds.y);
        var mr = Math.max(ds.sx, ds.x), mb = Math.max(ds.sy, ds.y);
        var hits = doc.elements.filter(function (el) {
          if (el.hidden) return false;
          var b = M.getRotatedBounds(el);
          return b.right >= ml && b.left <= mr && b.bottom >= mt && b.top <= mb;
        }).map(function (el) { return el.id; });
        setSelection(e.shiftKey ? Array.from(new Set(selectedIds.concat(hits))) : hits);
      }
    }

    function onStageDblClick(e) {
      if (!active || !getDoc() || !getDoc().enabled) return;
      var pageEl = getPageEl();
      if (!pageEl || !pageEl.contains(e.target)) return;
      var pt = pagePoint(e.clientX, e.clientY);
      var hit = hitTest(pt.x, pt.y);
      if (!hit) return;
      if (hit.type === 'text' || hit.type === 'field') {
        e.preventDefault(); e.stopPropagation();
        setSelection([hit.id]);
        startEditing(hit);
      } else if (hit.type === 'group') {
        toast('Double-clicked a group — click Ungroup to edit items inside');
      }
    }

    function onStageContextMenu(e) {
      if (!active || !getDoc() || !getDoc().enabled) return;
      var pageEl = getPageEl();
      if (!pageEl || !pageEl.contains(e.target)) return;
      e.preventDefault();
      var pt = pagePoint(e.clientX, e.clientY);
      var hit = hitTest(pt.x, pt.y);
      if (hit && selectedIds.indexOf(hit.id) < 0) setSelection([hit.id]);
      openCtxMenu(e.clientX, e.clientY);
    }

    function onKeyDown(e) {
      if (!active || !getDoc() || !getDoc().enabled || editingId) return;
      var ae = document.activeElement;
      if (ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable)) return;
      var mod = e.ctrlKey || e.metaKey;
      var k = e.key.toLowerCase();
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && k === 'y') { e.preventDefault(); redo(); return; }
      if (mod && k === 'd') { e.preventDefault(); duplicateSelected(); return; }
      if (mod && k === 'c') { if (selectedIds.length) { e.preventDefault(); copySelected(); } return; }
      if (mod && k === 'v') { if (clipboard) { e.preventDefault(); pasteClipboard(); } return; }
      if (mod && k === 'g') { e.preventDefault(); if (e.shiftKey) ungroupSelected(); else groupSelected(); return; }
      if (mod && k === 'a') {
        e.preventDefault();
        setSelection(getDoc().elements.filter(function (x) { return !x.hidden; }).map(function (x) { return x.id; }));
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length) {
        e.preventDefault(); deleteSelected(); return;
      }
      if (e.key === 'Escape') {
        if (ctxMenu && !ctxMenu.hidden) { closeCtxMenu(); e.stopPropagation(); return; }
        if (selectedIds.length) { setSelection([]); e.stopPropagation(); }
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) >= 0 && selectedIds.length) {
        e.preventDefault();
        var step = e.shiftKey ? 10 : 1;
        var dx = e.key === 'ArrowLeft' ? -step : (e.key === 'ArrowRight' ? step : 0);
        var dy = e.key === 'ArrowUp' ? -step : (e.key === 'ArrowDown' ? step : 0);
        commit(function (d) {
          d.elements.forEach(function (el) {
            if (selectedIds.indexOf(el.id) >= 0 && !el.locked) {
              el.x = M.round1(el.x + dx);
              el.y = M.round1(el.y + dy);
            }
          });
        });
      }
    }

    function onGlobalClick(e) {
      if (ctxMenu && !ctxMenu.hidden && !ctxMenu.contains(e.target)) closeCtxMenu();
    }

    function attach() {
      var stg = getStage();
      if (!stg || boundStage === stg) return;
      boundStage = stg;
      stg.addEventListener('pointerdown', onStagePointerDown);
      window.addEventListener('pointermove', onStagePointerMove);
      window.addEventListener('pointerup', onStagePointerUp);
      window.addEventListener('pointercancel', onStagePointerUp);
      stg.addEventListener('dblclick', onStageDblClick);
      stg.addEventListener('contextmenu', onStageContextMenu);
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('click', onGlobalClick);
    }

    function setActive(on) {
      active = !!on;
      attach();
      if (!active) {
        stopEditing();
        closeCtxMenu();
        hoverId = null;
      }
      syncOverlay();
    }

    return {
      attach: attach,
      setActive: setActive,
      isActive: function () { return active; },
      syncOverlay: syncOverlay,
      commit: commit,
      undo: undo,
      redo: redo,
      canUndo: function () { return undoStack.length > 0; },
      canRedo: function () { return redoStack.length > 0; },
      clearHistory: clearHistory,
      getHistory: function () {
        return { undo: undoStack.slice(), redo: redoStack.slice() };
      },
      restoreHistory: function (hist) {
        undoStack = hist && Array.isArray(hist.undo) ? hist.undo.slice() : [];
        redoStack = hist && Array.isArray(hist.redo) ? hist.redo.slice() : [];
      },
      getSelection: function () { return selectedIds.slice(); },
      getSelectedElements: getSelectedElements,
      setSelection: setSelection,
      duplicateSelected: duplicateSelected,
      copySelected: copySelected,
      pasteClipboard: pasteClipboard,
      deleteSelected: deleteSelected,
      groupSelected: groupSelected,
      ungroupSelected: ungroupSelected,
      startEditing: startEditing,
      stopEditing: stopEditing
    };
  }

  root.CLCanvas = root.CLCanvas || {};
  root.CLCanvas.createEditor = createEditor;
})(typeof window !== 'undefined' ? window : globalThis);
