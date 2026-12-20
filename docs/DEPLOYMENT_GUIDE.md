# CoverLab — Deployment Guide

CoverLab is a pure static HTML/CSS/JS site with no mandatory build step, backend, or database.

## 1. Configure Optional Settings (`js/config.js`)
Before deploying, optionally edit `js/config.js`:
```js
window.CL_CONFIG = {
  GA4_MEASUREMENT_ID: 'G-XXXXXXXXXX', // Replace with real GA4 ID to enable consented analytics
  CONTACT_EMAIL: '',                  // Set e.g. 'you@example.com' to show mailto link on /about
  DEVELOPER_NAME: 'Arafat Ahmed',
  DEVELOPER_TAG: 'MU CSE 65'
};
```
- Leaving `GA4_MEASUREMENT_ID` as `'G-XXXXXXXXXX'` keeps analytics completely inactive.
- Leaving `CONTACT_EMAIL` empty displays an honest unconfigured notice on `/about`.

## 2. Deploy on Vercel (Recommended)
1. Extract `CoverLab-Upgraded.zip` and push its contents to your GitHub repository.
2. In Vercel, import the repository with:
   - **Framework Preset:** `Other`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** *(leave empty)*
3. Vercel reads `vercel.json` automatically for `cleanUrls`, security headers, and caching rules.

## 3. Post-Deployment Verification
1. Open `/` and confirm the editor loads immediately with `Academic Cover Page Creator` and `University` inside Step 1 (`Course`).
2. Visit `/about` and `/tutorials` and verify links, layout, and mobile responsiveness.
3. Visit `/metropolitan-university-cover-page`, `/sylhet-university-cover-page`, `/bangladesh-university-cover-page`, `/assignment-cover-page`, `/lab-report-cover-page`, and a missing URL to confirm `/404.html`.
4. Confirm `sw.js` registers cleanly (`coverlab-v5.1.0`) and offline reload works after one online visit.
5. Verify `/sitemap.xml` and `/robots.txt` return HTTP `200`, then submit `sitemap.xml` in Google Search Console.
