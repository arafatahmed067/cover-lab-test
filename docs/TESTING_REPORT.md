# CoverLab — Testing Report

**Version:** 5.9.3 (Studio Canvas Editor, SW `coverlab-v5.10.0`)  
**Date:** 2026-12-22

## Automated Checks Executed

| Check | Result |
| --- | --- |
| JavaScript syntax (`node --check js/canvas-*.js js/studio.js js/app.js sw.js`) | **PASS** |
| Pure data-model unit tests (`node --test tests/canvas-model.test.mjs`) | **PASS** — 8/8 passed (schema sanitize, factories, group/ungroup, align/distribute, `moveLayer`, `duplicateElement`, snap guides, font collection) |
| Service Worker version & precache | **PASS** — `coverlab-v5.10.0` precaches `css/canvas.css` and all 4 `js/canvas-*.js` files |

## Headless Chromium Verification Executed (`playwright-cli`)

| Check | Result |
| --- | --- |
| Blank page flow (Studio open, `Show changed only` starts OFF, `#stSavePill` `Saving…` → `Saved`, Add Heading/Work Title/Student block/Star, Star opacity 55%, Undo, Layers Send backward, two-way binding, Bangla + English text) | **PASS** |
| Convert **all 15 templates in BOTH Assignment and Lab Report modes** (30 conversions total) | **PASS** — 30/30 succeeded, 25–36 editable elements, 16–17 bound fields per template, Bangla + English title & date present, `0` console/page errors |
| Blueprint (`bp`) visual conversion check (fixed wrapper `.frm` ancestor masking) | **PASS** — all fields, badge, grid box, circuit SVG, brackets, Teacher & Student blocks, and submission date rendered cleanly |
| Terminal (`term`) conversion check | **PASS** — window chrome, fields, Teacher/Student cards, and `22 December 2026` inside bottom border with clean clearance |
| Rosé Editorial (`ros`) & Algorithmic (`alg`) conversion checks | **PASS** — no double-rendered or overlapping labels |
| Conversion toast names actual template (e.g., `Converted "Blueprint" to editable canvas`) | **PASS** |
| My Templates (`coverlab_canvas_templates_v1`) Save via custom `#stPromptDlg` → Reload persistence → Load → Rename | **PASS** |
| Legacy `coverlab2` backup load (no `CV` key) | **PASS** — opens Classic template unchanged with title, student name, and course code |
| Bangla + English canvas rasterization sanity check (`Hind Siliguri`) | **PASS** — non-blank canvas (2,736 non-white pixels on 400×120 test canvas) |
| Mobile viewport (`390×844`) Studio Canvas Mode | **PASS** — `0px` horizontal overflow, bottom sheet (`Min`/`Half`/`Full`), bottom tab bar, live Blueprint A4 preview visible |

## Not Verified (Requires Physical Device / Native Browser Dialog)

The following items were **not** executed in this headless Linux environment:
1. Physical phone touch gestures: two-finger pinch-zoom, long-press context menu, and soft-keyboard scrolling over editable text boxes (iOS Safari & Android Chrome).
2. Real browser **Print / Save as PDF** vector dialog output and printer page margins.
3. Real airplane-mode offline reload after service worker installation (`coverlab-v5.10.0`).
4. Full My Templates Delete action (selector collided with another preset button in the automated script) — spot-check manually below.
5. Pixel-for-pixel export parity of every single one of the 15 converted templates at `2×`/`3×`/`4×` PNG/PDF scale.

## Manual Test Checklist

- [ ] **Blank page**: Open Studio → Templates → **Blank page** → verify `Show changed only` is OFF and `Saved` pill appears. Add a Heading, Work Title, Student block, and Star; drag, resize, rotate, and nudge with arrow keys (`Shift` = 10 px).
- [ ] **All 15 templates**: In both **Assignment** and **Lab report** modes, click **Edit on canvas** on each template. Check that logos, titles, course rows, teacher/student cards, dates, and decorations appear cleanly without overlaps or clipped text, and that the toast names the exact template.
- [ ] **Two-way binding**: While editing a canvas, update Student name / Title / Course code in the main form and verify the canvas element updates live; double-click a bound field on the canvas to edit inline and verify the form updates.
- [ ] **Per-element opacity**: Select a shape, image, or text block, drag Opacity (e.g., to `55%`), and confirm only that element fades (also in PNG/PDF export).
- [ ] **Undo / Redo**: Move, restyle, reorder a layer, delete an element; press Undo (`Ctrl/Cmd+Z`) and Redo (`Ctrl/Cmd+Shift+Z` / `Ctrl+Y`) to verify every step restores cleanly.
- [ ] **My Templates**: Click **Save current** inside Studio → Templates → name it in the dialog → reload the page → **Load** it → **Rename** it → **Delete** it.
- [ ] **Bangla + English PDF/PNG export**: Enter mixed Bangla + English text (e.g. `বাইনারি সার্চ ট্রি — Binary Search Tree`) with `Hind Siliguri` or `Noto Serif Bengali`, export both PNG and PDF, and verify crisp shaping and no overlapping lines. Also check Print → Save as PDF fits on a single A4 page with no selection boxes or guides.
- [ ] **Phone layout**: Open Studio Canvas Mode on a real phone (`~360–412px` wide), test bottom sheet `Min`/`Half`/`Full`, topbar fit, touch drag, pinch-zoom, and long-press menu.
- [ ] **Old backup compatibility**: Import or load a `coverlab2` backup saved before v5.9.3 (with no `CV` key) and verify it opens in classic template mode with all fields intact.
