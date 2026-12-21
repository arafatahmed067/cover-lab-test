# CoverLab — Testing Report

**Version:** 5.8.0 (Studio Redesign)  
**Date:** 2026-12-20

## Automated Static & Node VM Verification Executed

| Check | Result |
| --- | --- |
| JavaScript syntax (`node --check` on all `js/*.js` + `sw.js`) | **PASS** — 16/16 passed |
| Duplicate DOM IDs in `index.html` | **PASS** — 0 duplicates |
| Key DOM IDs (all 90 editor, tab, slot, and Studio IDs) | **PASS** — 90/90 exist exactly once |
| Bound form fields (`data-bind`) | **PASS** — 18/18 present |
| Local CSS/JS references in `index.html` | **PASS** — 10 CSS, 15 JS exist on disk |
| Service Worker version (`sw.js` `VERSION`) | **PASS** — `coverlab-v5.8.0` |
| Service Worker precache list (`sw.js` `APP_FILES`) | **PASS** — 35/35 exist on disk; covers all `index.html` CSS/JS |
| `CLDesignConfig.sanitize({})` equals `defaults()` | **PASS** |
| Default export CSS pixel parity (`getExportCss(defaults(), '#1d4ed8')`) | **PASS** — length `1139`, SHA-256 `c711f0e6c8233bfb6361f256e07aef6b0b64709567a85d625ee7b626b2e7b762` |
| `X.fields` scoped CSS emission (normal + date fields, hidden `display:none`) | **PASS** |
| `CLDesignPresets.applyWithScope()` selective merge | **PASS** |
| Share code `CLZ1:`/`CLX1:` round-trip + legacy JSON decode | **PASS** |
| `CLDesignPanel.createBuilders()` & `getCategoryDirtyMap()` vs `js/studio.js` contract | **PASS** — all 11 builders execute cleanly |
| `SEARCH_INDEX` target coverage in built Studio DOM | **PASS** — 53/53 targets exist |
| No `.clx-lvl` Simple/Pro toggle inside Studio; no `window.alert`/`window.open` | **PASS** |
| `sanitizeStudio()`, `fileBase()` token template, v4→v5 draft migration, hostile backup rejection | **PASS** |

## Not Automated / Requires Manual Browser Testing

The following interactive browser and device behaviours were **not** executed in a real browser in this environment and should be spot-checked manually after deployment:
1. Visual layout & zero horizontal overflow at `360px`, `390px`, `768px`, `1280px`, and `1440px` across Chrome, Firefox, and Safari (including the 5-tab bar and Studio rail collapsing on mobile).
2. Live **Compare** hold (pointer + `C` key), **Inspect** click-to-jump (`I` key), **Changed only** filtering, and **?** keyboard shortcuts dialog inside Studio.
3. Live relocation of `#slotAdvCover`, `#slotDateFmt`, `#slotTsz`, and `#slotExportQual` when switching between Studio categories without losing listeners or values.
4. PDF/PNG export fidelity at `2×`, `3×`, and `4×` (including memory fallback on iOS Safari), Print/Save-as-PDF single-page output, and ensuring `.clx-guides` and hidden `X.fields` never appear in exports.
5. Full project `.json` backup export/import round-trip with IndexedDB assets and the post-import Undo toast.
6. Service worker upgrade (`coverlab-v5.7.0` → `coverlab-v5.8.0`) and offline reload.
7. Live GA4 DebugView verification for `studio_opened`, `studio_category_opened`, `inspect_used`, `project_exported`, and `project_imported` after configuring a real `GA4_MEASUREMENT_ID` and granting consent.
