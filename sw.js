/* online-only kill switch: removes offline caching for good */
self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        try {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
        } catch (e) {}
        try { await self.registration.unregister(); } catch (e) {}
        try {
            const list = await self.clients.matchAll({ type: 'window' });
            list.forEach((c) => { try { c.navigate(c.url); } catch (e) {} });
        } catch (e) {}
    })());
});
