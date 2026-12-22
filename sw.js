'use strict';
// Verkko ensin, jotta uusi versio näkyy heti. Ilman nettiä peli tulee välimuistista.
const CACHE = 'fjallen-zamboni-v6';
const FILES = ['./', 'style.css?v=6', 'halko.js?v=6', 'game.js?v=6', 'pwa.js?v=6', 'logo.png', 'pond-hockey.png', 'icon.svg', 'icon.png', 'icon-192.png', 'icon-maskable.png', 'manifest.json'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fjallen-zamboni-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), nav = r.mode === 'navigate';
    const saved = () => cache.match(nav ? './' : r, { ignoreSearch: true });
    const net = fetch(r.url, { cache: 'no-cache' }).then(async res => {
      if (res.ok) await cache.put(nav ? './' : r, res.clone());
      return res;
    });
    net.catch(() => {});
    // hidas verkko: kolmen sekunnin jälkeen käytetään tallennettua
    const slow = new Promise(ok => setTimeout(ok, 3000)).then(saved);
    try { return await Promise.race([net, slow]) || await net; }
    catch (err) { return await saved() || Response.error(); }
  })());
});
