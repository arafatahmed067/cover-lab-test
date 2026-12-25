# CoverLab — Implementation Report

**Version:** 5.16.0 (Lazy Studio, Touch Polish, Editable Tables, Release Screenshots)  
**Architecture:** Pure static HTML, CSS, and JavaScript (no framework, no build system, no backend, no database)  
**Updated:** 2026-12-25

## Summary of Changes (v5.16.0)
- **Lazy-loading Studio (`js/studio-loader.js`, `index.html`, `js/app.js`):** Deferred ~376 KB of Studio-only CSS/JS until Studio opens or a saved `CV` cover is restored (preserving `pendingCV` across saves); all files remain precached in `sw.js`.
- **Touch targets (`css/mobile-fix.css`):** Bumped `#peekBtn`, `#pdfBtn2`, `#uniBrowseBtn`, university request link, and footer links to `>= 44px` on narrow phones / `(pointer: coarse)`.
- **Editable Marks / Evaluation Tables (`canvas-model.js`, `canvas-templates.js`, `canvas-panels.js`, `studio.js`, `canvas.css`):** Added sanitized `table` element (`Marks rubric` & `Evaluation box`) with live row/col/header/cell editing and full PNG/PDF/Print export parity.
- **README & screenshots (`docs/screenshots/`, `README.md`):** Added real desktop, Studio canvas, and `360×800` mobile screenshots.
- **Tests & Service Worker:** Expanded `tests/unit.test.mjs` to 12/12 passing; bumped `sw.js` to `coverlab-v5.16.0` (83 `APP_FILES`).

## Earlier Summary (v5.14.0)
- **Export filename fix (`js/trust.js`, `tests/unit.test.mjs`):** Fixed `CLTrust.formatFilename()` parameter mismatch with `app.js` `fileBase()` so PDF/PNG exports include the real mode (`LabReport` / `Assignment`), course code, Bangla/English student name, ID, and number. Added a unit-test regression check.
- **30/30 conversion fidelity (`js/canvas-templates.js`):** Probed empty `[data-d]` (`performDate`) elements inside the offscreen measurement sandbox (fixing dropped `performDate` on all 15 Lab Report templates), eliminated stacked/inline `workNo` overlaps (`mod`, `blo`, `ros`, `obs`), and clamped `workTitle` bottom edge above lower elements (`alg`). Verified 30/30 conversions with `0` missing fields, `0` missing logos, and `0` real overlaps.
- **Service Worker:** Bumped `sw.js` `VERSION` to `coverlab-v5.14.0`.

## Earlier Summary (v5.13.0)
- **Canvas conversion fidelity (`js/canvas-templates.js`, `css/canvas.css`):** Preserved empty `[data-f]` fields during conversion via sandbox-only probe text without mutating user data, prevented unintended single-line wrapping on labels/dates, preserved CSS `::after` colons (`Course name:`, `Course code:`), clamped standalone `[data-l]` padding so same-row labels never overlap adjacent fields (eliminating the overlap banner on Classic), and hid empty placeholder pseudo-text in `@media print`.
- **Ornaments & empty state (`js/canvas-panels.js`, `NOTICE`):** Added 6 original MIT-licensed inline SVG ornaments & icons (`Grad cap`, `Open book`, `Shield`, `Seal`, `Flourish`, `Wave rule`) under `Add`, and added an actionable `"Add your first element"` empty state in `Layers`.
- **University request link (`index.html`, `NOTICE`):** Added a `"Missing your university or wrong logo? Request an update."` link under `#uniSelector` and documented logo takedown requests in `NOTICE`.
- **Performance & tests (`js/trust.js`, `tests/unit.test.mjs`, `sw.js`):** Optimized `isBlankCanvas()` onto a `24×34` canvas with `{ willReadFrequently: true }` (zero Chromium console warnings), expanded Node unit tests to 11/11 passing, and bumped `sw.js` to `coverlab-v5.13.0`.

## Earlier Summary (v5.12.0)

### 1. Editor & Studio Architecture (`index.html`, `css/layout.css`, `js/app.js`, `js/studio.js`)
- Kept the 4-step editor (`Course → Faculty → Student → Design`) with an optional **Studio** button in the top bar (no `"PRO"` badge anywhere).
- Added mode-aware grouped Studio rail (`Start` / `Design` / `Content` / `Output`), **Template / Free canvas** switch with unsaved-work recovery, `Essentials / Advanced` toggle, live overflow/overlap banner (`#stWarnBar`), 5 Starter Canvas Layouts, `CV.tokens` colours/fonts panel with `applyToAll`, and a dedicated Canvas `Page` panel.
- Preserved all existing features: Snapshots A/B, Apply Scope, Compare, Inspect, Undo/Redo, Search, Shortcuts, saved courses, extra lines, backups, themes, and SEO guides.

