/* CoverLab service worker v5.12.0: offline-ready under Vercel cleanUrls.
 *
 * - Precaches extensionless app shell, SEO pages, and all core/Studio static assets.
 * - Answers navigations from the matching cached page first (/about, /tutorials, guides)
 *   before falling back to the './' app shell (F5).
 * - Bypasses /download/ paths so large archive downloads never hit the 4 s timeout.
 * - Strips redirected flag before caching so offline navigation never triggers ERR_FAILED.
 * - Uses stale-while-revalidate for /assets/universities/* logos in coverlab-logos-v2.
 */
const VERSION = 'coverlab-v5.18.0';
const CACHE = VERSION;
const LOGO_CACHE = 'coverlab-logos-v2';

const APP_FILES = [
  './',
  'about',
  'tutorials',
  'assignment-cover-page',
  'lab-report-cover-page',
  'bangladesh-university-cover-page',
  'metropolitan-university-cover-page',
  'sylhet-university-cover-page',
  'manifest.webmanifest',
  'css/fonts.css',
  'css/app.css',
  'css/features.css',
  'css/layout.css',
  'css/glass.css',
  'css/upgrade.css',
  'css/ui-tokens.css',
  'css/ui-styles.css',
  'css/design.css',
  'css/studio.css',
  'css/canvas.css',
  'css/studio-mobile.css',
  'css/mobile-fix.css',
  'css/workflows.css',
  'js/config.js',
  'js/ui-style.js',
  'js/i18n.js',
  'js/trust.js',
  'js/logo-data.js',
  'js/universities-data.js',
  'js/analytics.js',
  'js/university-selector.js',
  'js/cover-css.js',
  'js/design-config.js',
  'js/design-engine.js',
  'js/design-presets.js',
  'js/design-panel.js',
  'js/canvas-model.js',
  'js/canvas-templates.js',
  'js/canvas-editor.js',
  'js/canvas-panels.js',
  'js/studio-mobile.js',
  'js/studio.js',
  'js/studio-loader.js',
  'js/app.js',
  'js/workflows.js',
  'js/glass.js',
  'js/pwa.js',
  'icons/favicon.svg',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/og-image.png',
  'fonts/hind-siliguri-bn-400.woff2',
  'fonts/hind-siliguri-bn-600.woff2',
  'fonts/hind-siliguri-bn-700.woff2',
  'fonts/hind-siliguri-lat-400.woff2',
  'fonts/hind-siliguri-lat-700.woff2',
  'fonts/inter-400.woff2',
  'fonts/inter-600.woff2',
  'fonts/inter-700.woff2',
  'fonts/jetbrains-mono-400.woff2',
  'fonts/jetbrains-mono-700.woff2',
  'fonts/merriweather-400.woff2',
  'fonts/merriweather-700.woff2',
  'fonts/noto-serif-bengali-bn-400.woff2',
  'fonts/noto-serif-bengali-bn-700.woff2',
  'fonts/noto-serif-bengali-lat-400.woff2',
  'fonts/noto-serif-bengali-lat-700.woff2',
  'fonts/playfair-display-600-italic.woff2',
  'fonts/playfair-display-600.woff2',
  'fonts/playfair-display-700.woff2',
  'fonts/source-serif-4-400.woff2',
  'fonts/source-serif-4-600.woff2',
  'fonts/source-serif-4-700.woff2',
  'fonts/space-grotesk-500.woff2',
  'fonts/space-grotesk-700.woff2',
  'fonts/LICENSE-hind-siliguri.txt',
  'fonts/LICENSE-inter.txt',
  'fonts/LICENSE-jetbrains-mono.txt',
  'fonts/LICENSE-merriweather.txt',
  'fonts/LICENSE-noto-serif-bengali.txt',
  'fonts/LICENSE-playfair-display.txt',
  'fonts/LICENSE-source-serif-4.txt',
  'fonts/LICENSE-space-grotesk.txt'
];

const abs = p => new URL(p, self.registration.scope).href;

async function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  const blob = await res.blob();
  return new Response(blob, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
}

async function putClean(cache, key, res) {
  try {
    const clean = await cleanResponse(res);
    await cache.put(key, clean);
  } catch (e) { /* ignore storage quota or clone errors */ }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(APP_FILES.map(async p => {
      try {
        const res = await fetch(new Request(abs(p), { cache: 'reload' }));
        if (res && res.ok) await putClean(cache, abs(p), res);
      } catch (e) { /* offline during install: saved on next online visit */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(k => k.startsWith('coverlab-') && k !== CACHE && k !== LOGO_CACHE)
        .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

/* Stale-while-revalidate for university logo assets */
async function logoSWR(request, event) {
  const cache = await caches.open(LOGO_CACHE);
  const hit = await cache.match(request);
  const refresh = fetch(request)
    .then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        event.waitUntil(putClean(cache, request, copy));
      }
      return res;
    })
    .catch(() => null);

  if (hit) {
    event.waitUntil(refresh);
    return hit;
  }
  const net = await refresh;
  if (net) return net;
  return new Response('', { status: 503, statusText: 'Offline' });
}

/* Match exact cached navigation path (handling trailing slashes / cleanUrls) before app shell */
async function matchNavigationCache(cache, request) {
  const direct = await cache.match(request, { ignoreSearch: true });
  if (direct) return direct;
  const url = new URL(request.url);
  const trimmed = url.pathname.replace(/\/+$/, '');
  if (trimmed && trimmed !== '/') {
    const rel = trimmed.replace(/^\/+/, '');
    const candidates = [
      abs(rel),
      abs(rel + '/'),
      abs(rel + '.html'),
      abs(rel + '/index.html')
    ];
    for (const c of candidates) {
      const hit = await cache.match(c, { ignoreSearch: true });
      if (hit) return hit;
    }
  }
  return null;
}

/* Network first (4 s limit), then matching cached page; app shell './' only as final fallback */
async function networkFirst(request, event) {
  const cache = await caches.open(CACHE);
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4000);
    const res = await fetch(request, { signal: ctl.signal });
    clearTimeout(timer);
    if (res && res.ok) {
      const copy = res.clone();
      event.waitUntil(putClean(cache, request, copy));
    }
    return res;
  } catch (e) {
    if (request.mode === 'navigate') {
      const matched = await matchNavigationCache(cache, request);
      if (matched) return matched;
      const shell = await cache.match(abs('./'));
      if (shell) return shell;
    } else {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
    }
    return new Response(
      'CoverLab is offline and this file was not saved yet. Open the app once while online.',
      { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/download/')) return;
  if (url.pathname.includes('/assets/universities/')) {
    event.respondWith(logoSWR(req, event));
    return;
  }
  event.respondWith(networkFirst(req, event));
});

self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});
