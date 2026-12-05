const CACHE = 'bac-1796504511';
const ASSETS = ["./", "./index.html", "./app.js", "./app.css", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    event.respondWith(
        caches.match(request).then((cached) => {
            if (cached) {
                fetch(request)
                    .then((response) => {
                        if (response && response.ok) caches.open(CACHE).then((cache) => cache.put(request, response));
                    })
                    .catch(() => {});
                return cached;
            }
            return fetch(request)
                .then((response) => {
                    if (response && response.ok && new URL(request.url).origin === self.location.origin) {
                        const copy = response.clone();
                        caches.open(CACHE).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => caches.match('./index.html'));
        })
    );
});
