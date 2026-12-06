const CACHE = 'bac-1796574000';
const BASE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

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
    // cross-origin (Supabase API, fonts...) never goes through our cache:
    // a cached API reply is exactly what kept the maintenance screen alive.
    if (url.origin !== location.origin) return;
    const hashed = url.origin === location.origin && (/\/app\.[0-9a-f]{8}\.(js|css)$/.test(url.pathname) || url.pathname.includes('/chunks/') || url.pathname.includes('/assets/'));
    if (hashed) {
        // الملفات اللي اسمها فيه hash مبيتغيرش — كاش أولًا، فالزيارة التانية مش بتحمّل حاجة
        event.respondWith(
            caches.match(request).then((cached) => cached || fetch(request).then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(request, copy));
                return response;
            }))
        );
        return;
    }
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
        fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return response;
        }).catch(() => caches.match(request)).then((cached) => {
            if (cached) return cached;
            return fetch(request).then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(request, copy));
                return response;
            });
        })
    );
});

self.addEventListener('push', (event) => {
    let data = { title: 'رفيق البكالوريا', body: 'عندك إشعار جديد.' };
    try {
        if (event.data) data = Object.assign(data, event.data.json());
    } catch (error) {
        if (event.data) data.body = event.data.text();
    }
    event.waitUntil(
        self.registration.showNotification(data.title || 'رفيق البكالوريا', {
            body: data.body || '',
            icon: './icon-192.png',
            badge: './icon-192.png',
            dir: 'rtl',
            lang: 'ar',
            tag: 'rafiq-notification',
            data: { url: './' },
        })
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
            for (const client of list) {
                if ('focus' in client) return client.focus();
            }
            return self.clients.openWindow('./');
        })
    );
});
