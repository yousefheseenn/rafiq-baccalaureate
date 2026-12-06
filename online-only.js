/* online-only: يلغي أي service worker قديم ويمسح الكاش — الموقع أونلاين بس */
(function () {
    try {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(function (regs) {
                regs.forEach(function (r) { r.unregister().catch(function () {}); });
            }).catch(function () {});
        }
        if (window.caches && caches.keys) {
            caches.keys().then(function (keys) {
                keys.forEach(function (k) { caches.delete(k).catch(function () {}); });
            }).catch(function () {});
        }
    } catch (e) {}
})();
