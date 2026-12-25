# CoverLab — Analytics Event Dictionary

**Implementation:** `js/analytics.js` (configured via `js/config.js` → `window.CL_CONFIG.GA4_MEASUREMENT_ID`)  
**Privacy:** Analytics remains completely disabled when `GA4_MEASUREMENT_ID` is `G-XXXXXXXXXX` or empty, and requires explicit user consent before loading `gtag.js`. All payloads pass through a strict parameter allowlist to prevent sending student PII (names, IDs, titles, teacher names, emails, or uploaded logo contents).

## Page Groups (`data-page-group`)
- `editor` — `/` (`index.html`)
- `about` — `/about/`
- `tutorials` — `/tutorials/`
- `mu_landing` — `/metropolitan-university-cover-page/`
- `sylhet_landing` — `/sylhet-university-cover-page/`
- `bd_landing` — `/bangladesh-university-cover-page/`
- `assignment_landing` — `/assignment-cover-page/`
- `lab_landing` — `/lab-report-cover-page/`
- `not_found` — `/404.html`

## Active Events

| Event Name | Trigger | Allowed Parameters | Notes |
| --- | --- | --- | --- |
| `editor_opened` | Editor homepage loads (`data-page-group="editor"`) | `page_group` | Deduped 60s; prevents duplicate `landing_page_view` on editor |
| `landing_page_view` | Non-editor pages load | `page_group` | Deduped 60s |
| `editor_started` | First meaningful editor interaction | `editor_step` | Deduped 60s |
| `editor_step_viewed` | User switches to a step tab | `editor_step` | Fires for `course`, `faculty`, `student`, `design`, `studio` |
| `studio_opened` | User opens the optional Studio tab | `editor_step`, `cover_mode` | Deduped 15s |
| `studio_category_opened` | User selects a category in the Studio rail | `editor_step` | Deduped 4s; value is category ID |
| `inspect_used` | User enables Studio Inspect mode | `editor_step` | Deduped 5s |
| `project_exported` | User exports a full project backup `.json` | `cover_mode`, `template_id` | Deduped 5s; never sends user data |
| `project_imported` | User restores a full project backup `.json` | `cover_mode`, `template_id` | Deduped 5s; never sends user data |
| `editor_step_completed` | User advances forward from one step tab to a later step | `editor_step`, `cover_mode` | Tracks the step actually left (`prev`) |
| `editor_completed` | PDF or PNG export succeeds | `export_format` | Deduped 3s |
| `editor_abandoned` | Page hidden/unloaded before export after starting | `page_group` | Deduped 60s |
| `university_search` | User searches inside the University picker | `search_has_results` | Deduped 2s; never sends raw query text |
| `university_selected` | User selects a university preset or skips | `university_id`, `logo_type`, `cover_mode` | Fired by `js/university-selector.js` |
| `university_logo_applied` | Preset logo image successfully applied | `university_id`, `logo_type` | Fired by `js/university-selector.js` |
| `custom_logo_uploaded` | User uploads a local logo image | `logo_type` | Never sends filename or image bytes |
| `custom_logo_removed` | User restores default or chooses No logo after custom upload | `university_id` / `logo_type` | Conditional on previous `logoType === 'custom'` |
| `template_selected` | User selects a cover layout | `template_id`, `cover_mode` | Also calls `markCustomized()` |
| `theme_selected` | User selects a cover **colour palette** | `palette_id`, `template_id` | Cover palette only (separated from UI theme) |
| `ui_theme_selected` | User switches app **UI appearance theme** | `theme_id` | Suppressed on initial page load (`silent = true`) |
| `color_changed` | User drags custom accent colour picker | `template_id` | Deduped 4s |
| `font_changed` | User selects a cover font | `font_id`, `template_id` | Also calls `markCustomized()` |
| `customization_completed` | Export succeeds **after** at least one design change | `export_format`, `template_id`, `palette_id`, `font_id` | Deduped 30s; no longer fired prematurely on template click |
| `course_saved` | User clicks Save course preset | `university_id` | Deduped 3s; replaced duplicate `preset_saved` |
| `course_loaded` | User loads a saved course preset | `university_id` | Deduped 3s; replaced duplicate `preset_loaded` |
| `export_started` | PDF/PNG export initiated | `export_format`, `template_id`, `university_id`, `logo_type`, `cover_mode` | |
| `pdf_downloaded` | PDF export succeeded | `export_format`, `template_id`, `university_id`, `logo_type`, `cover_mode` | |
| `png_downloaded` | PNG export succeeded | `export_format`, `template_id`, `university_id`, `logo_type`, `cover_mode` | |
| `export_failed` | Export threw an error | `export_format`, `error_code` | Uses fixed code `render_error` |
| `cta_clicked` | Click on element with `data-cta` | `cta_id`, `page_group` | |
| `external_link_clicked` | Click on external HTTP link | `link_target` | Hostname only |
| `faq_opened` | Opening a `<details data-faq="...">` item | `faq_id` | Deduped 5s |
| `pwa_install_prompted` | Browser fires `beforeinstallprompt` | — | Deduped 60s |
| `pwa_install_clicked` | User clicks install button | — | Deduped 2s |
| `pwa_installed` | Browser fires `appinstalled` | — | Deduped 60s |
| `offline_mode_used` | Browser enters offline state | — | Deduped 60s |

## Removed Duplicate / Noisy Events
- `preset_saved` (merged into `course_saved`)
- `preset_loaded` (merged into `course_loaded`)
- Initial-load `theme_selected` (suppressed; UI theme now uses `ui_theme_selected`)
- Premature `customization_completed` on layout click (now gated on export after customization)