### 2. Earlier Milestone (v5.8.0)
- Replaced the nested Simple/Pro toggle inside Design with a dedicated Studio workspace.
- Added a subtle `.studio-cta` card in **Design** linking optionally to **Studio**, plus `#studioPdfBtn` in the Studio footer.
- Preserved single-instance DOM IDs for relocated live controls inside `#studioSlots` (`#slotAdvCover`, `#slotDateFmt`, `#slotTsz`, `#slotExportQual`) so event listeners and `app.js` bindings remain intact across Studio category switches.

### 2. Dedicated Studio Shell & 11 Categories (`css/studio.css`, `js/studio.js`, `js/design-panel.js`)
- Replaced the nested Simple/Pro toggle inside Design with a dedicated 4-group, 11-category rail:
  - **Look:** `Styles & sharing`, `Colours`, `Background`, `Typography`
  - **Structure:** `Page layout`, `Frame & artwork`, `Logo`, `Marks`
  - **Content:** `Lines & labels`, `Field styles`
  - **Output & Advanced:** `Output & project`
- Added unified 25-step `{ X, LB }` Undo/Redo stack, live cross-category search with jump chips, and per-category reset controls.

### 3. Control Migration Map

| Control / Feature | Previous Location | New Location |
| --- | --- | --- |
| Quick layouts, palettes, quick accent, fonts | Step 4 (`Design`) | Step 4 (`Design`) — kept |
| Advanced cover toggle & extra lines (`#customToggle`, `#cdList`, `#cdCount`, `#cdAdd`) | Step 1 (`Course`) | Step 5 (`Studio`) → `Lines & labels` |
| Date format on cover (`#dateFmt`) | Step 1 (`Course`) | Step 5 (`Studio`) → `Lines & labels` |
| Text sizes pixel steppers (`#tszBody`) | Step 1 (`Course`) | Step 5 (`Studio`) → `Field styles` |
| Export quality (`#exportQual`, extended `2× | 3× | 4×`) | Step 4 (`Design`) | Step 5 (`Studio`) → `Output & project` |
| Deep customization (`CLDesignConfig` sections, custom CSS, presets, share codes) | Inline inside Step 4 (`Design`) | Step 5 (`Studio`) across 11 categories |

### 4. New Studio Features (F1–F11)
- **F1 Changed only:** Filter rail categories and rows to show only modified settings (`data-changed="1"`).
- **F2 Compare:** Hold button (or `C` key) to preview template defaults without mutating `X` or `localStorage`.
- **F3 Snapshots A/B:** Save, restore, swap, and clear two design snapshots persisted inside `S.studio.snapshots`.
- **F4 Effective-accent callout:** Displays active accent colour and precedence (Studio override vs Design quick accent vs palette default) with one-click clear.
- **F5 Full project backup / restore:** Export/import complete `.json` backups (cover fields, courses, styles, Studio preferences, custom CSS, embedded IndexedDB assets) with confirmation dialog and Undo toast.
- **F6 Inspect mode:** Click any cover element on `#sheet` while Inspect is active (`I` key) to jump straight to its Studio control.
- **F7 Keyboard shortcuts:** `Ctrl/Cmd+Z`, `Ctrl+Y`/`Shift+Z`, `Ctrl/Cmd+K`/`/`, `Alt+↑/↓`, `I`, `C`, `?` dialog, `Esc`.
- **F8 Preview guides:** Optional safe margin, center crosshair, and 8px grid overlays (`.clx-guides.no-export`, excluded from exports).
- **F9 Apply scope:** Checkboxes choosing which sections update when applying styles, share codes, or snapshots (`PRE.applyWithScope`).
- **F10 Filename template:** Token-based export filenames (`{type}`, `{code}`, `{name}`, `{id}`, `{no}`) with live preview.
- **F11 Per-field styling:** Individual colour, weight, italic, size, and visibility overrides for all 18 cover fields (`X.fields`), emitting scoped CSS only when configured and stripping hidden fields during export.

### 5. Additive Data & Offline Support
- Bumped `coverlab2` persistence schema from `v: 4` to `v: 5` (accepting older `v <= 4` drafts seamlessly with `sanitizeStudio()`).
- Extended `exportScale` sanitization to `2 | 3 | 4` with graceful canvas fallback (`4 → 3 → 2`).
- Bumped `sw.js` `VERSION` to `coverlab-v5.8.0` and added `css/studio.css` and `js/studio.js` to `APP_FILES`.
- Added `studio_opened`, `studio_category_opened`, `inspect_used`, `project_exported`, and `project_imported` events to `docs/ANALYTICS_EVENT_DICTIONARY.md` (zero PII, consent-gated).
- Added card `09 — Using Studio` to `tutorials/index.html` without changing existing cards.

## Verification & Known Limitations
- Default CSS output parity verified against baseline SHA-256 `c711f0e6c8233bfb6361f256e07aef6b0b64709567a85d625ee7b626b2e7b762` (length `1139`).
- Interactive browser checks (responsive layout across breakpoints, real PDF/PNG downloads at `4×`, print pagination, live SW upgrade, GA4 DebugView) require manual browser testing; see `docs/TESTING_REPORT.md`.
