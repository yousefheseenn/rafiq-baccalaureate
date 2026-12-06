/* laws-all.js — additive: adds an "الكل" chip to the laws page (all subjects combined).
   Does not touch the built bundle; works by driving the existing subject chips. */
(function () {
  if (window.__lawsAllLoaded) return;
  window.__lawsAllLoaded = true;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var building = false, wrap = null;

  function clearAll() {
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    wrap = null;
    document.documentElement.removeAttribute('data-laws-all');
    var a = document.querySelector('.bac-chips .bac-chip[data-all="1"]');
    if (a) a.classList.remove('is-active');
  }

  function subjects() {
    return [].slice.call(document.querySelectorAll('.bac-chips .bac-chip')).filter(function (b) {
      return b.getAttribute('data-all') !== '1';
    });
  }

  function filterAll(q) {
    if (!wrap) return;
    var s = (q || '').trim();
    [].slice.call(wrap.querySelectorAll('.bac-card')).forEach(function (c) {
      var hit = !s || (c.textContent || '').indexOf(s) !== -1;
      c.style.display = hit ? '' : 'none';
    });
  }

  async function build(btn) {
    if (building) return;
    building = true;
    var chips = subjects();
    if (!chips.length) { building = false; return; }
    clearAll();
    wrap = document.createElement('div');
    wrap.id = 'laws-all-view';
    var note = document.createElement('p');
    note.className = 'bac-meta';
    note.style.margin = '10px 0 6px';
    note.textContent = 'بيتجمّع…';
    wrap.appendChild(note);
    var input = document.querySelector('.bac-input');
    (input ? input.parentNode : document.querySelector('.bac-app')).insertBefore(wrap, input ? input.nextSibling : null);
    document.documentElement.setAttribute('data-laws-all', '1');
    await sleep(60);
    var total = 0;
    for (var i = 0; i < chips.length; i++) {
      var label = (chips[i].textContent || '').replace(/\s*[\(（].*$/, '').trim();
      chips[i].click();
      await sleep(430);
      var cards = [].slice.call(document.querySelectorAll('.bac-app > .bac-card'));
      cards.forEach(function (c) {
        var clone = c.cloneNode(true);
        var t = clone.querySelector('.bac-card-title');
        if (t) t.textContent = label + ' — ' + t.textContent;
        total += clone.querySelectorAll('.law-item').length;
        wrap.appendChild(clone);
      });
    }
    note.textContent = 'كل القوانين (' + total + ' قانون في ' + chips.length + ' مواد)';
    chips.forEach(function (c) { c.classList.remove('is-active'); });
    if (btn) btn.classList.add('is-active');
    var q = document.querySelector('.bac-input');
    if (q) filterAll(q.value);
    building = false;
  }

  function mount() {
    var box = document.querySelector('.bac-chips');
    if (!box) { if (wrap) clearAll(); return; }
    if (box.querySelector('.bac-chip[data-all="1"]')) return;
    var subj = subjects();
    if (!subj.length) return;
    var total = 0;
    subj.forEach(function (b) {
      var m = (b.textContent || '').match(/[\(（]\s*([\u0660-\u0669\d]+)\s*[\)）]/);
      if (m) total += parseInt(m[1].replace(/[\u0660-\u0669]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10) || 0;
    });
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bac-chip';
    btn.setAttribute('data-all', '1');
    btn.textContent = total ? 'الكل (' + total + ')' : 'الكل';
    btn.addEventListener('click', function () { build(btn); });
    box.appendChild(btn);
    box.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('.bac-chip') : null;
      if (t && t.getAttribute('data-all') !== '1' && wrap) clearAll();
    }, true);
    var inp = document.querySelector('.bac-input');
    if (inp && !inp.__lawsAllHooked) {
      inp.__lawsAllHooked = true;
      inp.addEventListener('input', function () { filterAll(inp.value); });
    }
  }

  var style = document.createElement('style');
  style.textContent = 'html[data-laws-all="1"] .bac-app > .bac-card{display:none!important}';
  document.head.appendChild(style);

  mount();
  setInterval(mount, 800);
  window.addEventListener('hashchange', function () { setTimeout(mount, 300); });
})();
