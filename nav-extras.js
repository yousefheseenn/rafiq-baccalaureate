// بيضيف وصلة «الصدقة الجارية» في قائمة الموقع وصفحة «المزيد»، من غير ما يلمس التطبيق نفسه.
(function () {
    var BASE = location.pathname.replace(/[^/]*$/, '');
    var TARGET = BASE + 'sadaqah/';
    var LABEL = 'الصدقة الجارية';

    function makeLink(like) {
        var a = document.createElement('a');
        a.href = TARGET;
        a.setAttribute('data-rafiq-sadaqah', '1');
        if (like && like.className) a.className = like.className;
        var span = like ? like.querySelector('span') : null;
        if (span) {
            var icon = like.querySelector('svg, i, img');
            if (icon) a.appendChild(icon.cloneNode(true));
            var label = document.createElement('span');
            label.textContent = LABEL;
            a.appendChild(label);
        } else {
            a.textContent = LABEL;
        }
        return a;
    }

    function injectNav() {
        var anchors = document.querySelectorAll('a[href="#/laws"], a[href="#/bank"]');
        for (var i = 0; i < anchors.length; i++) {
            var parent = anchors[i].parentElement;
            if (!parent) continue;
            if (parent.querySelector('[data-rafiq-sadaqah]')) continue;
            try { parent.appendChild(makeLink(anchors[i])); } catch (e) {}
        }
    }

    function injectMore() {
        if (location.hash.indexOf('#/more') !== 0) return;
        var host = document.querySelector('.bac-shell-inner') || document.querySelector('main') || document.body;
        if (!host || host.querySelector('[data-rafiq-sadaqah-card]')) return;
        var box = document.createElement('div');
        box.setAttribute('data-rafiq-sadaqah-card', '1');
        box.style.cssText = 'margin:16px 0;padding:16px;border:1px solid rgba(18,48,94,.16);border-radius:16px;background:#f8f9fc';
        var title = document.createElement('div');
        title.style.cssText = 'font-weight:700;color:#12305e;margin-bottom:6px';
        title.textContent = LABEL;
        var desc = document.createElement('div');
        desc.style.cssText = 'font-size:14px;line-height:1.8;color:#5a6580;margin-bottom:10px';
        desc.textContent = 'صدقة جارية عن روح المرحوم حسن علي عبد الدايم — بأحاديث وآيات بمصادرها، ومن غير أي تبرعات.';
        var link = document.createElement('a');
        link.href = TARGET;
        link.textContent = 'افتح الصفحة';
        link.style.cssText = 'display:inline-block;padding:9px 16px;border-radius:999px;background:#12305e;color:#fff;text-decoration:none;font-size:14px';
        box.appendChild(title);
        box.appendChild(desc);
        box.appendChild(link);
        host.insertBefore(box, host.firstChild ? host.firstChild.nextSibling : null);
    }

    function injectStaticSpots() {
        var footer = document.querySelector('.bac-closing');
        if (footer && !footer.querySelector('[data-rafiq-sadaqah]')) {
            var sep = document.createTextNode(' · ');
            var a = document.createElement('a');
            a.href = TARGET;
            a.setAttribute('data-rafiq-sadaqah', '1');
            a.textContent = LABEL;
            a.style.color = 'inherit';
            footer.appendChild(sep);
            footer.appendChild(a);
        }
        var head = document.querySelector('.bac-header');
        if (head && !head.querySelector('[data-rafiq-sadaqah]')) {
            var line = document.createElement('div');
            line.style.cssText = 'margin-top:8px;font-size:13px';
            var l = document.createElement('a');
            l.href = TARGET;
            l.setAttribute('data-rafiq-sadaqah', '1');
            l.textContent = LABEL;
            l.style.cssText = 'color:#12305e;text-decoration:none;border-bottom:1px dashed rgba(18,48,94,.35);padding-bottom:1px';
            line.appendChild(l);
            head.appendChild(line);
        }
    }


    function injectPillStyle() {
        if (document.getElementById('rafiq-pill-style')) return;
        var st = document.createElement('style');
        st.id = 'rafiq-pill-style';
        st.textContent = '@media (max-width:720px){:root{--rafiq-pill-bottom:calc(84px + env(safe-area-inset-bottom,0px))}}';
        document.head.appendChild(st);
    }

    function pillBottom() {
        return window.innerWidth <= 720 ? 'calc(88px + env(safe-area-inset-bottom,0px))' : 'calc(14px + env(safe-area-inset-bottom,0px))';
    }

    function injectPill() {
        injectPillStyle();
        if (document.querySelector('[data-rafiq-sadaqah-pill]')) return;
        var a = document.createElement('a');
        a.href = TARGET;
        a.setAttribute('data-rafiq-sadaqah-pill', '1');
        a.textContent = LABEL;
        a.style.cssText = 'position:fixed;inset-inline-start:14px;bottom:' + pillBottom() + ';z-index:2147483000;padding:8px 14px;border-radius:999px;background:rgba(18,48,94,.92);color:#fff;font-size:13px;text-decoration:none;box-shadow:0 8px 24px rgba(4,12,32,.28);backdrop-filter:blur(6px)';
        document.body.appendChild(a);
    }

    function run() {
        try { injectNav(); injectMore(); injectStaticSpots(); var _p = document.querySelector('[data-rafiq-sadaqah-pill]'); if (_p) _p.remove(); } catch (e) {}
    }

    var scheduled = false;
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; run(); }, 300);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', schedule);
    } else {
        schedule();
    }
    window.addEventListener('hashchange', schedule);
    try {
        new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    setInterval(run, 4000);
})();
