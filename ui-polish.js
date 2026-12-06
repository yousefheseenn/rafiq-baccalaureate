/* تحسينات واجهة إضافية: توحيد القوايم + إبراز «تحيا فلسطين» */
(function () {
    function style() {
        if (document.getElementById('rafiq-polish-style')) return;
        var st = document.createElement('style');
        st.id = 'rafiq-polish-style';
        st.textContent = [
            '.palestine{color:#fff !important;opacity:1 !important;font-size:15px !important;font-weight:600 !important;letter-spacing:.01em !important;text-shadow:0 1px 8px rgba(4,12,32,.35)}',
            'a[data-rafiq-hide="1"]{display:none !important}'
        ].join('\n');
        document.head.appendChild(st);
    }

    function unify() {
        var links = document.querySelectorAll('a');
        for (var i = 0; i < links.length; i++) {
            var a = links[i];
            var t = (a.textContent || '').trim();
            if (t === 'نواتج') a.setAttribute('data-rafiq-hide', '1');
        }
    }

    function run() { try { style(); unify(); } catch (e) {} }
    var p = false;
    function schedule() { if (p) return; p = true; setTimeout(function () { p = false; run(); }, 250); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
    window.addEventListener('hashchange', schedule);
    try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    setInterval(run, 3000);
})();
