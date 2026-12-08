/* 概论刷题 · Service Worker
 * 版本号由部署工作流自动注入（__BUILD__ → commit 短 SHA），
 * 每次发版都会换一个新缓存，老缓存自动清理。 */
var VERSION = '__BUILD__';
var CACHE = 'gailun-' + VERSION;
var ASSETS = [
  './',
  './index.html',
  './bank.json',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon-180.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(ASSETS.map(function (url) {
        return fetch(url, { cache: 'reload' }).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
          return null;
        }).catch(function () { return null; });
      }));
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf('gailun-') === 0 && k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

/* 页面导航与题库：先网络（4 秒超时），失败才回落缓存 */
function networkFirst(req) {
  return caches.open(CACHE).then(function (cache) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 4000) : null;
    return fetch(req, ctrl ? { cache: 'no-store', signal: ctrl.signal } : { cache: 'no-store' })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        return cache.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          if (req.mode === 'navigate') {
            return cache.match('./index.html').then(function (page) {
              if (page) return page;
              throw err;
            });
          }
          throw err;
        });
      });
  });
}

/* 图标等静态资源：缓存优先 */
function cacheFirst(req) {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      });
    });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') { event.respondWith(networkFirst(req)); return; }
  if (/\/sw\.js$/.test(url.pathname)) { event.respondWith(networkFirst(req)); return; }
  if (/\/bank\.json$/.test(url.pathname)) { event.respondWith(networkFirst(req)); return; }
  if (/\.(?:html|webmanifest)$/.test(url.pathname)) { event.respondWith(networkFirst(req)); return; }

  event.respondWith(cacheFirst(req));
});
