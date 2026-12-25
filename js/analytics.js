/* CoverLab Privacy-First Google Analytics 4 (GA4) module.
 *
 * Configuration lives in js/config.js (window.CL_CONFIG.GA4_MEASUREMENT_ID).
 * While set to the placeholder 'G-XXXXXXXXXX', NO external scripts load and NO events are sent.
 * CoverLab works identically whether analytics is configured, declined, blocked, or offline.
 *
 * Event deduplication rules:
 * - One canonical event per actual user action (no synonymous duplicate pairs).
 * - Never sends student names, IDs, teacher names, course titles/codes, assignment topics,
 *   cover-page text, uploaded logo files, or personal data from localStorage.
 */
(function () {
  'use strict';

  var cfg = window.CL_CONFIG || {};
  var CONFIG = {
    MEASUREMENT_ID: String(cfg.GA4_MEASUREMENT_ID || 'G-XXXXXXXXXX').trim(),
    CONSENT_KEY: 'coverlab.analyticsConsent', // 'granted' | 'denied'
    DEBUG: false
  };

  var PLACEHOLDER_RE = /^G-X+$/i;
  var VALID_ID_RE = /^G-[A-Z0-9]{6,12}$/i;

  var ALLOWED_PARAMS = {
    university_id: 1,
    template_id: 1,
    theme_id: 1,
    palette_id: 1,
    font_id: 1,
    export_format: 1,
    editor_step: 1,
    logo_type: 1,
    device_category: 1,
    cover_mode: 1,
    division: 1,
    cta_id: 1,
    faq_id: 1,
    link_target: 1,
    search_has_results: 1,
    error_code: 1,
    page_group: 1
  };

  var state = {
    loaded: false,
    started: false,
    completed: false,
    customized: false,
    stepViewed: Object.create(null),
    stepCompleted: Object.create(null),
    lastDedup: Object.create(null),
    consent: readConsent()
  };

  function isConfigured() {
    var id = String(CONFIG.MEASUREMENT_ID || '').trim();
    return VALID_ID_RE.test(id) && !PLACEHOLDER_RE.test(id);
  }

  function readConsent() {
    try {
      var v = localStorage.getItem(CONFIG.CONSENT_KEY);
      return v === 'granted' || v === 'denied' ? v : null;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(val) {
    state.consent = val;
    try {
      localStorage.setItem(CONFIG.CONSENT_KEY, val);
    } catch (e) { /* storage unavailable */ }
  }

  function deviceCategory() {
    var w = window.innerWidth || 1024;
    if (w < 640) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  }

  function sanitizeParams(raw) {
    var out = { device_category: deviceCategory() };
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function (k) {
      if (!ALLOWED_PARAMS[k]) return;
      var v = raw[k];
      if (typeof v === 'boolean' || typeof v === 'number') {
        out[k] = v;
      } else if (typeof v === 'string') {
        var clean = v.trim().toLowerCase().replace(/[^a-z0-9_.:/-]/g, '').slice(0, 64);
        if (clean) out[k] = clean;
      }
    });
    return out;
  }

  function loadGtag() {
    if (state.loaded || !isConfigured() || state.consent !== 'granted') return false;
    state.loaded = true;
    try {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted'
      });
      window.gtag('js', new Date());
      window.gtag('config', CONFIG.MEASUREMENT_ID, {
        anonymize_ip: true,
        send_page_view: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.MEASUREMENT_ID);
      s.onerror = function () { /* silently ignore blockers/offline */ };
      document.head.appendChild(s);
      return true;
    } catch (e) {
      return false;
    }
  }

  function track(eventName, params, dedupKey, dedupMs) {
    if (!eventName || typeof eventName !== 'string') return;
    if (dedupKey) {
      var now = Date.now();
      var prev = state.lastDedup[dedupKey] || 0;
      if (now - prev < (dedupMs || 1500)) return;
      state.lastDedup[dedupKey] = now;
    }

    var safe = sanitizeParams(params);
    if (CONFIG.DEBUG && window.console && console.debug) {
      console.debug('[CoverLab Analytics]', eventName, safe, { configured: isConfigured(), consent: state.consent });
    }

    if (state.consent !== 'granted' || !isConfigured()) return;
    if (!state.loaded) loadGtag();
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, safe);
      }
    } catch (e) { /* never block app execution */ }
  }

  function markEditorStarted(step) {
    if (state.started) return;
    state.started = true;
    track('editor_started', { editor_step: step || 'course' }, 'editor_started', 60000);
  }

  function markStepViewed(step) {
    if (!step || state.stepViewed[step]) return;
    state.stepViewed[step] = true;
    track('editor_step_viewed', { editor_step: step });
  }

  function markStepCompleted(step, mode) {
    if (!step || state.stepCompleted[step]) return;
    state.stepCompleted[step] = true;
    track('editor_step_completed', { editor_step: step, cover_mode: mode || 'assignment' });
  }

  function markCustomized() {
    state.customized = true;
  }

  function markEditorCompleted(fmt, meta) {
    state.completed = true;
    if (state.customized) {
      track('customization_completed', meta || { export_format: fmt || 'pdf' }, 'customization_completed', 30000);
    }
    track('editor_completed', { export_format: fmt || 'pdf' }, 'editor_completed', 3000);
  }

  /* ---------- Consent Banner UI ---------- */
  function injectBanner() {
    if (document.getElementById('clConsent')) return;
    var bar = document.createElement('aside');
    bar.id = 'clConsent';
    bar.className = 'cl-consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Privacy and analytics preferences');
    bar.hidden = true;

    var text = document.createElement('div');
    text.className = 'cl-consent-txt';
    var title = document.createElement('strong');
    title.textContent = 'Privacy-friendly analytics';
    var desc = document.createElement('p');
    desc.textContent = isConfigured()
      ? 'Allow anonymous usage analytics (preset IDs, layouts, and export counts) to help improve CoverLab. Your names, IDs, course text, and uploaded logos are never sent.'
      : 'CoverLab saves your work only in this browser. Optional anonymous analytics is not configured yet, so no data is sent.';
    text.append(title, desc);

    var actions = document.createElement('div');
    actions.className = 'cl-consent-act';
    var decline = document.createElement('button');
    decline.type = 'button';
    decline.className = 'btn btn--sm';
    decline.id = 'clConsentNo';
    decline.textContent = 'Decline';
    var accept = document.createElement('button');
    accept.type = 'button';
    accept.className = 'btn btn--sm btn--primary';
    accept.id = 'clConsentYes';
    accept.textContent = 'Allow anonymous stats';
    actions.append(decline, accept);

    bar.append(text, actions);
    document.body.appendChild(bar);

    decline.onclick = function () {
      saveConsent('denied');
      bar.hidden = true;
    };
    accept.onclick = function () {
      saveConsent('granted');
      bar.hidden = true;
      if (isConfigured()) {
        loadGtag();
        track('landing_page_view', { page_group: document.body.dataset.pageGroup || 'home' }, 'lpv', 60000);
      }
    };
  }

  function showConsentBanner() {
    injectBanner();
    var bar = document.getElementById('clConsent');
    if (bar) bar.hidden = false;
  }

  function initAutoEvents() {
    if (isConfigured() && state.consent === null) {
      setTimeout(showConsentBanner, 1800);
    } else if (isConfigured() && state.consent === 'granted') {
      loadGtag();
    }

    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-privacy-btn]') : null;
      if (btn) { showConsentBanner(); return; }

      var cta = e.target && e.target.closest ? e.target.closest('[data-cta]') : null;
      if (cta) track('cta_clicked', { cta_id: cta.dataset.cta, page_group: document.body.dataset.pageGroup || 'home' });

      var ext = e.target && e.target.closest ? e.target.closest('a[href^="http"]') : null;
      if (ext && ext.origin !== location.origin) {
        track('external_link_clicked', { link_target: ext.hostname || 'external' });
      }
    });

    document.addEventListener('toggle', function (e) {
      var d = e.target;
      if (d && d.tagName === 'DETAILS' && d.open && d.dataset && d.dataset.faq) {
        track('faq_opened', { faq_id: d.dataset.faq }, 'faq:' + d.dataset.faq, 5000);
      }
    }, true);

    var isEditor = !!document.getElementById('app');
    if (isEditor) {
      track('editor_opened', { page_group: 'editor' }, 'editor_opened', 60000);
    } else {
      track('landing_page_view', { page_group: document.body.dataset.pageGroup || 'content' }, 'lpv', 60000);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && state.started && !state.completed) {
        track('editor_abandoned', { page_group: 'editor' }, 'editor_abandoned', 60000);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAutoEvents);
  } else {
    initAutoEvents();
  }

  window.CLAnalytics = {
    config: CONFIG,
    isConfigured: isConfigured,
    getConsent: function () { return state.consent; },
    openPreferences: showConsentBanner,
    track: track,
    markEditorStarted: markEditorStarted,
    markStepViewed: markStepViewed,
    markStepCompleted: markStepCompleted,
    markCustomized: markCustomized,
    markEditorCompleted: markEditorCompleted
  };
})();
