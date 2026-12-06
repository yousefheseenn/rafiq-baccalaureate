/* هيدر: بدل عدّاد الأيام — تاريخ هجري وميلادي (إضافي) */
(function () {
    var SEL = '.bac-header-fact';
    var done = false;

    function text() {
        var now = new Date();
        var g = '';
        var h = '';
        try { g = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e) { g = ''; }
        try { h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (e) { h = ''; }
        if (!g) return null;
        return h ? (g + ' · ' + h + ' هـ') : g;
    }

    function apply() {
        var el = document.querySelector(SEL);
        if (!el) return false;
        var t = text();
        if (!t) return false;
        if (el.getAttribute('data-rafiq-date') === t) return true;
        el.textContent = t;
        el.setAttribute('data-rafiq-date', t);
        return true;
    }

    function tick() {
        try { if (!apply()) { done = false; } } catch (e) {}
    }

    var pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; tick(); }, 250);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
    window.addEventListener('hashchange', schedule);
    try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    setInterval(tick, 3000);
})();
