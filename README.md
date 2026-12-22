# CoverLab

**Academic Cover Page Creator**

A lightweight, editor-first web tool for creating, customising, and downloading A4 assignment and lab report cover pages. Pure static HTML, CSS, and JavaScript — no framework, no build step, no backend, no database.

CoverLab is an independent personal project. It is not an official platform, service or product of any university and is not officially affiliated with or endorsed by the universities whose names or logos may appear in the application.

## Folder Map

```
index.html                              Editor-first homepage (4-step studio + live A4 preview)
about/                                  About, independence notice, developer & configurable contact
tutorials/                              8 step-by-step tutorials, FAQs & reference guide links
404.html                                Branded 404 error page
robots.txt                              Search crawler directives (links sitemap.xml)
sitemap.xml                             XML sitemap (homepage, about, tutorials, 5 SEO guides)
vercel.json                             Vercel headers, cleanUrls, caching rules
manifest.webmanifest                    PWA identity, icons, colours
sw.js                                   Offline service worker (v5.9.2)
css/                                    app.css, features.css, layout.css, glass.css, upgrade.css
js/                                     config.js, app.js, cover-css.js, glass.js, logo-data.js,
                                        pwa.js, universities-data.js, university-selector.js, analytics.js
data/universities.json                  Single source of truth (56 universities; 53 logo files, 3 unavailable)
assets/universities/                    53 sanitized university logo assets (lazy-loaded)
icons/                                  App & favicon icons
metropolitan-university-cover-page/     Dedicated MU cover page reference guide
sylhet-university-cover-page/           Sylhet division universities reference page
bangladesh-university-cover-page/       Full 56-university directory
assignment-cover-page/                  Assignment cover formatting guide
lab-report-cover-page/                  Lab report cover formatting guide
docs/                                   Implementation, logo sources, SEO audit, analytics,
                                        testing report & deployment guide
```

## Configuration (`js/config.js`)

Edit `js/config.js` to configure:
- `GA4_MEASUREMENT_ID`: Replace `G-XXXXXXXXXX` with your Google Analytics 4 Measurement ID (analytics stays inactive until replaced and consented by the user).
- `CONTACT_EMAIL`: Leave empty to show the unconfigured placeholder on `/about`, or enter an email address to render a `mailto:` contact link automatically.
- `DEVELOPER_NAME` / `DEVELOPER_TAG`: Displayed on `/about`.

## Deploy on Vercel (Zero Build Step)

1. Push this folder to GitHub.
2. Import in Vercel with **Framework Preset:** `Other`, **Build Command:** *(empty)*, **Output Directory:** *(empty)*.
3. Optionally configure `js/config.js`.
4. Submit `sitemap.xml` in Google Search Console.

See `docs/DEPLOYMENT_GUIDE.md` for full instructions.
