import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate, NetworkOnly, NetworkFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

// --- Configuration ---
const CORE_DATA_CACHE_NAME = 'annuskha-core-data-v3';
const OFFLINE_ASSETS_CACHE_NAME = 'annuskha-offline-assets-v2';
const EXTERNAL_ASSETS_CACHE_NAME = 'annuskha-external-assets-v2';

// --- Service Worker Lifecycle ---
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

self.addEventListener('install', (event) => {
  console.log('[SW] Install');
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Activate');
  event.waitUntil(
    (async () => {
      try { await self.registration.navigationPreload?.enable(); } catch {}

      const keepSet = new Set([
        CORE_DATA_CACHE_NAME,
        OFFLINE_ASSETS_CACHE_NAME,
        EXTERNAL_ASSETS_CACHE_NAME,
      ]);

      const names = await caches.keys();
      await Promise.all(
        names.map(async (name) => {
          if (name.startsWith('annuskha-core-data') && name !== CORE_DATA_CACHE_NAME) {
            console.log('[SW] Deleting old core data cache:', name);
            return caches.delete(name);
          }
          if (name.startsWith('annuskha-') && !keepSet.has(name)) {
            console.log('[SW] Deleting old annuskha cache:', name);
            return caches.delete(name);
          }
          if (name.startsWith('external-assets-')) {
            console.log('[SW] Deleting legacy external cache:', name);
            return caches.delete(name);
          }
          return null;
        })
      );

      await self.clients.claim();
    })()
  );
});

// --- Helpers (إضافة بسيطة فقط لمنع كاش الصوتيات) ---
const isAudio = (url, req) =>
  (req && req.destination === 'audio') ||
  /\.(mp3|m4a|aac|ogg|oga|wav|flac|opus)$/i.test(url.pathname);

// 0) منع كاش الصوتيات (لا precache ولا runtime)
registerRoute(
  ({ url, request }) => isAudio(url, request),
  new NetworkOnly()
);

// --- Caching Strategies & Routing ---

// 1) Core JSON Data (Quran, Fawaed)
registerRoute(
  ({ url }) =>
    url.hostname === 'corsproxy.io' &&
    url.search.includes('nuskha-ai.netlify.app') &&
    (url.search.includes('quran_final_textonly_noaudio-v7.json') || url.search.includes('fawaed-page-v1.json')),
  new CacheFirst({
    cacheName: CORE_DATA_CACHE_NAME,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 8 }),
    ],
  })
);

// 2) Quran Page Images (weserv) — More robust cache key
const customCacheKeyPlugin = {
  cacheKeyWillBeUsed: async ({ request }) => {
    const url = new URL(request.url);
    ['retry','dpr','w','h','fit','output'].forEach(k => url.searchParams.delete(k));
    return url.toString();
  },
};
registerRoute(
  ({ url }) => url.hostname.includes('images.weserv.nl'),
  new CacheFirst({
    cacheName: OFFLINE_ASSETS_CACHE_NAME,
    plugins: [
      customCacheKeyPlugin,
      new ExpirationPlugin({ maxEntries: 1500, purgeOnQuotaError: true }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);

// 3) External Assets
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({ cacheName: EXTERNAL_ASSETS_CACHE_NAME })
);
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: EXTERNAL_ASSETS_CACHE_NAME,
    plugins: [
      new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * 24 * 60 * 60 }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);
registerRoute(
  ({ url }) => url.origin === 'https://cdnjs.cloudflare.com',
  new StaleWhileRevalidate({ cacheName: EXTERNAL_ASSETS_CACHE_NAME })
);

// 4) Uthmani / local fonts (same-origin)
registerRoute(
  ({ url, request }) => request.destination === 'font' && url.origin === self.location.origin,
  new CacheFirst({
    cacheName: OFFLINE_ASSETS_CACHE_NAME,
    plugins: [new ExpirationPlugin({ maxEntries: 5 })],
  })
);

// 5) Navigation Fallback for SPA (Single Page Application)
// This is the crucial part for offline functionality. It ensures that any
// navigation request (like opening the app from the home screen or refreshing the page)
// is served the main index.html file from the cache, allowing the React app to take over.
registerRoute(
  // Check if this is a navigation request.
  ({ request }) => request.mode === 'navigate',
  // Serve the precached index.html file.
  createHandlerBoundToURL('index.html')
);


// --- Full Download Logic ---
let isDownloadCancelled = false;

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'START_FULL_DOWNLOAD') {
    isDownloadCancelled = false;
    event.waitUntil(handleFullDownload(data.payload, event.ports?.[0]));
  } else if (data.type === 'CANCEL_DOWNLOAD') {
    console.log('[SW] Download cancellation requested.');
    isDownloadCancelled = true;
  }
});

