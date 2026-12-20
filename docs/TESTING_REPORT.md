# CoverLab — Testing Report

**Version:** 5.1.0  
**Date:** 2026-12-19

## Automated Verification Executed

| Check | Result |
| --- | --- |
| JavaScript syntax (`node --check` on all `js/*.js` + `sw.js`) | **PASS** — 10/10 passed |
| JSON validation (`data/universities.json`, `manifest.webmanifest`, `vercel.json`, `metadata.json`) | **PASS** — 4/4 passed |
| XML sitemap validation (`sitemap.xml`) | **PASS** — valid XML, 8 URLs |
| Internal HTML links & local asset references (9 HTML pages) | **PASS** — 256 refs checked, 0 broken |
| Config load order (`js/config.js` before `js/analytics.js`) | **PASS** — verified on all pages loading analytics |
| Service Worker precache list (`sw.js` `APP_FILES`) | **PASS** — 26/26 files exist on disk |
| SVG security scan (`assets/universities/*.svg`) | **PASS** — 26 SVGs scanned, 0 `<script>`, `javascript:`, or inline event handlers |
| Deprecated duplicate analytics events (`preset_saved`, `preset_loaded`) | **PASS** — absent from `js/app.js` |
| Step 1 (`#p-course`) unique university & logo DOM IDs (`#uniSelector`, `#logoPrev`, `#logoUpload`, `#logoDefault`, `#logoNone`, `#showLogo`) | **PASS** — each appears once inside `#p-course` |
| Step 1 ordering (`Saved courses` → `About` → `University` → `Course` → `Advanced cover`) | **PASS** — verified |
| Bundled university logo files referenced by `data/universities.json` | **PASS** — 53/53 exist |

## Not Automated / Requires Manual Browser Testing

The following interactive browser and device behaviours were **not** run in a real desktop/mobile browser in this environment and should be spot-checked after deployment:
1. Visual rendering and horizontal-scroll check at 360px, 390px, 768px, 1280px, and 1440px viewports across Chrome, Firefox, and Safari.
2. Interactive PDF/PNG download fidelity across all 20 layouts, custom uploaded logos, and preset university logos (confirming `<foreignObject>` data-URI inlining on Safari/iOS and Android Chrome).
3. Browser native Print / Save-as-PDF output pagination (single A4 page with zero trailing blank page).
4. Service worker installation, update transition (`coverlab-v5.0.0` → `coverlab-v5.1.0`), and offline reload behaviour.
5. Live Google Analytics 4 DebugView verification after replacing `G-XXXXXXXXXX` in `js/config.js` and granting consent.
6. `CONTACT_EMAIL` `mailto:` link rendering on `/about/` after configuring a real email address in `js/config.js`.
