const CACHE = 'bac-1796514904';
const BASE = ["./", "./index.html", "./app.js", "./app.css", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

async function precache() {
    const cache = await caches.open(CACHE);
    await Promise.all(BASE.map((url) => cache.add(url).catch(() => {})));
    try {
        const html = await fetch("./index.html", { cache: "reload" }).then((response) => response.text());
        const found = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
            .map((match) => match[1])
            .filter((url) => !url.startsWith("http") && !url.startsWith("#") && !url.startsWith("data:"));
        await Promise.all([...new Set(found)].map((url) => cache.add(url).catch(() => {})));
    } catch (error) {
        /* offline install: keep whatever we already have */
    }
}

self.addEventListener('install', (event) => {
    event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const isPage = request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
    if (isPage) {
        // network first so a new deploy shows up immediately; fall back to cache when offline
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy));
                    return response;
                })
                .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
        );
        return;
    }
    const url = new URL(request.url);
    const fresh = url.origin === location.origin && (/\.(js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/'));
    if (fresh) {
        // app.js and app.css always come from the network first, so a new deploy lands on the next open
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy));
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }
    event.respondWith(
        caches.match(request).then((cached) => {
            if (cached) return cached;
            return fetch(request).then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(request, copy));
                return response;
            });
        })
    );
});
