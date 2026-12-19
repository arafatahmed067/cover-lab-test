# CoverLab — Implementation Report

**Version:** 5.1.0 (UI/UX Reorganisation & Product Refinement)  
**Architecture:** Pure static HTML, CSS, and JavaScript (no framework, no build system, no backend, no database)  
**Updated:** 2026-12-19

## Summary of Changes

### 1. Editor-First Homepage (`index.html`)
- Users land directly in the A4 cover-page editor with heading **`Academic Cover Page Creator`** and subtitle **`Create, customise and download your academic cover pages.`**
- Removed marketing hero showcase, university logo strip, guide cards, and FAQ wall from the homepage.
- Compact header provides `CoverLab` branding plus `About` and `Tutorials` navigation links.
- Footer links trimmed to `About`, `Tutorials`, `University Directory`, `Assignment Guide`, `Lab Report Guide`, and `Privacy & Analytics`.

### 2. University Selection Moved to Step 1 (`Course`)
- Moved the entire `#uniSelector` + logo control block (`#logoPrev`, `#logoUpload`, `#logoDefault`, `#logoNone`, `#showLogo`) into Step 1 (`#p-course`) between `Date format on the cover` and `Course` (`Course name`, `Course code`).
- Exact Step 1 order: `Saved courses` → `About your assignment / lab report` → `University` → `Course` → `Advanced cover` → `Next: Faculty`.
- Removed the duplicate university/logo block from Step 4 (`#p-design`).
- Updated `js/university-selector.js` to be compact and collapsible (`Search` input + `Browse/Hide` toggle), neutrally alphabetical inside the picker, with division filters (`All`, `Dhaka`, `Sylhet`, `Chattogram`, `Rajshahi`, `Khulna`, `Other`), `Continue without a university preset`, and data-URI caching/inlining for SVG `<foreignObject>` PDF/PNG export.

### 3. Preserved Core Editor & Features
- Assignment / Lab report mode toggle unchanged.
- 4-step tab layout (`1 Course`, `2 Faculty`, `3 Student`, `4 Design`) unchanged.
- Desktop two-column layout (left editor panel, right live A4 preview) and preview toolbar (`< Classic >`, `- % + Fit`, Print, PNG, Export PDF) preserved.
- All 20 cover layouts, 24 colour palettes, 5 fonts, direct on-page editing, advanced custom lines/font sizes, saved courses, `localStorage` key `coverlab2`, PDF/PNG/Print export, and offline PWA support preserved.

### 4. Standalone `About` and `Tutorials` Pages
- Added `about/index.html` containing project overview, motivation, exact independence disclaimer, developer credit (`Arafat Ahmed`, `MU CSE 65`), privacy note, and configurable contact email loaded from `js/config.js`.
- Added `tutorials/index.html` with 8 concise step-by-step guides, FAQs, and links to preserved reference guides.

### 5. Neutral Branding & Honest Logo Provenance
- Updated `index.html`, `manifest.webmanifest`, `README.md`, and SEO guide headers/footers to use neutral, Bangladesh-wide positioning while keeping all Sylhet and MU university records intact.
- Replaced misleading "verified official logo" labels with honest provenance fields inside `data/universities.json` (`official_website`, `wikimedia_sourced`, `wikipedia_sourced`, `unavailable`) and reflected them in `sylhet-university-cover-page/`, `bangladesh-university-cover-page/`, and `docs/UNIVERSITY_LOGO_SOURCES.md`.

### 6. Centralized Configuration & Analytics Deduplication
- Added `js/config.js` (`window.CL_CONFIG`) holding `GA4_MEASUREMENT_ID`, `CONTACT_EMAIL`, `DEVELOPER_NAME`, and `DEVELOPER_TAG`.
- Loaded `js/config.js` before `js/analytics.js` across `index.html`, `about/`, `tutorials/`, and all 5 SEO reference pages.
- Fixed duplicate events in `js/app.js` / `js/analytics.js`:
  - `course_saved` replaces duplicate `course_saved` + `preset_saved`.
  - `course_loaded` replaces duplicate `course_loaded` + `preset_loaded`.
  - `ui_theme_selected` separates app UI theme switching from cover palette `theme_selected`; initial load runs silently (`setTheme(S.theme, true)`).
  - `editor_step_completed` now tracks the step actually left when advancing.
  - `customization_completed` now fires only on completed export after a real customization change (`CLAnalytics.markCustomized()`).

### 7. Service Worker & Sitemap Updates
- Bumped `sw.js` `VERSION` to `coverlab-v5.1.0` and added `js/config.js`, `about/index.html`, and `tutorials/index.html` to `APP_FILES`.
- Added `/about` and `/tutorials` to `sitemap.xml`.

## Known Limitations
- `GA4_MEASUREMENT_ID` is intentionally left as placeholder `G-XXXXXXXXXX` and `CONTACT_EMAIL` is intentionally left empty in `js/config.js` until the owner provides real values.
- 3 universities (`rtm-aktu`, `nub`, `bubt`) do not have bundled logo files and display a manual-upload option.
- Interactive real-device browser testing (mobile Safari/Chrome print, PDF rasterization fidelity across all 20 layouts, live GA4 DebugView) must be performed manually by the owner after deployment; see `docs/TESTING_REPORT.md`.
