/* تحسينات واجهة إضافية: توحيد القوايم + إبراز «تحيا فلسطين» */
(function () {
    function style() {
        if (document.getElementById('rafiq-polish-style')) return;
        var st = document.createElement('style');
        st.id = 'rafiq-polish-style';
        st.textContent = [
            '.palestine, .palestine span, p.palestine{color:#fff !important;opacity:1 !important;font-size:16px !important;font-weight:700 !important;letter-spacing:.01em !important;text-shadow:0 1px 10px rgba(4,12,32,.45)}',
            'a[data-rafiq-hide="1"]{display:none !important}'
        ].join('\n');
        document.head.appendChild(st);
    }

    function dateText() {
        var now = new Date(), g = '', h = '';
        try { g = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e) {}
        try { h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e) {}
        return g ? (h ? g + ' · ' + h : g) : '';
    }

    function killCounter() {
        var t = dateText();
        if (!t) return;
        var all = document.querySelectorAll('p,span,div,b,strong');
        for (var i = 0; i < all.length; i++) {
            var e = all[i];
            var tx = (e.textContent || '').trim();
            if (/^فاضل\s*[\u0660-\u0669\d]+\s*يوم(\s*على\s*الامتحان)?$/.test(tx)) {
                e.textContent = '';
                e.style.setProperty('display', 'none', 'important');
            }
            if (/^(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)،?\s*[\u0660-\u0669\d]+\s*ديسمبر\s*[\u0660-\u0669\d]+$/.test(tx)) {
                e.style.setProperty('display', 'none', 'important');
            }
        }
    }

    function killHero() {
        var t = dateText();
        if (!t) return;
        var hs = document.querySelectorAll('.bac-hero-count');
        for (var i = 0; i < hs.length; i++) {
            hs[i].textContent = t;
            hs[i].setAttribute('data-rafiq-date', '1');
        }
    }

    function highlight() {
        var p = document.querySelector('.palestine');
        if (!p) return;
        p.style.setProperty('color', '#ffffff', 'important');
        p.style.setProperty('opacity', '1', 'important');
        p.style.setProperty('font-size', '16px', 'important');
        p.style.setProperty('font-weight', '700', 'important');
        p.style.setProperty('text-shadow', '0 1px 10px rgba(4,12,32,.45)', 'important');
    }

    function unify() {
        var links = document.querySelectorAll('a');
        for (var i = 0; i < links.length; i++) {
            var a = links[i];
            var t = (a.textContent || '').trim();
            if (t === 'نواتج') a.setAttribute('data-rafiq-hide', '1');
        }
    }

    function run() { try { style(); unify(); killCounter(); killHero(); highlight(); } catch (e) {} }
    var p = false;
    function schedule() { if (p) return; p = true; setTimeout(function () { p = false; run(); }, 250); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
    window.addEventListener('hashchange', schedule);
    try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    setInterval(run, 3000);
})();
