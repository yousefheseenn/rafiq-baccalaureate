/* نتايجي: إضافة امتحانات الدروس (exam_attempts) — إضافي */
(function () {
    var S = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
    var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
    var BOX = 'rafiqLessonResults';
    var lastKey = '';

    function session() {
        try { var o = JSON.parse(localStorage.getItem('bac.session') || 'null'); return o && o.access_token ? o : null; } catch (e) { return null; }
    }
    function el(t, cls, text) {
        var e = document.createElement(t);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }
    function fmt(iso) {
        try { return new Date(iso).toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { return '—'; }
    }
    function onResults() {
        var h = (location.hash || '').replace(/^#\/?/, '');
        return h === 'results';
    }
    function build(rows) {
        var wrap = el('section', 'bac-card');
        wrap.id = BOX;
        wrap.setAttribute('style', 'margin:16px 0;padding:16px;border-radius:18px;background:rgba(255,255,255,.72);border:1px solid rgba(18,48,94,.12);backdrop-filter:blur(10px)');
        var h = el('h2', '', 'امتحانات الدروس');
        h.setAttribute('style', 'margin:0 0 6px;font-size:17px;color:#12305e');
        wrap.appendChild(h);
        var sub = el('p', '', 'امتحانات الدرس (اختياري + مقالي). المقالي بيظهر «لسه بيتصحح» لحد ما يتصحح من الإدارة.');
        sub.setAttribute('style', 'margin:0 0 12px;font-size:13px;opacity:.7');
        wrap.appendChild(sub);
        if (!rows.length) {
            var empty = el('p', '', 'لسه معملتش امتحان درس.');
            empty.setAttribute('style', 'margin:0;font-size:14px;opacity:.75');
            wrap.appendChild(empty);
            return wrap;
        }
        rows.forEach(function (a) {
            var row = el('div', '');
            row.setAttribute('style', 'padding:10px 0;border-top:1px solid rgba(18,48,94,.1)');
            var top = el('div', '');
            top.setAttribute('style', 'display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap');
            var name = el('strong', '', a.lesson || '—');
            name.setAttribute('style', 'font-size:14px;color:#1f2a44');
            top.appendChild(name);
            var graded = a.status === 'graded';
            var pct = null;
            if (graded) {
                var mcq = Number(a.mcq_total) ? (Number(a.mcq_score) / Number(a.mcq_total)) * 100 : 0;
                var es = Number(a.essay_total) ? (Number(a.essay_score) / Number(a.essay_total)) * 100 : null;
                pct = es === null ? Math.round(mcq) : Math.round((mcq + es) / 2);
            }
            var badge = el('span', '', graded ? (pct + '%') : 'لسه بيتصحح');
            badge.setAttribute('style', 'font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px;' + (graded ? 'background:#e8f5ec;color:#1b6e3c' : 'background:#fff4e5;color:#8a5a00'));
            top.appendChild(badge);
            row.appendChild(top);
            var meta = el('p', '', fmt(a.created_at) + ' · اختياري ' + (a.mcq_score || 0) + '/' + (a.mcq_total || 0) + (graded && a.essay_total ? ' · مقالي ' + a.essay_score + '/' + a.essay_total : ''));
            meta.setAttribute('style', 'margin:6px 0 0;font-size:12px;opacity:.7');
            row.appendChild(meta);
            wrap.appendChild(row);
        });
        return wrap;
    }

    function load() {
        var s = session();
        if (!s || !(s.user_id || (s.user && s.user.id))) return;
        var main = document.querySelector('main') || document.body;
        var key = s.user_id || (s.user && s.user.id) || '';
        fetch(S + '/rest/v1/exam_attempts?select=id,lesson,subject,mcq_score,mcq_total,essay_score,essay_total,status,created_at&user_id=eq.' + key + '&order=id.desc&limit=30', {
            headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token }
        }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); })
            .then(function (rows) {
                var old = document.getElementById(BOX);
                var box = build(Array.isArray(rows) ? rows : []);
                if (old) old.replaceWith(box); else {
                    var target = document.querySelector('main') || document.body;
                    target.appendChild(box);
                }
            })
            .catch(function () {});
    }

    var busy = false;
    function tick() {
        if (!onResults()) { var o = document.getElementById(BOX); if (o) o.remove(); lastKey = ''; return; }
        if (busy) return;
        var s = session();
        var k = s ? (s.user_id || (s.user && s.user.id) || '') : '';
        if (document.getElementById(BOX) && k === lastKey) return;
        busy = true; lastKey = k;
        load();
        setTimeout(function () { busy = false; }, 1500);
    }
    setInterval(tick, 1500);
    window.addEventListener('hashchange', tick);
    setTimeout(tick, 800);
})();
