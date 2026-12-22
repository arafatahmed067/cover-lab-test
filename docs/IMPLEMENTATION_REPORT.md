# CoverLab — Implementation Report

**Version:** 5.8.0 (Studio Redesign & 5-Tab Workspace)  
**Architecture:** Pure static HTML, CSS, and JavaScript (no framework, no build system, no backend, no database)  
**Updated:** 2026-12-20

## Summary of Changes (v5.8.0)

### 1. Five-Tab Editor Layout (`index.html`, `css/layout.css`, `js/app.js`)
- Upgraded editor tabs from 4 to 5: `Course → Faculty → Student → Design → Studio (PRO)`.
- Kept **Course**, **Faculty**, **Student**, and **Design** fast and uncluttered for beginners.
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
