/* CoverLab v5.12.0 — Student Workflows Module
 * Pure vanilla JS, zero dependencies, attaches to window.CLWorkflows.
 * Covers: Start chooser (D1), Preflight check (D3), Export presets (D4),
 * My profile & Next one (D6), Department share link (D7), Batch CSV -> ZIP (D8),
 * EN/BN toggle (D9), Theme-menu Effects toggle (F9), visualViewport keyboard guard (F12).
 */
(function (root) {
  'use strict';

  var T = root.CLTrust;
  var I18N = root.CLI18n;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function getApp() {
    return root.CLApp || null;
  }

  function closeModal(dlg) {
    if (!dlg) return;
    try {
      if (dlg.open && dlg.close) dlg.close();
      else dlg.open = false;
    } catch (e) {
      dlg.removeAttribute('open');
    }
  }

  function openModal(dlg) {
    if (!dlg) return;
    try {
      if (dlg.showModal && !dlg.open) dlg.showModal();
      else dlg.open = true;
    } catch (e) {
      dlg.setAttribute('open', '');
    }
  }

  function makeDialog(id, titleText) {
    var existing = document.getElementById(id);
    if (existing) return existing;
    var dlg = el('dialog', 'clw-dlg');
    dlg.id = id;
    dlg.setAttribute('aria-labelledby', id + 'Title');
    document.body.appendChild(dlg);
    return dlg;
  }

  function dialogChrome(dlg, titleText) {
    dlg.textContent = '';
    var inner = el('div', 'dlg-in clw-dlg-in');
    var h = el('div', 'dlg-h');
    var title = el('h2', null, titleText);
    title.id = dlg.id + 'Title';
    var x = el('button', 'btn btn--icon', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.onclick = function () { closeModal(dlg); };
    h.append(title, x);
    inner.appendChild(h);
    dlg.appendChild(inner);
    return inner;
  }

  /* -------------------------------------------------------------------------
   * D3: Preflight Check Modal
   * ------------------------------------------------------------------------- */
  function openPreflight(onExportAnyway) {
    var app = getApp();
    if (!app) return;
    var dlg = makeDialog('clwPreflightDlg', 'Cover check');
    var inner = dialogChrome(dlg, 'Before you export');

    var S = app.getS();
    var D = app.getD();
    var X = app.getX();
    var CV = app.getCV();
    var page = app.getPageEl();
    var issues = [];

    if (T && T.runPreflight) {
      var res = T.runPreflight({ S: S, D: D, X: X, CV: CV && CV.enabled ? CV : null, page: page });
      issues = res.issues || [];
    }

    if (page && !issues.some(function (i) { return i.id === 'tpl-overflow' || i.id === 'cv-out'; })) {
      var ofw = document.getElementById('ofWarn');
      if (ofw && !ofw.hidden) {
        issues.push({
          id: 'tpl-overflow',
          severity: 'warn',
          title: 'Some text may be clipped at the bottom of the cover',
          detail: 'Shorten long lines or reduce a text size so nothing gets cut off.',
          fixLabel: 'Open Design',
          fixAction: { type: 'openDesign' }
        });
      }
    }

    if (!issues.length) {
      var okBox = el('div', 'clw-ok-box');
      okBox.appendChild(el('strong', null, 'Looks ready to submit.'));
      okBox.appendChild(el('p', null, 'No missing required fields, contrast warnings, or page overflow detected.'));
      inner.appendChild(okBox);
    } else {
      var list = el('ul', 'clw-issue-list');
      issues.forEach(function (iss) {
        var sev = iss.severity || iss.level || 'warn';
        var li = el('li', 'clw-issue is-' + sev);
        var txtWrap = el('div', 'clw-issue-txt');
        txtWrap.appendChild(el('strong', null, iss.title || iss.msg || 'Check item'));
        if (iss.detail) txtWrap.appendChild(el('small', null, iss.detail));
        li.appendChild(txtWrap);
        if (iss.fixAction && iss.fixLabel) {
          var fix = el('button', 'btn btn--sm', iss.fixLabel);
          fix.type = 'button';
          fix.onclick = function () {
            closeModal(dlg);
            var act = iss.fixAction;
            if (act.type === 'focusField' && act.field) {
              app.jumpToField(act.field);
            } else if (act.type === 'snapInside' && CV && CV.enabled && root.CLCanvas && root.CLCanvas.model) {
              root.CLCanvas.model.applyToAll(CV, 'snap-inside');
              app.setCV(CV);
              app.toast('Moved off-page items inside A4 margins');
            } else if (act.type === 'showMargins' && CV && CV.enabled) {
              CV.page.showMarginGuide = true;
              app.setCV(CV);
              app.toast('Turned on safe margin guide');
            } else if (act.type === 'boostTinyText' && CV && CV.enabled && Array.isArray(CV.elements)) {
              CV.elements.forEach(function (it) {
                if ((it.type === 'text' || it.type === 'field') && it.style && Number(it.style.fontSize) > 0 && Number(it.style.fontSize) < 12) {
                  it.style.fontSize = 12;
                }
              });
              app.setCV(CV);
              app.toast('Raised small text boxes to 12 px');
            } else if (act.type === 'fixContrast') {
              if (CV && CV.enabled && CV.tokens && CV.tokens.colors) {
                CV.tokens.colors.ink = '#0f172a';
                CV.tokens.colors.bg = '#ffffff';
                if (root.CLCanvas && root.CLCanvas.model && root.CLCanvas.model.applyTokensToElements) {
                  root.CLCanvas.model.applyTokensToElements(CV);
                }
                app.setCV(CV);
                app.toast('Adjusted canvas text contrast');
              } else {
                var nx = JSON.parse(JSON.stringify(X));
                nx.colors.contrastLock = true;
                app.setX(nx);
                app.toast('Turned on readable contrast lock');
              }
            } else if (act.type === 'setBanglaFont') {
              var nxf = JSON.parse(JSON.stringify(X));
              nxf.type = nxf.type || {};
              nxf.type.bodyFont = 'hindsiliguri';
              nxf.type.headingFont = 'hindsiliguri';
              app.setX(nxf);
              app.toast('Switched font to Hind Siliguri for Bangla text');
            } else if (act.type === 'openStudio') {
              app.openStudio();
            } else if (act.type === 'openDesign') {
              app.setTab('design');
            }
          };
          li.appendChild(fix);
        }
        list.appendChild(li);
      });
      inner.appendChild(list);
    }

    var foot = el('div', 'st-dlg-foot');
    var cancel = el('button', 'btn btn--sm', 'Close');
    cancel.type = 'button';
    cancel.onclick = function () { closeModal(dlg); };
    var expBtn = el('button', 'btn btn--sm btn--primary', issues.length ? 'Export anyway' : 'Export PDF');
    expBtn.type = 'button';
    expBtn.onclick = function () {
      closeModal(dlg);
      if (onExportAnyway) onExportAnyway();
      else app.exportPdf(true);
    };
    foot.append(cancel, expBtn);
    inner.appendChild(foot);
    openModal(dlg);
  }

  /* -------------------------------------------------------------------------
   * D7: Department Share Link (#clshare=...)
   * ------------------------------------------------------------------------- */
  function openShareLink() {
    var app = getApp();
    if (!app || !T || !T.encodeShareLink) return;
    var dlg = makeDialog('clwShareDlg', 'Department share link');
    var inner = dialogChrome(dlg, 'Share template with classmates');

    inner.appendChild(el('p', 'clw-help', 'Creates a link containing your template, colours, fonts, university, course name/code, and labels. Your personal name, ID, batch, and uploaded photos are never included.'));

    var S = app.getS();
    var D = app.getD();
    var X = app.getX();

    var url = '';
    try {
      var hash = T.encodeShareLink({ S: S, D: D, X: X, includeCourse: true, includePersonal: false });
      url = location.origin + location.pathname + hash;
    } catch (e) {
      inner.appendChild(el('p', 'clw-err', 'Could not encode link: ' + e.message));
    }

    var inp = el('textarea', 'clw-ta');
    inp.rows = 3;
    inp.readOnly = true;
    inp.value = url;
    inp.setAttribute('aria-label', 'Shareable department link');
    inner.appendChild(inp);

    var foot = el('div', 'st-dlg-foot');
    var closeB = el('button', 'btn btn--sm', 'Close');
    closeB.type = 'button';
    closeB.onclick = function () { closeModal(dlg); };
    var copyB = el('button', 'btn btn--sm btn--primary', 'Copy link');
    copyB.type = 'button';
    copyB.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          app.toast('Department link copied');
        }).catch(function () {
          inp.select();
          app.toast('Select and copy the link above');
        });
      } else {
        inp.select();
        app.toast('Select and copy the link above');
      }
    };
    foot.append(closeB, copyB);
    inner.appendChild(foot);
    openModal(dlg);
  }

  function checkIncomingShareHash() {
    if (!T || !T.decodeShareLink) return;
    var hash = String(location.hash || '');
    if (hash.indexOf('#clshare=') !== 0) return;
    var decoded = T.decodeShareLink(hash);
    if (!decoded) return;
    var app = getApp();
    if (!app) return;
    var flds = decoded.fields || {};

    var dlg = makeDialog('clwIncomingDlg', 'Apply shared template?');
    var inner = dialogChrome(dlg, 'Open shared department template?');
    var lines = el('div', 'st-dlg-summary');
    lines.appendChild(el('span', null, 'Mode: ' + (decoded.mode === 'lab' ? 'Lab report' : 'Assignment')));
    if (flds.courseName || flds.courseCode) {
      lines.appendChild(el('span', null, 'Course: ' + [flds.courseCode, flds.courseName].filter(Boolean).join(' — ')));
    }
    if (decoded.tpl) lines.appendChild(el('span', null, 'Layout: ' + decoded.tpl));
    lines.appendChild(el('span', null, 'Your student name and ID will stay untouched.'));
    inner.appendChild(lines);

    var foot = el('div', 'st-dlg-foot');
    var skip = el('button', 'btn btn--sm', 'Ignore');
    skip.type = 'button';
    skip.onclick = function () {
      history.replaceState(null, '', location.pathname + location.search);
      closeModal(dlg);
    };
    var apply = el('button', 'btn btn--sm btn--primary', 'Apply template');
    apply.type = 'button';
    apply.onclick = function () {
      app.applySharedPayload(Object.assign({}, flds, {
        mode: decoded.mode,
        tpl: decoded.tpl,
        pal: decoded.pal,
        font: decoded.font,
        acc: decoded.acc,
        x: decoded.x
      }));
      history.replaceState(null, '', location.pathname + location.search);
      closeModal(dlg);
      app.toast('Applied shared department template');
    };
    foot.append(skip, apply);
    inner.appendChild(foot);
    openModal(dlg);
  }

  /* -------------------------------------------------------------------------
   * D8: Batch CSV -> ZIP Exporter
   * ------------------------------------------------------------------------- */
  function openBatch() {
    var app = getApp();
    if (!app || !T || !T.parseCsv || !T.buildStoreZip) return;
    var dlg = makeDialog('clwBatchDlg', 'Batch CSV → ZIP');
    var inner = dialogChrome(dlg, 'Batch generate covers (CSV → ZIP)');

    inner.appendChild(el('p', 'clw-help', 'Upload a CSV with columns like name, id, section, batch, title (or group). CoverLab generates each PNG cover locally and packs them into one ZIP file.'));

    var sampleBtn = el('button', 'btn btn--sm', 'Download sample CSV');
    sampleBtn.type = 'button';
    sampleBtn.onclick = function () {
      var csv = 'name,id,batch,section,title\nAmina Rahman,2312510001,65,A,Binary Search Trees\nTariq Hasan,2312510002,65,A,Linked Lists\n';
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'coverlab-batch-sample.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    };

    var fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.csv,text/csv';
    fileInp.setAttribute('aria-label', 'Choose CSV file');

    var status = el('p', 'clw-help', 'No CSV loaded yet.');
    var prog = el('progress', 'clw-prog');
    prog.max = 100; prog.value = 0; prog.hidden = true;

    var parsedRows = [];
    var cancelled = false;

    fileInp.onchange = function () {
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var res = T.parseCsv(String(r.result || ''));
        var rows = res.records || [];
        if (!rows.length) {
          parsedRows = [];
          status.textContent = 'No data rows found in CSV.';
          runBtn.disabled = true;
          return;
        }
        parsedRows = rows.slice(0, 60);
        status.textContent = parsedRows.length + ' row(s) ready · columns: ' + res.headers.join(', ') + (rows.length > 60 ? ' (capped at 60)' : '');
        runBtn.disabled = false;
      };
      r.readAsText(f);
    };

    var rowBtns = el('div', 'clx-btn-row');
    rowBtns.append(fileInp, sampleBtn);
    inner.append(rowBtns, status, prog);

    var foot = el('div', 'st-dlg-foot');
    var cancelBtn = el('button', 'btn btn--sm', 'Cancel');
    cancelBtn.type = 'button';
    cancelBtn.onclick = function () { cancelled = true; closeModal(dlg); };
    var runBtn = el('button', 'btn btn--sm btn--primary', 'Generate ZIP');
    runBtn.type = 'button';
    runBtn.disabled = true;
    runBtn.onclick = async function () {
      if (!parsedRows.length) return;
      cancelled = false;
      runBtn.disabled = true;
      prog.hidden = false;
      prog.value = 0;
      var files = [];
      var origD = JSON.parse(JSON.stringify(app.getD()));
      try {
        for (var i = 0; i < parsedRows.length; i++) {
          if (cancelled) break;
          var r = parsedRows[i];
          var patch = {};
          Object.keys(r).forEach(function (k) {
            var lk = k.toLowerCase().trim();
            if (lk === 'name' || lk === 'student' || lk === 'studentname' || lk === 'student name') patch.studentName = r[k];
            else if (lk === 'id' || lk === 'studentid' || lk === 'student id') patch.studentId = r[k];
            else if (lk === 'batch' || lk === 'studentbatch') patch.studentBatch = r[k];
            else if (lk === 'section' || lk === 'sec' || lk === 'studentsection') patch.studentSection = r[k];
            else if (lk === 'semester' || lk === 'sem') patch.semester = r[k];
            else if (lk === 'group' || lk === 'labgroup') patch.labGroup = r[k];
            else if (lk === 'title' || lk === 'topic' || lk === 'worktitle') patch.workTitle = r[k];
            else if (lk === 'no' || lk === 'number' || lk === 'workno') patch.workNo = r[k];
          });
          var bytes = await app.renderRowPngBytes(patch);
          var baseName = T.cleanFilenamePart((patch.studentId || ('row' + (i + 1))) + '_' + (patch.studentName || 'student'), 'cover_' + (i + 1));
          files.push({ name: baseName + '.png', data: bytes });
          prog.value = Math.round(((i + 1) / parsedRows.length) * 100);
          status.textContent = 'Rendered ' + (i + 1) + ' / ' + parsedRows.length + '…';
        }
        app.restoreDataAfterBatch(origD);
        if (!cancelled && files.length) {
          var zipBytes = T.buildStoreZip(files);
          var blob = new Blob([zipBytes], { type: 'application/zip' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'CoverLab_Batch_' + files.length + '.zip';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 2500);
          app.toast('Downloaded ZIP with ' + files.length + ' covers');
          closeModal(dlg);
        }
      } catch (err) {
        app.restoreDataAfterBatch(origD);
        status.textContent = 'Batch export failed: ' + (err && err.message ? err.message : 'unknown error');
      } finally {
        runBtn.disabled = false;
      }
    };
    foot.append(cancelBtn, runBtn);
    inner.appendChild(foot);
    openModal(dlg);
  }

  /* -------------------------------------------------------------------------
   * D4: Export Presets Menu
   * ------------------------------------------------------------------------- */
  function openExportMenu() {
    var app = getApp();
    if (!app) return;
    var dlg = makeDialog('clwExportDlg', 'Export cover');
    var inner = dialogChrome(dlg, 'Export options');
    var grid = el('div', 'clw-exp-grid');
    [
      ['Submission PDF (2×)', 'Fast, crisp A4 PDF ready to submit.', function () { app.exportWithScale('pdf', 2); }],
      ['High-quality PDF (3×)', 'Sharper text for print shops.', function () { app.exportWithScale('pdf', 3); }],
      ['Print / vector PDF', 'Selectable text via browser print dialog.', function () { app.printCover(); }],
      ['PNG image', 'High-resolution image for messaging apps.', function () { app.exportPng(); }],
      ['Check cover first', 'Scan for empty fields, contrast & overflow.', function () { openPreflight(); }],
      ['Department link', 'Share template & course without student info.', function () { openShareLink(); }]
    ].forEach(function (it) {
      var b = el('button', 'clw-exp-card');
      b.type = 'button';
      b.appendChild(el('b', null, it[0]));
      b.appendChild(el('small', null, it[1]));
      b.onclick = function () { closeModal(dlg); it[2](); };
      grid.appendChild(b);
    });
    inner.appendChild(grid);
    openModal(dlg);
  }

  /* -------------------------------------------------------------------------
   * F9: Inject Effects toggle into #themeMenu (so #fxBtn can hide on phones)
   * ------------------------------------------------------------------------- */
  function injectThemeMenuExtras() {
    var tm = document.getElementById('themeMenu');
    var app = getApp();
    if (!tm || !app || document.getElementById('clwFxMenuBtn')) return;
    var sep = el('div', 'pop-sep');
    tm.appendChild(sep);

    var fxB = el('button', 'opt-b clw-menu-act');
    fxB.type = 'button';
    fxB.id = 'clwFxMenuBtn';
    fxB.textContent = app.getS().fx ? 'Effects: On' : 'Effects: Off';
    fxB.onclick = function () {
      var on = app.toggleFx();
      fxB.textContent = on ? 'Effects: On' : 'Effects: Off';
    };
    tm.appendChild(fxB);

    if (I18N && I18N.getLang) {
      var lgB = el('button', 'opt-b clw-menu-act');
      lgB.type = 'button';
      lgB.id = 'clwLangMenuBtn';
      var syncLbl = function () {
        lgB.textContent = I18N.getLang() === 'bn' ? 'Language: বাংলা → EN' : 'Language: EN → বাংলা';
      };
      syncLbl();
      lgB.onclick = function () {
        var next = I18N.getLang() === 'bn' ? 'en' : 'bn';
        I18N.setLang(next);
        I18N.applyDom(next);
        syncLbl();
        app.toast(next === 'bn' ? 'বাংলা ইন্টারফেস (খসড়া)' : 'English interface active');
      };
      tm.appendChild(lgB);
    }
  }

  /* -------------------------------------------------------------------------
   * D1: Start Chooser + D6: Student Profile buttons
   * ------------------------------------------------------------------------- */
  function wireStartChooser() {
    var app = getApp();
    var bar = document.getElementById('startChooser');
    if (!bar || !app) return;
    if (app.getS().startChooserDismissed) { bar.hidden = true; }
    var bind = function (id, fn) {
      var b = document.getElementById(id);
      if (b) b.onclick = fn;
    };
    bind('scAssign', function () { app.setMode('assignment'); app.setTab('course'); app.dismissStartChooser(); });
    bind('scLab', function () { app.setMode('lab'); app.setTab('course'); app.dismissStartChooser(); });
    bind('scProfile', function () {
      var ok = app.applyProfile();
      app.toast(ok ? 'Applied your saved profile' : 'Fill your Student info and click Save profile first');
      app.setTab(ok ? 'course' : 'student');
      app.dismissStartChooser();
    });
    bind('scScratch', function () {
      app.openStudio();
      app.dismissStartChooser();
    });
    bind('scDismiss', function () { app.dismissStartChooser(); });

    bind('profSaveBtn', function () { app.saveProfile(); });
    bind('profApplyBtn', function () {
      var ok = app.applyProfile();
      app.toast(ok ? 'Applied saved profile' : 'No saved profile yet');
    });
    bind('nextOneBtn', function () { app.makeNextOne(); });
    bind('exportMoreBtn', openExportMenu);
  }

  /* -------------------------------------------------------------------------
   * F12: Mobile soft-keyboard safe inset via visualViewport
   * ------------------------------------------------------------------------- */
  function installViewportGuard() {
    if (!root.visualViewport) return;
    var vv = root.visualViewport;
    var sync = function () {
      var kb = Math.max(0, Math.round(root.innerHeight - vv.height - vv.offsetTop));
      document.documentElement.style.setProperty('--kb-inset', kb + 'px');
      document.body.classList.toggle('kb-open', kb > 120);
    };
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    sync();
  }

  function init() {
    injectThemeMenuExtras();
    wireStartChooser();
    installViewportGuard();
    if (I18N && I18N.applyDom) I18N.applyDom(I18N.getLang());
    setTimeout(checkIncomingShareHash, 120);
  }

  root.CLWorkflows = {
    init: init,
    openPreflight: openPreflight,
    openShareLink: openShareLink,
    openBatch: openBatch,
    openExportMenu: openExportMenu,
    checkIncomingShareHash: checkIncomingShareHash
  };
})(typeof window !== 'undefined' ? window : globalThis);
