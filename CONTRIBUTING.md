# Contributing to CoverLab

Thank you for helping improve CoverLab!

## Core Principles
- Pure static HTML, CSS, and vanilla JS — no framework, bundler, or runtime CDN dependencies.
- Everything must work offline via `sw.js` and deploy as-is on Vercel (`cleanUrls`).
- Backward compatibility for `localStorage.coverlab2`, `coverlab_canvas_templates_v1`, backups, and share codes is mandatory.

## Local Development & Tests
- Serve `/coverlab` with any static HTTP server (for example `npx serve .` or `python3 -m http.server 8080`).
- Run unit tests (requires Node 20+, zero npm installs):
  ```bash
  npm test
  ```
- Run syntax checks before opening a PR:
  ```bash
  for f in js/*.js sw.js; do node --check "$f" || exit 1; done
  ```
- Any new CSS, JS, or HTML page must be added to `APP_FILES` in `sw.js`, and `VERSION` must be bumped when shipped assets change.

## Adding or Fixing a University Logo
Use the **University Request** issue template and attach a clean SVG or transparent PNG along with the official university source URL.