async function handleFullDownload(payload, port) {
  const { urlsToCache, cacheName } = payload || {};
  const targetCacheName = cacheName || OFFLINE_ASSETS_CACHE_NAME;
  const errors = [];
  let totalSuccessCount = 0;

  if (!Array.isArray(urlsToCache) || urlsToCache.length === 0) {
    port?.postMessage?.({ type: 'DOWNLOAD_COMPLETE', payload: { successCount: 0, errors: [] } });
    return;
  }

  console.log(`[SW] Starting full download for ${urlsToCache.length} files.`);

  // (إضافة طفيفة فقط): استبعاد الصوتيات قبل أي محاولة كاش
  const filteredUrls = urlsToCache.filter((u) => {
    try {
      const url = new URL(u, self.registration.scope);
      return !isAudio(url);
    } catch {
      return false;
    }
  });

  const dataUrls = filteredUrls.filter((u) => u.includes('.json'));
  const hafsImageUrls = filteredUrls.filter((u) => u.includes('hefzmoyaser-hafs'));
  const warshImageUrls = filteredUrls.filter((u) => u.includes('hefzmoyaser-warsh'));
  const otherUrls = filteredUrls.filter((u) => !dataUrls.includes(u) && !hafsImageUrls.includes(u) && !warshImageUrls.includes(u));

  const stages = [
    { name: 'البيانات الأساسية', urls: dataUrls.concat(otherUrls) },
    { name: 'صور مصحف حفص', urls: hafsImageUrls },
    { name: 'صور مصحف ورش', urls: warshImageUrls },
  ];
  
  const et = self.navigator?.connection?.effectiveType || '4g';
  const BATCH_SIZE = et.includes('2g') ? 4 : et.includes('3g') ? 6 : 12;

  for (const stage of stages) {
    if (stage.urls.length === 0 || isDownloadCancelled) continue;

    port?.postMessage?.({ type: 'DOWNLOAD_STAGE_START', payload: { name: stage.name } });

    for (let i = 0; i < stage.urls.length; i += BATCH_SIZE) {
      if (isDownloadCancelled) break;

      const batch = stage.urls.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async (urlStr) => {
          try {
            const cache = await caches.open(targetCacheName);
            const hit = await cache.match(urlStr, { ignoreSearch: false });
            if (hit) return { status: 'fulfilled', skipped: true };

            const request = new Request(urlStr, { mode: 'cors' });
            const response = await fetch(request);

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const contentType = response.headers.get('content-type') || '';
            if (urlStr.includes('.json') && !contentType.includes('application/json')) {
                throw new Error('Bad content-type for JSON');
            }
            if (urlStr.includes('.webp') && !contentType.startsWith('image/')) {
                throw new Error('Bad content-type for image');
            }

            await cache.put(request, response.clone());
            return { status: 'fulfilled' };
          } catch (error) {
            console.error(`[SW] Failed to cache: ${urlStr}`, error);
            return { status: 'rejected', url: urlStr, message: (error && error.message) || String(error) };
          }
        })
      );

      const batchSuccessCount = results.filter((r) => r.status === 'fulfilled').length;
      totalSuccessCount += batchSuccessCount;
      errors.push(...results.filter((r) => r.status === 'rejected'));

      port?.postMessage?.({ type: 'PROGRESS_UPDATE', payload: { successCount: totalSuccessCount } });
    }
  }

  if (isDownloadCancelled) {
    console.log('[SW] Download cancelled by user.');
    port?.postMessage?.({ type: 'DOWNLOAD_CANCELLED' });
    return;
  }

  console.log(`[SW] Download finished. Success: ${totalSuccessCount}, Errors: ${errors.length}`);
  port?.postMessage?.({ type: 'DOWNLOAD_COMPLETE', payload: { successCount: totalSuccessCount, errors } });
}