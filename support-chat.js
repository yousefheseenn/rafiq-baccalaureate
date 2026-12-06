/* support-chat.js — زرار الدعم: شات بردود جاهزة (سكربتات) + تذاكر دعم نفسي. إضافي، مش بيلمس الـbundle. */
(function () {
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';

  var SCRIPTS = [
    { id: 'login', label: 'الدخول / الرقم مش متسجل', kw: ['مش متسجل', 'الرقم', 'دخول', 'مش بيدخل', 'تسجيل', 'حساب جديد'],
      title: 'الدخول برقم التلفون',
      steps: ['اتأكد إنك كاتب الرقم بالشكل ده: 01xxxxxxxxx من غير مسافات.',
              'لو الرقم جديد عليك: اكتبه مع الباسورد واضغط الزرار، هيقولك «الرقم ده مش متسجل»، اضغط تاني وهيعمل حساب جديد.',
              'لو لسه مش شغال، جرّب تفتح الموقع من متصفح تاني (كروم مثلًا) وامسح الكاش.'] },
    { id: 'pass', label: 'الباسورد غلط / نسيته', kw: ['باسورد', 'الباسورد', 'نسيت', 'كلمة السر'],
      title: 'الباسورد',
      steps: ['لو ظهر «الباسورد غلط»: اتأكد من الكيبورد (لغة إنجليزي، ومفيش مسافة في الآخر).',
              'لو نسيته: اضغط «نسيت الباسورد» تحت الفورم واكتب إيميلك، هيوصلك رابط تغيير الباسورد.',
              'لو معندكش إيميل على الحساب، ابعتلي رقمك وهنظبطهولك من الإدارة.'] },
    { id: 'sub', label: 'خطوة الاشتراك والفاتحة', kw: ['فاتحة', 'اشتراك', 'اشترك', 'المنصة', 'خطوة أولى'],
      title: 'خطوة الاشتراك والفاتحة',
      steps: ['بعد أول دخول بتظهر خطوة «اشترك في المنصة» فيها سورة الفاتحة.',
              'اقرأها واضغط «تم»، هيفضل الزرار بيحمّل ٥ ثواني وبعدها بتدخل المنصة.',
              'الخطوة بتظهر مرة واحدة بس للحساب.'] },
    { id: 'lessons', label: 'الدروس مش بتفتح', kw: ['درس', 'دروس', 'مش بتفتح', 'المنهج', 'محتوى'],
      title: 'الدروس',
      steps: ['افتح «المنهج» واختار المادة، وبعدها الدرس من القايمة.',
              'لو الدرس مش ظاهر: اتأكد إنك في تبويب «المنهج» مش «مذاكرة».',
              'لو لسه فيه درس مش بيفتح، ابعتلي اسم المادة واسم الدرس وهنراجعه.'] },
    { id: 'exam', label: 'الامتحان مش بيسجل النتيجة', kw: ['امتحان', 'اختبار', 'نتيجة', 'نتايج', 'مش بيسجل'],
      title: 'الامتحان والنتايج',
      steps: ['كمّل كل الأسئلة لحد آخر سؤال، لازم تضغط «إنهاء» عشان النتيجة تتسجل.',
              'متقفلش الصفحة أو تعمل ريفريش وانت جوه الامتحان.',
              'لو النتيجة مش ظاهرة في «النتايج»، استنى دقيقة واعمل تحديث للصفحة.'] },
    { id: 'down', label: 'صفحة بيضا / الموقع واقف', kw: ['بيضا', 'واقف', 'مش بيفتح', 'خطأ', 'error', 'بطيء'],
      title: 'الموقع مش بيفتح',
      steps: ['اعمل تحديث للصفحة (اسحب لتحت أو زرار الريفريش).',
              'امسح الكاش: كروم > الإعدادات > الخصوصية > مسح بيانات التصفح.',
              'جرّب نت مختلف (واي فاي بدل بيانات الموبايل).',
              'لو لسه واقف، ابعتلي وقت المشكلة وهنشوف السيرفر.'] },
    { id: 'notif', label: 'الإشعارات مش بتوصل', kw: ['اشعار', 'إشعار', 'نوتيفيكيشن', 'مش بيوصل'],
      title: 'الإشعارات',
      steps: ['لازم تسمح بالإشعارات من إعدادات المتصفح للموقع.',
              'على الموبايل: لو الموقع متثبت كتطبيق، الإشعارات بتشتغل أحسن.',
              'لو سمحت ولسه مش بتوصل، ابعتلي نوع الموبايل والمتصفح.'] },
    { id: 'sadaqah', label: 'الصدقة الجارية', kw: ['صدقة', 'الصدقة', 'فاتحة على روح'],
      title: 'الصدقة الجارية',
      steps: ['صفحة الصدقة جوه الموقع من القائمة: «الصدقة الجارية».',
              'الموقع مجاني بالكامل ومفيش أي دفع أو اشتراك.',
              'لو الصفحة مش بتفتح عندك، ابعتلي وهنشوفها.'] },
    { id: 'admin', label: 'حساب الإدارة', kw: ['ادارة', 'الإدارة', 'ادمن', 'لوحة'],
      title: 'حساب الإدارة',
      steps: ['لوحة الإدارة على لينك لوحده، والدخول ليها بالإيميل الأساسي والباسورد.',
              'حساب الإدارة مش بيدخل من شات الدعم، ده للفريق بس.',
              'لو محتاج صلاحية، كلم الإدارة على نفس الرقم.'] }
  ];

  var state = { open: false, mode: 'menu', asked: null, psych: false };

  function css() {
    if (document.getElementById('sp-css')) return;
    var s = document.createElement('style');
    s.id = 'sp-css';
    s.textContent = ''
      + '#sp-btn{position:fixed;left:14px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:2147482000;width:52px;height:52px;border:0;border-radius:50%;background:linear-gradient(160deg,#2a4b8d,#1b3060);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(20,30,70,.32);cursor:pointer}'
      + '#sp-btn:active{transform:scale(.96)}'
      + '#sp-btn svg{width:24px;height:24px;display:block}'
      + '#sp-panel{position:fixed;inset-inline:0;bottom:0;z-index:2147482500;height:74vh;max-height:74vh;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -14px 40px rgba(4,12,32,.26);display:none;flex-direction:column;overflow:hidden;direction:rtl;padding-bottom:env(safe-area-inset-bottom,0px)}'
      + '#sp-panel.on{display:flex}'
      + '#sp-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:linear-gradient(160deg,#2a4b8d,#1b3060);color:#fff}'
      + '#sp-head .av{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}'
      + '#sp-head .av svg{width:19px;height:19px}'
      + '#sp-head .tt{flex:1;font-size:15px;font-weight:600}'
      + '#sp-head .tt small{display:block;font-size:11px;opacity:.75;font-weight:400;margin-top:2px}'
      + '#sp-head button{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px 6px}'
      + '#sp-log{flex:1 1 auto;min-height:120px;overflow:auto;padding:14px 12px;background:#f5f6fa}'
      + '#sp-log .m{max-width:86%;margin:0 0 10px;padding:11px 13px;border-radius:16px;font-size:14px;line-height:1.9;white-space:pre-line;box-shadow:0 1px 2px rgba(4,12,32,.06)}'
      + '#sp-log .b{background:#fff;border:1px solid #e8e9f1;border-start-start-radius:6px}'
      + '#sp-log .u{background:#2a4b8d;color:#fff;margin-inline-start:auto;border-start-end-radius:6px}'
      + '#sp-chips{display:flex;flex-wrap:wrap;gap:8px;padding:10px 12px;border-top:1px solid #ececf3;background:#fff;max-height:30vh;overflow:auto}'
      + '#sp-chips button{border:1px solid #d7dceb;background:#fbfbfe;border-radius:999px;padding:9px 13px;font:inherit;font-size:12.5px;color:#25305c;cursor:pointer}'
      + '#sp-form{display:flex;align-items:center;gap:8px;padding:10px 12px 12px;border-top:1px solid #ececf3;background:#fff}'
      + '#sp-form input{flex:1 1 auto;min-width:0;padding:12px 14px;border-radius:999px;border:1px solid #d7dceb;font:inherit;font-size:14px;background:#fafaff}'
      + '#sp-form button{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:50%;background:#2a4b8d;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}'
      + '#sp-form button svg{width:19px;height:19px}';
    document.head.appendChild(s);
  }

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  function log(text, who) {
    var box = document.getElementById('sp-log');
    var m = el('div', 'm ' + (who === 'u' ? 'u' : 'b'), text);
    box.appendChild(m);
    box.scrollTop = box.scrollHeight;
  }

  function chips(list) {
    var box = document.getElementById('sp-chips');
    box.innerHTML = '';
    list.forEach(function (item) {
      var b = el('button', '', item.label);
      b.onclick = function () { item.onPick(); };
      box.appendChild(b);
    });
  }

  function showScript(script) {
    state.mode = 'answer';
    var body = script.title + '\n' + script.steps.map(function (s, i) { return (i + 1) + ') ' + s; }).join('\n');
    log(body);
    chips([
      { label: 'اتحلّت، شكرًا', onPick: function () { log('تمام. لو احتجت حاجة تانية أنا هنا.', 'a'); menu(); } },
      { label: 'لسه فيها مشكلة', onPick: function () { handoff(); } },
      { label: 'مشكلة تانية', onPick: menu }
    ]);
  }

  function handoff() {
    state.mode = 'psych';
    log('ابعت المشكلة بالتفصيل هنا، وهتتحفظ كتذكرة للإدارة وهنرد عليك في نفس الشات.', 'a');
  }

  function menu() {
    state.mode = 'menu';
    log('قولي مشكلتك إيه؟ اختار من اللي تحت أو اكتبها بكلامك.', 'a');
    var list = SCRIPTS.map(function (s) { return { label: s.label, onPick: function () { log(s.label, 'u'); showScript(s); } }; });
    list.push({ label: 'دعم نفسي', onPick: function () { log('دعم نفسي', 'u'); psychIntro(); } });
    chips(list);
  }

  function psychIntro() {
    log('احنا سامعينك. اكتب اللي حاصل معاك براحتك، رسالتك بتوصل للإدارة بس ومحدش غيرهم بيشوفها.', 'a');
    state.mode = 'psych';
    chips([]);
  }

  function match(text) {
    var t = (text || '').toLowerCase();
    var best = null, bestScore = 0;
    SCRIPTS.forEach(function (s) {
      var score = 0;
      s.kw.forEach(function (k) { if (t.indexOf(k) !== -1) score += k.length; });
      if (score > bestScore) { bestScore = score; best = s; }
    });
    return bestScore > 0 ? best : null;
  }

  async function send(text) {
    log(text, 'u');
    if (state.mode === 'psych') { await saveTicket(text); return; }
    var s = match(text);
    if (s) { showScript(s); return; }
    log('مش متأكد إني فهمت المشكلة صح. تحب أقربها لإيه؟', 'a');
    var list = SCRIPTS.slice(0, 5).map(function (sc) { return { label: sc.label, onPick: function () { log(sc.label, 'u'); showScript(sc); } }; });
    chips(list);
  }

  async function saveTicket(text) {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('bac.session') || 'null'); } catch (e) {}
    if (!s || !s.access_token) {
      log('محتاج تكون مسجل دخول عشان رسالتك توصل. سجّل دخول وجرّب تاني.', 'a');
      return;
    }
    try {
      var r = await fetch(SUPA + '/rest/v1/support_tickets', {
        method: 'POST',
        headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ user_id: s.user_id, kind: 'psych', body: text })
      });
      if (!r.ok) {
        var why = r.status === 401
          ? 'الجلسة انتهت، سجّل دخول تاني وبعدها ابعت الرسالة تاني.'
          : 'مش عارف أحفظ رسالتك دلوقتي (خطأ ' + r.status + '). جرّب تاني بعد شوية.';
        log(why, 'a');
        chips([{ label: 'جرّب تاني', onPick: function () { saveTicket(text); } }, { label: 'رجوع', onPick: menu }]);
        return;
      }
      log('وصلت. اتسجلت تذكرة للإدارة وهنرد عليك هنا في نفس الشات.', 'a');
    } catch (e) {
      log('مش عارف أحفظ رسالتك دلوقتي (مشكلة في الاتصال). جرّب تاني بعد شوية.', 'a');
      chips([{ label: 'جرّب تاني', onPick: function () { saveTicket(text); } }, { label: 'رجوع', onPick: menu }]);
      return;
    }
    chips([{ label: 'رجوع', onPick: menu }]);
  }

  async function loadReplies() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('bac.session') || 'null'); } catch (e) {}
    if (!s || !s.access_token) return;
    try {
      var r = await fetch(SUPA + '/rest/v1/support_tickets?user_id=eq.' + s.user_id + '&status=eq.answered&select=id,admin_reply,replied_at&order=replied_at.desc&limit=3', {
        headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token }
      });
      if (!r.ok) return;
      var rows = await r.json();
      (rows || []).reverse().forEach(function (row) {
        if (!row.admin_reply) return;
        if (localStorage.getItem('sp.seen.' + row.id)) return;
        log('رد الإدارة:\n' + row.admin_reply, 'a');
        localStorage.setItem('sp.seen.' + row.id, '1');
      });
    } catch (e) {}
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>';
  var SENDICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';

  function build() {
    css();
    if (document.getElementById('sp-btn')) return;
    var btn = document.createElement('button');
    btn.id = 'sp-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'الدعم');
    btn.innerHTML = ICON;
    btn.onclick = function () { openPanel(); };
    document.body.appendChild(btn);

    var panel = el('div', '');
    panel.id = 'sp-panel';
    var head = el('div', '');
    head.id = 'sp-head';
    var av = el('div', 'av'); av.innerHTML = ICON;
    var tt = el('div', 'tt', 'الدعم');
    tt.appendChild(el('small', '', 'رد فوري على المشاكل'));
    var x = el('button', '', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.onclick = function () { panel.classList.remove('on'); };
    head.appendChild(av); head.appendChild(tt); head.appendChild(x);
    var logBox = el('div', ''); logBox.id = 'sp-log';
    var chipsBox = el('div', ''); chipsBox.id = 'sp-chips';
    var form = el('div', ''); form.id = 'sp-form';
    var input = document.createElement('input');
    input.placeholder = 'اكتب مشكلتك…';
    var sendBtn = el('button', '');
    sendBtn.type = 'button';
    sendBtn.setAttribute('aria-label', 'إرسال');
    sendBtn.innerHTML = SENDICON;
    sendBtn.onclick = function () { var v = (input.value || '').trim(); if (!v) return; input.value = ''; send(v); };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendBtn.click(); } });
    form.appendChild(input); form.appendChild(sendBtn);
    panel.appendChild(head); panel.appendChild(logBox); panel.appendChild(chipsBox); panel.appendChild(form);
    document.body.appendChild(panel);
  }

  function openPanel() {
    var panel = document.getElementById('sp-panel');
    if (!panel) return;
    panel.classList.add('on');
    if (!state.open) {
      state.open = true;
      log('أهلًا. أنا الدعم الفني لرفيق البكالوريا. هساعدك بحلول جاهزة على طول.', 'a');
      menu();
      loadReplies();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  setInterval(build, 2500);
})();
