/* Nour — service worker : application installable et utilisable hors ligne */
const VERSION = 'nour-a128cbd7';
const DATA = 'nour-data-v1';
const SHELL = ['./', 'index.html', 'Nour.html', 'styles.css', 'data.js', 'core.js', 'engine.js', 'practice.js', 'tajweed-ai.js', 'views.js', 'mushaf.js', 'hifz-plus.js', 'libre.js', 'ijaz.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const DATA_HOSTS = ['api.alquran.cloud', 'api.quran.com', 'cdn.jsdelivr.net', 'raw.githubusercontent.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'mp3quran.net'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== DATA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* « stale-while-revalidate » : réponse immédiate depuis le cache, mise à jour en arrière-plan */
function swr(req, cacheName) {
  return caches.open(cacheName).then(cache => cache.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
}
function networkFirst(req) {
  return fetch(req, { cache: 'no-cache' }).then(res => { if (res && res.ok) caches.open(VERSION).then(c => c.put(req, res.clone())); return res; })
    .catch(() => caches.match(req).then(hit => hit || caches.match('index.html')));
}
self.addEventListener('message', e => { if (e.data === 'clear') e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k))))); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/\.(mp3|ogg|m4a|webm)$/i.test(url.pathname) || req.headers.has('range')) return; // l'audio passe directement par le réseau
  /* fichiers de l'application : réseau d'abord (mise à jour immédiate), cache si hors ligne */
  if (url.origin === self.location.origin) { e.respondWith(networkFirst(req)); return; }
  if (DATA_HOSTS.some(h => url.hostname === h || url.hostname.endsWith('.' + h))) e.respondWith(swr(req, DATA));
});
