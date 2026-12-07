/* curriculum-extras.js — إضافي: مواد الاختبارات من الداتابيز + حقيقة حالة التوثيق في بنك الأسئلة + زرار الشرح/النواتج في المنهج.
   ملف واحد فيه تلات أجزاء مستقلة، كل جزء بيشتغل في صفحته بس. مش بيلمس الـbundle المبني. */
/* exam-subjects.js — قايمة مواد الاختبارات بتتولد من بنك الأسئلة نفسه، وأي مادة فيها أسئلة بتظهر لوحدها.
   المواد اللي في التطبيق بس ومفيش فيها أسئلة بتتشال من القايمة.
   المواد اللي فيها أسئلة ومش في التطبيق (فيزياء/كيمياء/برمجة) بتاخد زرار تدريب خاص بيها.
   إضافي: مش بيلمس الـbundle المبني. */
(function () {
  'use strict';
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
  var LABELS = {
    arabic: 'عربي', english: 'إنجليزي', history: 'تاريخ', psychology: 'علم نفس',
    philosophy: 'فلسفة', math: 'رياضيات', statistics: 'إحصاء', physics: 'فيزياء',
    chemistry: 'كيمياء', programming: 'برمجة', biology: 'أحياء', chemistryAdv: 'كيمياء متقدم',
    mathAdv: 'رياضيات متقدم', physicsAdv: 'فيزياء متقدم', accounting: 'محاسبة',
    business: 'إدارة أعمال', economics: 'اقتصاد', geography: 'جغرافيا',
    secondLang: 'لغة ثانية', science: 'علوم متكاملة', religion: 'ديني', finance: 'ثقافة مالية'
  };
  var LABEL2ID = {};
  Object.keys(LABELS).forEach(function (k) { LABEL2ID[LABELS[k]] = k; });
  var counts = null, busy = false;

  function api(path, opts) {
    var h = { apikey: KEY };
    var o = opts || {};
    o.headers = Object.assign(h, o.headers || {});
    return fetch(SUPA + '/rest/v1' + path, o);
  }

  function fetchAll(path) {
    var out = [], off = 0;
    function step() {
      return api(path + '&limit=1000&offset=' + off)
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (!Array.isArray(rows) || !rows.length) return out;
          out = out.concat(rows);
          off += rows.length;
          if (rows.length < 1000) return out;
          return step();
        });
    }
    return step();
  }

  function loadCounts() {
    if (counts) return Promise.resolve(counts);
    return fetchAll('/content_questions?select=subject&active=eq.true')
      .then(function (rows) {
        var c = {};
        (rows || []).forEach(function (q) { c[q.subject] = (c[q.subject] || 0) + 1; });
        counts = c;
        return c;
      })
      .catch(function () { return null; });
  }

  function examCard() {
    var cards = document.querySelectorAll('.bac-card');
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].innerText || '';
      if (t.indexOf('المادة') !== -1 && cards[i].querySelector('.bac-chips')) return cards[i];
    }
    return null;
  }

  function onExamPage() {
    var t = document.body.innerText || '';
    return t.indexOf('اختبارات قبل الامتحان') !== -1;
  }

  function apply() {
    if (!onExamPage() || busy) return;
    busy = true;
    loadCounts().then(function (c) {
      busy = false;
      if (!c) return;
      var card = examCard();
      if (!card) return;
      var row = card.querySelector('.bac-chips');
      if (!row) return;
      var present = {};
      Array.prototype.forEach.call(row.querySelectorAll('.bac-chip'), function (chip) {
        var label = (chip.textContent || '').trim();
        present[label] = true;
        var id = LABEL2ID[label];
        if (id && !c[id]) { chip.style.display = 'none'; }
      });
      Object.keys(c).forEach(function (id) {
        if (!c[id] || c[id] <= 0) return;
        var label = LABELS[id] || id;
        if (present[label]) return;
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'bac-chip exq-chip';
        chip.setAttribute('data-exq', id);
        chip.textContent = label;
        chip.addEventListener('click', function () { openPractice(id, label); });
        row.appendChild(chip);
      });
    });
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function openPractice(subject, label) {
    var ov = el('div', 'exq-ov');
    var box = el('div', 'exq-box bac-card');
    ov.appendChild(box);
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });

    box.appendChild(el('h3', 'bac-card-title', 'تدريب ' + label));
    var meta = el('p', 'bac-meta', 'بنجهّز الأسئلة…');
    box.appendChild(meta);

    api('/content_questions?select=id,lesson,kind,prompt,choices,answer,model_answer,source&subject=eq.' + encodeURIComponent(subject) + '&active=eq.true&limit=1200')
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        var mcq = [], essay = [];
        (rows || []).forEach(function (q) {
          if (q.kind === 'mcq' && q.choices && q.choices.length) mcq.push(q);
          else if (q.kind === 'essay') essay.push(q);
        });
        mcq = shuffle(mcq).slice(0, 10);
        essay = shuffle(essay).slice(0, 10);
        if (!mcq.length && !essay.length) {
          meta.textContent = 'مفيش أسئلة في المادة دي لسه.';
          return;
        }
        box.removeChild(meta);
        runSession(box, mcq, essay);
      })
      .catch(function () { meta.textContent = 'مش قادر أجيب الأسئلة دلوقتي. جرّب تاني.'; });
  }

  function runSession(box, mcq, essay) {
    var qs = [];
    mcq.forEach(function (q) { qs.push({ q: q, kind: 'mcq' }); });
    essay.forEach(function (q) { qs.push({ q: q, kind: 'essay' }); });
    var idx = 0, right = 0, answered = 0;
    var body = el('div', 'exq-body');
    var bar = el('div', 'exq-bar');
    var close = el('button', 'bac-btn is-ghost is-compact', 'قفل');
    close.addEventListener('click', function () { var ov = box.parentNode; if (ov) ov.remove(); });
    box.appendChild(bar);
    box.appendChild(body);
    box.appendChild(close);

    function step() {
      body.innerHTML = '';
      if (idx >= qs.length) {
        bar.textContent = 'خلص التدريب';
        var done = el('p', 'bac-note', 'الاختياري: ' + right + ' صح من ' + answered + '. المقالي: راجع الإجابات النموذجية اللي شوفتها.');
        body.appendChild(done);
        var again = el('button', 'bac-btn is-primary', 'من الأول');
        again.addEventListener('click', function () { idx = 0; right = 0; answered = 0; step(); });
        body.appendChild(again);
        return;
      }
      var item = qs[idx];
      bar.textContent = 'سؤال ' + (idx + 1) + ' من ' + qs.length;
      body.appendChild(el('p', 'bac-meta', (item.q.lesson || '') + (item.q.source ? ' · موثق' : ' · تدريب')));
      body.appendChild(el('p', 'exq-q', item.q.prompt));
      if (item.kind === 'mcq') {
        var opts = el('div', 'bac-chips');
        var choices = item.q.choices || [];
        var done = false;
        choices.forEach(function (choice, ci) {
          var b = el('button', 'bac-chip', choice);
          b.addEventListener('click', function () {
            if (done) return;
            done = true;
            answered++;
            if (ci === item.q.answer) { right++; b.classList.add('is-active'); b.style.background = '#e6f6ec'; }
            else {
              b.style.background = '#fdeaea';
              Array.prototype.forEach.call(opts.children, function (c2, i2) {
                if (i2 === item.q.answer) { c2.style.background = '#e6f6ec'; }
              });
            }
            var next = el('button', 'bac-btn is-primary', idx + 1 >= qs.length ? 'خلص' : 'التالي');
            next.addEventListener('click', function () { idx++; step(); });
            body.appendChild(next);
          });
          opts.appendChild(b);
        });
        body.appendChild(opts);
      } else {
        var model = item.q.model_answer;
        var show = el('button', 'bac-btn', 'شوف الإجابة النموذجية');
        show.addEventListener('click', function () {
          show.style.display = 'none';
          body.appendChild(el('p', 'bac-note', model || 'مفيش إجابة نموذجية مكتوبة للسؤال ده لسه.'));
        });
        body.appendChild(show);
        var next2 = el('button', 'bac-btn is-primary', idx + 1 >= qs.length ? 'خلص' : 'التالي');
        next2.addEventListener('click', function () { idx++; step(); });
        body.appendChild(next2);
      }
    }
    step();
  }

  function injectCss() {
    if (document.getElementById('exq-css')) return;
    var s = document.createElement('style');
    s.id = 'exq-css';
    s.textContent = '.exq-ov{position:fixed;inset:0;background:rgba(10,18,40,.45);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl}'
      + '.exq-box{max-width:640px;width:100%;max-height:88vh;overflow:auto;background:#fff!important;gap:12px}'+'.exq-box>.bac-btn.is-ghost{width:auto;align-self:flex-start}'
      + '.exq-bar{font-size:13px;color:var(--ds-ink-2,#556)}'
      + '.exq-q{margin:0;font-size:16px;line-height:1.8;font-weight:600}'
      + '.exq-body{display:flex;flex-direction:column;gap:10px}';
    document.head.appendChild(s);
  }

  function boot() {
    injectCss();
    var obs = new MutationObserver(function () { apply(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(apply, 800);
    setInterval(apply, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* bank-truth.js — صفحة بنك الأسئلة تقول الحقيقة: السؤال يتحسب «موثق» بس لما يكون له مصدر مكتوب،
   وغير كده «تدريب». إضافي: مش بيلمس الـbundle. */
(function () {
  'use strict';
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
  var data = null, busy = false;

  function api(path, opts) {
    var o = opts || {};
    o.headers = Object.assign({ apikey: KEY }, o.headers || {});
    return fetch(SUPA + '/rest/v1' + path, o);
  }

  function fetchAll(path) {
    var out = [], off = 0;
    function step() {
      return api(path + '&limit=1000&offset=' + off)
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (!Array.isArray(rows) || !rows.length) return out;
          out = out.concat(rows);
          off += rows.length;
          if (rows.length < 1000) return out;
          return step();
        });
    }
    return step();
  }

  function load() {
    if (data) return Promise.resolve(data);
    var head = api('/content_questions?select=id&active=eq.true', { method: 'HEAD', headers: { Prefer: 'count=exact', Range: '0-0' } })
      .then(function (r) { return Number(((r.headers.get('content-range') || '0/0').split('/')[1]) || 0); })
      .catch(function () { return 0; });
    var ver = fetchAll('/content_questions?select=id,prompt,source&active=eq.true&source=not.is.null')
      .catch(function () { return []; });
    return Promise.all([head, ver]).then(function (res) {
      var rows = (res[1] || []).filter(function (q) { return q.source == null ? false : String(q.source).trim() !== ''; });
      data = { total: res[0], verifiedPrompts: rows.map(function (q) { return (q.prompt || '').trim(); }), verified: rows.length };
      data.verifiedSet = {};
      data.verifiedPrompts.forEach(function (p) { data.verifiedSet[p] = true; });
      return data;
    });
  }

  function onBankPage() {
    var t = document.body.innerText || '';
    return t.indexOf('راجع ووثّق الأسئلة') !== -1;
  }

  function patchLead(d) {
    var nodes = document.querySelectorAll('.bac-lead');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.dataset.exb === '1') continue;
      if ((n.textContent || '').indexOf('مسودة') === -1) continue;
      var draft = Math.max(0, d.total - d.verified);
      n.dataset.exb = '1';
      n.textContent = d.total + ' سؤال: ' + d.verified + ' موثق، ' + draft + ' لسه محتاج توثيق. '
        + 'السؤال يتحسب موثق لما الإدارة تكتب مصدره (الكتاب/الوزارة/الصفحة). '
        + 'اللي مش موثق بيظهر للطالب على إنه «تدريب»، مش امتحان رسمي.';
    }
  }

  function hideStatusChips() {
    var rows = document.querySelectorAll('.bac-chips');
    for (var i = 0; i < rows.length; i++) {
      var t = rows[i].textContent || '';
      if (t.indexOf('مسودة') !== -1 && t.indexOf('الكل (') !== -1 && rows[i].dataset.exbHidden !== '1') {
        rows[i].dataset.exbHidden = '1';
        rows[i].style.display = 'none';
      }
    }
  }

  function badgeRows(d) {
    var rows = document.querySelectorAll('.bank-row');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.dataset.exb === '1') continue;
      var strong = row.querySelector('.bank-text strong');
      if (!strong) continue;
      var prompt = (strong.textContent || '').trim();
      var ok = !!d.verifiedSet[prompt];
      row.dataset.exb = '1';
      var badge = document.createElement('span');
      badge.className = 'bac-meta exb-badge';
      badge.textContent = ok ? 'موثق' : 'تدريب (مش موثق)';
      badge.style.cssText = 'display:inline-block;margin-top:6px;padding:2px 10px;border-radius:999px;font-size:12px;'
        + (ok ? 'background:#e6f6ec;color:#1c6b3a' : 'background:#fdf0e3;color:#8a4b12');
      var textBox = row.querySelector('.bank-text');
      if (textBox) textBox.appendChild(badge);
    }
  }

  function apply() {
    if (!onBankPage() || busy) return;
    busy = true;
    load().then(function (d) {
      busy = false;
      patchLead(d);
      hideStatusChips();
      badgeRows(d);
    }).catch(function () { busy = false; });
  }

  function boot() {
    new MutationObserver(function () { apply(); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(apply, 900);
    setInterval(apply, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* lesson-panel.js — كل درس في المنهج يبقى له زرار «الشرح والنواتج»:
   لو عندنا نواتج تعلم ومصدر من كتاب الوزارة بيظهرهم، ولو مفيش بيقول للطالب بصراحة إن الشرح لسه مش متاح.
   وكمان بيكمّل أسماء الدروس لو التطبيق طلعها فاضية (بيكتبها من قايمة المنهج نفسه).
   إضافي: مش بيلمس الـbundle. */
(function () {
  'use strict';
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
  var LABELS = { arabic: 'عربي', english: 'إنجليزي', history: 'تاريخ', psychology: 'علم نفس', math: 'رياضيات', physics: 'فيزياء', chemistry: 'كيمياء', programming: 'برمجة', philosophy: 'فلسفة', statistics: 'إحصاء', accounting: 'محاسبة', business: 'إدارة أعمال' };
  var byLesson = null, curriculum = null, busy = false;

  function fetchAll(path) {
    var out = [], off = 0;
    function step() {
      return fetch(SUPA + '/rest/v1' + path + '&limit=1000&offset=' + off, { headers: { apikey: KEY } })
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (!Array.isArray(rows) || !rows.length) return out;
          out = out.concat(rows);
          off += rows.length;
          if (rows.length < 1000) return out;
          return step();
        });
    }
    return step();
  }

  function loadOutcomes() {
    if (byLesson) return Promise.resolve(byLesson);
    return fetchAll('/content_outcomes?select=subject,lesson,src,items&active=eq.true')
      .then(function (rows) {
        var map = {};
        (rows || []).forEach(function (o) {
          var key = (o.lesson || '').trim();
          if (!key) return;
          if (!map[key]) map[key] = o;
        });
        byLesson = map;
        return byLesson;
      })
      .catch(function () { return {}; });
  }

  function loadCurriculum() {
    if (curriculum) return Promise.resolve(curriculum);
    return fetch('app.c72ab08e.js').then(function (r) { return r.text(); }).then(function (src) {
      var start = src.indexOf('var tt={arabic:[');
      if (start < 0) return null;
      var i = src.indexOf('{', start), depth = 0, end = -1, inStr = null, esc = false;
      for (var j = i; j < src.length; j++) {
        var c = src[j];
        if (inStr) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === inStr) inStr = null; continue; }
        if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
        if (c === '{') depth++;
        else if (c === '}') { depth--; if (depth === 0) { end = j; break; } }
      }
      var obj = new Function('return ' + src.slice(i, end + 1))();
      var out = {};
      Object.keys(obj).forEach(function (sub) {
        var list = [];
        (obj[sub] || []).forEach(function (unit) {
          (unit.lessons || []).forEach(function (name) { list.push(String(name)); });
        });
        out[sub] = list;
      });
      curriculum = out;
      return curriculum;
    }).catch(function () { return null; });
  }

  function onCurriculum() {
    return (document.body.innerText || '').indexOf('كل درس في المنهج') !== -1;
  }

  function currentSubject() {
    var chips = document.querySelectorAll('.bac-chip.is-active');
    var ids = Object.keys(LABELS);
    for (var c = 0; c < chips.length; c++) {
      var label = (chips[c].textContent || '').trim();
      for (var k = 0; k < ids.length; k++) if (LABELS[ids[k]] === label) return ids[k];
    }
    return null;
  }

  function fill(wrap, title) {
    if (wrap.dataset.filled === '1') return;
    wrap.dataset.filled = '1';
    wrap.innerHTML = '';
    var o = byLesson ? byLesson[(title || '').trim()] : null;
    if (o) {
      var items = o.items;
      if (typeof items === 'string') { try { items = JSON.parse(items); } catch (e) { items = [items]; } }
      if (Array.isArray(items) && items.length) {
        var ul = document.createElement('ul');
        ul.style.cssText = 'margin:0 0 10px;padding-inline-start:18px;font-size:14px;line-height:1.9';
        items.forEach(function (it) { var li = document.createElement('li'); li.textContent = String(it); ul.appendChild(li); });
        wrap.appendChild(ul);
      }
      if (o.src) {
        var src = document.createElement('p');
        src.className = 'bac-meta';
        src.style.margin = '0 0 8px';
        src.textContent = 'المصدر: ' + o.src;
        wrap.appendChild(src);
      }
      var note = document.createElement('p');
      note.className = 'bac-meta';
      note.style.margin = '0';
      note.textContent = 'الشرح المكتوب للدرس لسه مش متاح. اللي فوق ده نواتج التعلم المنقولة من كتاب الوزارة، وهي اللي بيتبني عليها الامتحان.';
      wrap.appendChild(note);
    } else {
      var empty = document.createElement('p');
      empty.className = 'bac-meta';
      empty.style.margin = '0';
      empty.textContent = 'الشرح لسه مش متاح للدرس ده. لسه بننقل شرح كتاب الوزارة صفحة بصفحة — لحد ساعتها تقدر تحل أسئلة الدرس من صفحة الاختبارات.';
      wrap.appendChild(empty);
    }
    return wrap;
  }

  function apply() {
    if (!onCurriculum() || busy) return;
    busy = true;
    Promise.all([loadOutcomes(), loadCurriculum()]).then(function () {
      busy = false;
      var sub = currentSubject();
      var names = (sub && curriculum && curriculum[sub]) ? curriculum[sub] : [];
      var rows = document.querySelectorAll('.bac-lesson');
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        var titleEl = row.querySelector('.bac-lesson-title');
        if (!titleEl) continue;
        if (!titleEl.textContent.trim() && names[i]) titleEl.textContent = names[i];
        if (row.dataset.exl === '1') continue;
        var text = row.querySelector('.bac-lesson-text');
        if (!text) continue;
        row.dataset.exl = '1';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bac-sum-btn';
        btn.textContent = 'الشرح والنواتج';
        var panel = document.createElement('div');
        panel.className = 'exl-panel';
        panel.style.cssText = 'margin:8px 0 4px;padding:12px 14px;border-radius:12px;background:var(--ds-raised,#f6f7fb);display:none';
        btn.addEventListener('click', (function (p, b, tEl) {
          return function () {
            fill(p, tEl.textContent);
            var open = p.style.display !== 'none';
            p.style.display = open ? 'none' : 'block';
            b.textContent = open ? 'الشرح والنواتج' : 'إخفاء';
          };
        })(panel, btn, titleEl));
        text.appendChild(btn);
        text.appendChild(panel);
      }
    }).catch(function () { busy = false; });
  }

  function boot() {
    new MutationObserver(function () { apply(); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(apply, 900);
    setInterval(apply, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
