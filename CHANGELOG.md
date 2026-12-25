# Changelog

## v5.16.0 — 2026-12-25 (Final Master Prompt v2 Release)
- **Lazy-loaded Studio bundle (`js/studio-loader.js`, `index.html`, `js/app.js`, `sw.js`):** Deferred Studio-only CSS/JS (`css/design.css`, `css/studio.css`, `css/canvas.css`, `js/design-panel.js`, `js/canvas-*.js`, `js/studio.js` — ~376 KB uncompressed) until Studio is opened or a saved Free-canvas cover (`pendingCV`) is restored. All 83 files remain precached in `sw.js` for 100% offline use.
- **Mobile touch-target polish (`css/mobile-fix.css`):** Fixed narrow-phone dock buttons (`#peekBtn`, `#pdfBtn2` bumped from `42px` to `44px`), `#uniBrowseBtn` (`44px`), university request link, and footer links (`>= 44px` on mobile/coarse pointers). Verified `0` horizontal overflow and `footerSmall: 0` at `360×800`.
- **Editable Marks / Evaluation Tables (`js/canvas-model.js`, `js/canvas-templates.js`, `js/canvas-panels.js`, `js/studio.js`, `css/canvas.css`):** Added first-class `table` canvas element (`Marks rubric` and `Evaluation box` presets under **Add → Tables**) with safe `textContent` rendering, strict sanitization (max 10 rows × 6 cols, 80 chars/cell), live Properties editor (`+ Row`, `- Row`, `+ Col`, `- Col`, header highlight, cell inputs), export parity in PNG/PDF/Print, and auto-restore on reload.
- **README screenshots (`docs/screenshots/`, `README.md`):** Captured and embedded desktop editor, Studio Free canvas (with Marks rubric table), and mobile (`360×800`) screenshots.
- **Tests & Service Worker:** Expanded `tests/unit.test.mjs` to **12/12 passing**; bumped `sw.js` `VERSION` to `coverlab-v5.16.0` (83/83 `APP_FILES`, 0 missing, 0 unlisted).

## v5.14.0 — 2026-12-25
- **Export filename bug fix (`js/trust.js`, `tests/unit.test.mjs`):** Fixed `CLTrust.formatFilename()` ignoring pre-mapped `{ type, code, name, id, no }` keys passed from `app.js` `fileBase()` (which caused exported files to fall back to `Assignment_Cover_Student`). Both raw `D` fields and pre-mapped keys now work cleanly, including `LabReport` mode and Unicode/Bangla names (`LabReport_CSE-221_আরাফাত_আহমেদ.pdf/.png`).
- **30/30 template conversion fidelity (`js/canvas-templates.js`):** Fixed empty `[data-d]` (`performDate`) dropping across all 15 Lab Report conversions by probing empty date spans inside the offscreen measurement sandbox; eliminated stacked `workNo` badge overlaps (`mod`, `blo`, `ros`, `obs`), clamped oversized `workTitle` bounding boxes above lower elements (`alg`), and clamped inline `Assignment No.` right-edge padding against same-row fields (`blo`). Re-running all 15 layouts × 2 modes returned **0 missing fields, 0 missing logos, and 0 real overlaps**.
- Bumped `sw.js` `VERSION` to `coverlab-v5.14.0`.

## v5.13.0 — 2026-12-25
- Fixed Classic → Free canvas conversion dropping empty fields (`workTitle`, `workNo`, `courseName`, `courseCode`, teacher/student blocks) by measuring temporary placeholder text strictly inside the offscreen sandbox without mutating user data (`js/canvas-templates.js`).
- Fixed inline label, standalone label, and date wrapping on converted canvas covers by widening measured box tolerances and keeping centered items centered (`js/canvas-templates.js`, `css/canvas.css`).
- Added `@media print` suppression for empty canvas placeholder pseudo-elements (`css/canvas.css`).
- Added 6 original MIT-licensed inline SVG academic ornaments & icons (`Grad cap`, `Open book`, `Shield`, `Seal`, `Flourish`, `Wave rule`) to Studio Canvas **Add**, plus an actionable empty state in **Layers** (`js/canvas-panels.js`, `NOTICE`).
- Added `"Missing your university or wrong logo?"` GitHub request link under the university selector (`index.html`) and takedown contact policy in `NOTICE`.
- Optimized `CLTrust.isBlankCanvas()` with a single scaled `24×34` readback using `{ willReadFrequently: true }`, eliminating the Chromium console warning (`js/trust.js`).
- Expanded Node unit tests (`tests/unit.test.mjs`) to 11 tests covering group/ungroup, align, distribute, layer reordering, font collection, and XSS/poisoned-save sanitization.
- Bumped `sw.js` `VERSION` to `coverlab-v5.13.0`.

## v5.12.0 — 2026-12-25
- Added `js/trust.js` (Unicode/Bangla-safe filenames, blank-canvas detection, WCAG contrast ratio, preflight scanner, `#clshare=` department link codec, CSV parser & CRC32 ZIP builder, persistent storage request, backup reminder, crash guard).
- Added `js/i18n.js` (lightweight EN/BN interface dictionary scaffold; Bangla flagged for native speaker review).
- Added `js/workflows.js` & `css/workflows.css` (Start chooser, Preflight modal with one-click fixes, Export presets dialog, My profile & Make the next one, Department share link modal, Batch CSV → ZIP exporter, EN/BN & Effects toggles inside `#themeMenu`, `visualViewport` soft-keyboard inset guard).
- Upgraded Studio (`js/studio.js`, `js/design-config.js`, `js/canvas-model.js`, `js/canvas-templates.js`, `js/canvas-panels.js`) with mode-aware grouped rail (`Start` / `Design` / `Content` / `Output`), Template / Free canvas switch with unsaved-work recovery prompt, `Essentials` / `Advanced` toggle, live overflow/overlap warning bar (`#stWarnBar`), 5 Starter Canvas Layouts, `CV.tokens` colours/fonts panel with `applyToAll`, `Page` canvas panel, and `showMarginGuide`.
- Fixed mobile & desktop Studio overflow (`css/studio.css`, `css/design.css`), phone `#studioBtn` visible label, `#fxBtn` moved into `#themeMenu` on phones, and `44×44px` coarse-pointer tap targets (`css/mobile-fix.css`).
- Removed every `"PRO"` label from the UI, tooltips, tutorials, and docs while preserving all existing features (Snapshots A/B, Apply Scope, Compare, Inspect, Undo/Redo, Search, Shortcuts).
- Updated `sw.js` to `coverlab-v5.12.0` with complete `APP_FILES` coverage and `/download/` bypass.
- Added `Cross-Origin-Opener-Policy: same-origin` and `Content-Security-Policy` headers in `vercel.json`.
- Bumped `coverlab2` persistence and project backup payload to `v:6` (full backward compatibility with `v:3`–`v:5`).
- Added OSS documentation, CI workflow, and Node unit test suite (`tests/unit.test.mjs`).

## v5.10.1 — Previous upstream baseline
- Pure static HTML/CSS/JS cover page maker with 15 layouts, 24 palettes, 13 font styles, 56-university directory, Canvas editor, and offline PWA support.
