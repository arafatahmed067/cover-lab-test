import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const trust = require('../js/trust.js');
const i18n = require('../js/i18n.js');
const model = require('../js/canvas-model.js');

describe('CLTrust', () => {
  it('sanitizes Unicode and Bangla filenames safely', () => {
    const clean = trust.cleanFilenamePart('তথ্য প্রযুক্তি / Assignment: 01*', 'Cover');
    assert.ok(clean.includes('তথ্য_প্রযুক্তি'));
    assert.ok(!/[\\/:*?"<>|]/.test(clean));
    const formatted = trust.formatFilename('{type}_{code}_{name}', {
      courseCode: 'CSE-221',
      studentName: 'আরাফাত আহমেদ'
    }, false);
    assert.equal(formatted, 'Assignment_CSE-221_আরাফাত_আহমেদ');
    const preMapped = trust.formatFilename('{type}_{code}_{name}_{no}', {
      type: 'LabReport',
      code: 'PHY-101',
      name: 'আরাফাত',
      id: '231',
      no: '04'
    });
    assert.equal(preMapped, 'LabReport_PHY-101_আরাফাত_04');
    assert.equal(trust.cleanFilenamePart('   ///   ', 'Fallback'), 'Fallback');
  });

  it('computes WCAG contrast ratio accurately', () => {
    const bw = trust.contrastRatio('#000000', '#ffffff');
    assert.ok(bw >= 20.9 && bw <= 21.1);
    const low = trust.contrastRatio('#94a3b8', '#ffffff');
    assert.ok(low < 4.5);
  });

  it('runs preflight checks for missing fields, Bangla font, and contrast', () => {
    const res = trust.runPreflight({
      S: { mode: 'assignment', font: 'inter' },
      D: { workTitle: 'বাংলা রিপোর্ট', studentName: '', studentId: '' },
      X: { colors: { bg: '#ffffff', ink: '#e2e8f0' } }
    });
    assert.equal(res.ok, false);
    const ids = res.issues.map(i => i.id);
    assert.ok(ids.includes('missing-studentName'));
    assert.ok(ids.includes('missing-studentId'));
    assert.ok(ids.includes('bangla-font'));
    assert.ok(ids.includes('contrast-x'));
  });

  it('round-trips department share link without leaking personal info', () => {
    const hash = trust.encodeShareLink({
      S: { mode: 'lab', tpl: 'classic', pal: 'navy', font: 'inter', acc: '#1d4ed8', universityId: 'mu' },
      D: { courseCode: 'CSE-221', courseName: 'Data Structures', studentName: 'Secret Name', studentId: '999999' },
      includeCourse: true,
      includePersonal: false
    });
    assert.ok(hash.startsWith('#clshare='));
    const decoded = trust.decodeShareLink(hash);
    assert.equal(decoded.mode, 'lab');
    assert.equal(decoded.tpl, 'classic');
    assert.equal(decoded.fields.courseCode, 'CSE-221');
    assert.equal(decoded.fields.studentName, undefined);
    assert.equal(decoded.fields.studentId, undefined);
    assert.equal(trust.decodeShareLink('#other=abc'), null);
  });

  it('parses CSV and builds valid store-only ZIP bytes', () => {
    const parsed = trust.parseCsv('name,id,batch\n"Amina, R.",231001,65\nTariq,231002,65\n');
    assert.deepEqual(parsed.headers, ['name', 'id', 'batch']);
    assert.equal(parsed.records.length, 2);
    assert.equal(parsed.records[0].name, 'Amina, R.');

    const payload = new TextEncoder().encode('CoverLab ZIP test');
    const zip = trust.buildStoreZip([{ name: 'hello.txt', data: payload }]);
    assert.ok(zip instanceof Uint8Array);
    // Local file header signature PK\x03\x04
    assert.equal(zip[0], 0x50);
    assert.equal(zip[1], 0x4b);
    assert.equal(zip[2], 0x03);
    assert.equal(zip[3], 0x04);
    assert.ok(trust.crc32(payload) > 0);
  });

  it('handles backup reminders properly', () => {
    const eightDaysAgo = Date.now() - 8 * 24 * 60 * 60 * 1000;
    assert.equal(trust.shouldRemindBackup({ dismissed: false, lastBackupAt: eightDaysAgo }), true);
    assert.equal(trust.shouldRemindBackup({ dismissed: true, lastBackupAt: eightDaysAgo }), false);
    assert.equal(trust.shouldRemindBackup({ dismissed: false, lastBackupAt: Date.now() }), false);
  });
});

describe('CLI18n', () => {
  it('provides English and Bangla strings with safe key fallback', () => {
    assert.equal(i18n.t('app.studio', 'en'), 'Studio');
    assert.equal(i18n.t('app.studio', 'bn'), 'স্টুডিও');
    assert.equal(i18n.t('nonexistent.key', 'en'), 'nonexistent.key');
  });
});

describe('CLCanvas.model', () => {
  it('creates and sanitizes starter layouts with tokens', () => {
    assert.equal(model.STARTER_LAYOUTS.length, 5);
    const doc = model.createStarterDoc('centered-formal', 'assignment');
    assert.equal(doc.enabled, true);
    assert.ok(doc.tokens && doc.tokens.colors && doc.tokens.fonts);
    assert.ok(doc.elements.length >= 8);
    const clean = model.sanitizeDoc(doc);
    assert.equal(clean.page.w, 794);
    assert.equal(clean.page.h, 1123);
    assert.equal(clean.page.showMarginGuide, false);
  });

  it('applies tokens and detects off-page / overlapping issues', () => {
    const doc = model.createStarterDoc('blank-guides', 'assignment');
    const a = model.createText('body', doc);
    a.x = 100; a.y = 100; a.w = 200; a.h = 50; a.tokenColor = 'accent';
    const b = model.createText('body', doc);
    b.x = 120; b.y = 110; b.w = 200; b.h = 50;
    const out = model.createText('body', doc);
    out.x = 760; out.y = 50; out.w = 100; out.h = 40;
    doc.elements.push(a, b, out);

    doc.tokens.colors.accent = '#0f766e';
    model.applyTokensToElements(doc);
    assert.equal(a.style.color, '#0f766e');

    const issues = model.detectPageIssues(doc);
    assert.ok(issues.outOfPage.length >= 1);
    assert.ok(issues.overlaps.length >= 1);

    model.applyToAll(doc, 'snap-inside');
    const after = model.detectPageIssues(doc);
    assert.equal(after.outOfPage.length, 0);
  });

  it('groups, ungroups, aligns, distributes, reorders layers, and collects fonts', () => {
    const doc = model.createBlankDoc('assignment');
    const a = model.createText('body', doc); a.x = 40; a.y = 100; a.w = 100; a.h = 30; a.style.fontFamily = '"CL Inter", sans-serif';
    const b = model.createText('body', doc); b.x = 200; b.y = 140; b.w = 100; b.h = 30; b.style.fontFamily = '"CL Playfair Display", serif';
    const c = model.createText('body', doc); c.x = 500; c.y = 180; c.w = 100; c.h = 30; c.style.fontFamily = '"CL Inter", sans-serif';
    doc.elements.push(a, b, c);
    model.normalizeZ(doc.elements);

    assert.equal(model.alignElements(doc, [a.id, b.id], 'top'), true);
    assert.equal(a.y, b.y);

    assert.equal(model.distributeElements(doc, [a.id, b.id, c.id], 'h'), true);
    assert.equal(b.x, 270);

    const moved = model.moveLayer(doc, a.id, 'front');
    assert.equal(moved, true);
    assert.equal(doc.elements[doc.elements.length - 1].id, a.id);

    const fonts = model.collectFonts(doc);
    assert.ok(fonts.length >= 1);

    const grp = model.groupElements(doc, [a.id, b.id]);
    assert.ok(grp && grp.type === 'group' && grp.children.length === 2);
    const outIds = model.ungroupElement(doc, grp.id);
    assert.equal(outIds.length, 2);
    assert.equal(doc.elements.length, 3);
  });

  it('sanitizes poisoned colors, URLs, and invalid fields from saved docs', () => {
    const bad = {
      v: 1,
      enabled: true,
      page: {
        bg: { mode: 'image', color: 'javascript:alert(1)', image: 'javascript:alert(1)' },
        frame: { style: 'evil', color: 'red;background:url(x)' }
      },
      elements: [
        { id: 'x1', type: 'text', x: -5000, y: 99999, w: 100, h: 40, opacity: 5, text: 'Safe text', style: { color: 'expression(alert(1))' } },
        { id: 'x2', type: 'image', x: 50, y: 50, w: 100, h: 100, src: 'javascript:alert(1)' },
        { id: 'x3', type: 'script', x: 0, y: 0, w: 10, h: 10 }
      ]
    };
    const clean = model.sanitizeDoc(bad);
    assert.equal(clean.page.bg.color, '#ffffff');
    assert.equal(clean.page.bg.image, '');
    assert.equal(clean.page.frame.style, 'none');
    assert.equal(clean.elements.every(e => e.type !== 'script'), true);
    const imgEl = clean.elements.find(e => e.type === 'image');
    if (imgEl) assert.equal(imgEl.src, '');
    const txtEl = clean.elements.find(e => e.type === 'text');
    assert.ok(txtEl.opacity <= 1);
  });

  it('creates and sanitizes editable marks and evaluation tables', () => {
    const doc = model.createBlankDoc('assignment');
    const tbl = model.createTable('marks', doc);
    assert.equal(tbl.type, 'table');
    assert.equal(tbl.rows.length, 4);
    assert.equal(tbl.rows[0].length, 4);
    doc.elements.push(tbl);
    const ev = model.createTable('eval', doc);
    assert.equal(ev.rows.length, 3);
    // Sanitize oversized rows & non-string cells
    doc.elements.push({
      id: 't_bad', type: 'table', x: 10, y: 10, w: 300, h: 120,
      rows: Array.from({ length: 15 }, (_, i) => [i === 0 ? 'H' : 123, 'x'.repeat(120)])
    });
    const clean = model.sanitizeDoc(doc);
    const bad = clean.elements.find(e => e.id === 't_bad');
    assert.equal(bad.rows.length, 10);
    assert.equal(bad.rows[1][0], '');
    assert.equal(bad.rows[1][1].length, 80);
  });
});
