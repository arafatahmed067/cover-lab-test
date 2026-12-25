# CoverLab — Testing Report (v5.16.0)

**Date:** 2026-12-25  
**Baseline:** `e978771` (`v5.10.1`) → `v5.16.0` (final combined Master Prompt v2 release)

Every item below is honestly marked **RUN (PASS)**, **RUN (FIXED & RE-RUN PASS)**, or **NOT RUN**.

## Automated & Syntax Checks
| Check | Status | Details |
| --- | --- | --- |
| `node --check` on all `js/*.js` and `sw.js` | RUN (PASS) | 0 syntax errors |
| `node --test tests/unit.test.mjs` | RUN (PASS) | 3 suites, **12/12 tests passed** (`CLTrust`, `CLI18n`, `CLCanvas.model` including table creation/sanitization and filename regression) |
| `sw.js` `APP_FILES` completeness audit | RUN (PASS) | `coverlab-v5.16.0`, **83 entries**, 0 missing on disk, 0 unlisted JS/CSS files |
| `"PRO"` label removal audit | RUN (PASS) | Verified in v5.13.0 — 0 hits in UI, tooltips, tutorials, CSS, JS, and README |

## Headless Chromium Verification (`playwright-cli`)
| Check | Status | Details |
| --- | --- | --- |
| Lazy-load Studio on demand (`F7`) | RUN (PASS) | Before opening Studio: `hasCLStudio: false, hasCLCanvas: false` (~376 KB deferred). After clicking `#studioBtn`: `hasCLStudio: true, hasCLCanvas: true` |
| Saved `CV` auto-restore across reload | RUN (PASS) | Reloaded with saved Canvas cover containing Marks rubric table: `hasCLCanvas: true, cvMounted: true, tableRestored: true` |
| Editable Marks rubric table (`D11`) | RUN (PASS) | `rendered: true, rows: 4, cellInputs: 16`; PNG & PDF exported cleanly (`Assignment_CSE-221_আরাফাত_আহমেদ.png/.pdf`) with crisp Bangla text and table cells visually verified |
| Mobile `360×800` & touch targets (`F3`) | RUN (FIXED & RE-RUN PASS) | `overflow: false, scrollWidth: 360, uniBrowseBtn: 82×44, peekBtn: 44×44, pdfBtn2: 44×44, footerSmall: 0` |
| Service Worker & clean-URL routes (`F5`) | RUN (PASS) | `/`, `/about`, `/tutorials`, `/assignment-cover-page`, `/lab-report-cover-page` all `200`; SW state `activated`, cache `coverlab-v5.16.0` |
| README screenshots (`F14`) | RUN (PASS) | Captured and visually inspected `docs/screenshots/{desktop-editor,studio-canvas,mobile-360}.png` |
| Console errors / warnings / page errors | RUN (PASS) | `errors: []`, `warnings: []` |
| Prior `v5.13.0`–`v5.14.0` checks retained | PASS | 30/30 template × mode conversion fidelity (`missingMap: {}, overlapMap: {}, logoMap: []`), 6 SVG ornaments, Layers empty state, university request link, `isBlankCanvas()`, XSS `localStorage` test |

## Not Run in This Environment
| Check | Status | Reason |
| --- | --- | --- |
| Real Android phone (touch/soft keyboard) | NOT RUN | Container has headless Chromium only |
| iOS Safari / iPadOS Add to Home Screen | NOT RUN | No Safari/WebKit runtime in container |
| Printed physical A4 paper / OS print dialog PDF | NOT RUN | No physical printer / OS print dialog |
| Lighthouse audit | NOT RUN | Not run in this session |
| Batch CSV → ZIP full multi-row browser download loop | NOT RUN | Modal open verified and CSV/ZIP bytes unit-tested via `node:test` |
| Bangla translation native-speaker review | NOT RUN | Marked as draft scaffold in `js/i18n.js` |
