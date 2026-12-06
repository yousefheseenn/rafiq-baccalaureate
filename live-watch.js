// مراقب نسخة المحتوى: بيسأل الداتابيز كل ٣ ثواني على رقم نسخة صغير،
// ولو اتغير بيعمل تحديث للصفحة. الخطة البديلة المضمونة لو الـWebSocket اتعقّد.
(function () {
    var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
    var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
    var EVERY = 3000;
    var last = null;
    var pending = false;
    var lastTyping = 0;

    try {
        document.addEventListener('input', function () { lastTyping = Date.now(); }, true);
    } catch (e) {}

    function busy() {
        var a = document.activeElement;
        if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
        return Date.now() - lastTyping < 15000;
    }

    function refresh() {
        if (busy()) { pending = true; return; }
        pending = false;
        try { location.reload(); } catch (e) {}
    }

    function tick() {
        fetch(SUPA + '/rest/v1/rpc/content_version', {
            method: 'POST',
            headers: {
                apikey: KEY,
                Authorization: 'Bearer ' + KEY,
                'Content-Type': 'application/json'
            },
            body: '{}',
            cache: 'no-store'
        }).then(function (r) {
            if (!r.ok) return null;
            return r.json();
        }).then(function (value) {
            if (value === null || value === undefined) return;
            var stamp = typeof value === 'string' ? value : JSON.stringify(value);
            if (last === null) {
                last = stamp;
                window.__contentVersion = { version: stamp, at: Date.now() };
                return;
            }
            if (stamp !== last) {
                last = stamp;
                window.__contentVersion = { version: stamp, at: Date.now() };
                window.__contentReloads = (window.__contentReloads || 0) + 1;
                refresh();
            }
        }).catch(function () {});
    }

    setInterval(function () { if (pending) refresh(); }, EVERY);
    setInterval(tick, EVERY);
    tick();
})();
