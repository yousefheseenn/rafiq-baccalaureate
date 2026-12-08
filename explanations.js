/* explanations.js — الشرح المكتوب لكل درس، منقول من كتاب الوزارة.
   بيضيف الشرح جوه نفس لوحة «الشرح والنواتج» اللي في المنهج، وبيشيل رسالة «لسه مش متاح» لو الشرح موجود.
   الملف ده إضافي، مش بيلمس الـbundle. */
(function () {
  'use strict';
  var DATA = null, busy = null;

  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (busy) return busy;
    busy = fetch('explanations.json?d=' + new Date().toISOString().slice(0,10))
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = (d && typeof d === 'object') ? d : {}; return DATA; })
      .catch(function () { DATA = {}; return DATA; });
    return busy;
  }

  function para(text, style) {
    var p = document.createElement('p');
    p.style.cssText = style || 'margin:0 0 8px;font-size:14px;line-height:1.95';
    p.textContent = text;
    return p;
  }

  function render(ex) {
    var box = document.createElement('div');
    box.className = 'exq-body';
    box.style.cssText = 'margin:0 0 6px';
    if (ex.intro) box.appendChild(para(ex.intro));
    (ex.sections || []).forEach(function (s) {
      box.appendChild(para(s.h || '', 'margin:12px 0 4px;font-size:14px;font-weight:700'));
      (s.p || []).forEach(function (t) { box.appendChild(para(t)); });
    });
    if (ex.takeaway) {
      box.appendChild(para('خلاصة: ' + ex.takeaway,
        'margin:10px 0;padding:10px 12px;border-radius:10px;background:#eef7f1;color:#14532d;font-size:14px;line-height:1.9'));
    }
    if (ex.terms && ex.terms.length) {
      box.appendChild(para('مصطلحات الدرس', 'margin:12px 0 4px;font-size:14px;font-weight:700'));
      var ul = document.createElement('ul');
      ul.style.cssText = 'margin:0 0 8px;padding-inline-start:18px;font-size:14px;line-height:1.9';
      ex.terms.forEach(function (pair) {
        var li = document.createElement('li');
        li.textContent = pair[0] + ': ' + pair[1];
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    if (ex.src) {
      var s = document.createElement('p');
      s.className = 'bac-meta';
      s.style.margin = '0';
      s.textContent = 'المصدر: ' + ex.src;
      box.appendChild(s);
    }
    return box;
  }

  function attach() {
    var rows = document.querySelectorAll('.bac-lesson');
    if (!rows.length) return;
    load().then(function (data) {
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        var panel = row.querySelector('.exl-panel');
        var titleEl = row.querySelector('.bac-lesson-title');
        if (!panel || !titleEl) continue;
        if (panel.style.display === 'none') continue;
        if (panel.dataset.exq === '1') continue;
        var ex = data[(titleEl.textContent || '').trim()];
        if (!ex) continue;
        panel.dataset.exq = '1';
        var metas = panel.querySelectorAll('.bac-meta');
        for (var m = 0; m < metas.length; m++) {
          var el = metas[m];
          if (el.closest && el.closest('.exq-body')) continue;
          var tx = el.textContent || '';
          if (tx.indexOf('لسه مش متاح') !== -1 || tx.indexOf('المصدر:') === 0) el.style.display = 'none';
        }
        var old = panel.querySelector('.exq-body');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        panel.insertBefore(render(ex), panel.firstChild);
      }
    });
  }

  function boot() {
    new MutationObserver(attach).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    document.addEventListener('click', function () { setTimeout(attach, 60); }, true);
    setInterval(attach, 2000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
