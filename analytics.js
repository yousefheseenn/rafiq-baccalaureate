// إحصائيات الزوار: بيسجّل زيارة لكل صفحة، ومعرّف جلسة في المتصفح. من غير أي بيانات شخصية.
(function () {
    var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
    var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
    var SESSION_KEY = 'rafiq.visit';

    function sessionId() {
        try {
            var v = localStorage.getItem(SESSION_KEY);
            if (v) return v;
            var s = 's_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
            localStorage.setItem(SESSION_KEY, s);
            return s;
        } catch (e) {
            return 's_anon';
        }
    }

    function currentUser() {
        try {
            var raw = localStorage.getItem('bac.session');
            if (!raw) return null;
            var s = JSON.parse(raw);
            return s && s.user_id ? String(s.user_id) : null;
        } catch (e) { return null; }
    }

    function tz() {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
    }

    function send() {
        var body = {
            session_id: sessionId(),
            page: (location.hash || '#/').replace(/^#\/?/, '').split('?')[0] || 'home',
            path: location.pathname,
            user_id: currentUser(),
            referrer: document.referrer ? document.referrer.slice(0, 180) : null,
            lang: navigator.language || null,
            tz: tz(),
            screen: (screen.width || 0) + 'x' + (screen.height || 0)
        };
        try {
            fetch(SUPA + '/rest/v1/site_visits', {
                method: 'POST',
                headers: {
                    apikey: KEY,
                    Authorization: 'Bearer ' + KEY,
                    'Content-Type': 'application/json',
                    Prefer: 'return=minimal'
                },
                body: JSON.stringify(body),
                keepalive: true
            }).catch(function () {});
        } catch (e) {}
    }

    var last = '';
    function maybeSend() {
        var key = location.hash + '|' + location.pathname;
        if (key === last) return;
        last = key;
        send();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', maybeSend);
    } else {
        maybeSend();
    }
    window.addEventListener('hashchange', maybeSend);
})();
