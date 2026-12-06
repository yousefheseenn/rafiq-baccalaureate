/* phone-auth.js — additive runtime substitution for the login screen.
   يدخّل برقم التلفون (أو الإيميل) + باسورد، ويورّي رسالة مختلفة لكل حالة:
   الرقم مش متسجل / الباسورد غلط / مشكلة اتصال. مش بيمسّ الـbundle. */
(function () {
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
  var MSG_NO_USER = 'الرقم ده مش متسجل عندنا. اعمل حساب جديد.';
  var MSG_BAD_PASS = 'الباسورد غلط. جرّب تاني.';
  var MSG_NET = 'حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.';
  var MSG_PHONE_REQ = 'اكتب رقم تلفونك (01xxxxxxxxx) عشان تقدر تدخل بيه بعدين.';

  function norm(p) {
    var d = String(p || '').replace(/\D/g, '');
    if (d.indexOf('0') === 0) d = '20' + d.slice(1);
    else if (d.length === 10 && d.indexOf('1') === 0) d = '20' + d;
    return d;
  }
  function validPhone(p) { return /^201[0-9]{9}$/.test(norm(p)); }

  function emailInput() {
    return document.querySelector('input[data-rafiq-phone="1"]') ||
      document.querySelector('input[type="email"], input[name="email"], input[autocomplete="email"]') ||
      document.querySelector('form input[type="text"]');
  }
  function passInput() {
    return document.querySelector('input[type="password"]');
  }
  function formOf(el) { return el ? el.closest('form') : null; }

  function messageBox() {
    var box = document.getElementById('rafiq-phone-msg');
    if (box) return box;
    box = document.createElement('p');
    box.id = 'rafiq-phone-msg';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:2147483000;margin:0;font-size:14px;line-height:1.7;color:#b3261e;background:#fff;border:1px solid rgba(179,38,30,.35);border-radius:14px;padding:12px 14px;display:none;box-shadow:0 10px 30px rgba(4,12,32,.18)';
    document.body.appendChild(box);
    return box;
  }
  function showMessage(text, tone) {
    var box = messageBox();
    box.textContent = text;
    box.style.display = 'block';
    box.style.color = tone === 'ok' ? '#0a7d4f' : '#b3261e';
    box.style.borderColor = tone === 'ok' ? 'rgba(10,125,79,.3)' : 'rgba(179,38,30,.25)';
    box.style.background = tone === 'ok' ? 'rgba(10,125,79,.08)' : 'rgba(179,38,30,.08)';
  }
  function clearMessage() {
    var box = document.getElementById('rafiq-phone-msg');
    if (box) box.style.display = 'none';
  }

  function phoneField() {
    var f = document.getElementById('rafiq-phone-field');
    if (f) return f;
    var p = passInput();
    var host = p ? (formOf(p) || p.parentElement) : null;
    if (!host) return null;
    var wrap = document.createElement('label');
    wrap.id = 'rafiq-phone-field';
    wrap.style.cssText = 'display:block;margin-top:12px';
    var span = document.createElement('span');
    span.textContent = 'رقم التلفون (لو بتعمل حساب جديد)';
    span.style.cssText = 'display:block;font-size:13px;opacity:.75;margin-bottom:6px';
    var inp = document.createElement('input');
    inp.type = 'tel';
    inp.id = 'rafiq-phone';
    inp.inputMode = 'tel';
    inp.autocomplete = 'tel';
    inp.placeholder = '01xxxxxxxxx';
    inp.style.cssText = 'width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid rgba(27,21,51,.2);font-family:inherit;font-size:15px;direction:ltr;text-align:left';
    wrap.appendChild(span);
    wrap.appendChild(inp);
    host.insertBefore(wrap, messageBox());
    return wrap;
  }

  function relabel() {
    var ins = [].slice.call(document.querySelectorAll('label, span, p, div')).filter(function (e) {
      return e.children.length === 0 && (e.textContent || '').trim() === 'الإيميل';
    });
    ins.forEach(function (e) { e.textContent = 'رقم التلفون أو الإيميل'; });
    var leads = [].slice.call(document.querySelectorAll('p')).filter(function (e) {
      return (e.textContent || '').indexOf('الدخول بالإيميل والباسورد') !== -1;
    });
    leads.forEach(function (e) {
      e.textContent = 'الدخول برقم التلفون أو الإيميل والباسورد. الحساب بيحفظ تقدمك ويخليه ظاهر على أي جهاز. لو أول مرة، اكتب إيميلك وباسوردك ورقم تلفونك.';
    });
    var em = emailInput();
    if (em && em.getAttribute('data-rafiq-phone') !== '1') {
      em.setAttribute('data-rafiq-phone', '1');
      em.placeholder = '01xxxxxxxxx أو you@example.com';
      em.style.direction = 'ltr';
      em.style.textAlign = 'left';
    }
    phoneField();
  }

  async function rpc(phone, password) {
    var r = await fetch(SUPA + '/rest/v1/rpc/phone_login_email', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_phone: phone, p_password: password })
    });
    if (!r.ok) throw new Error('rpc ' + r.status);
    return await r.json();
  }
  async function signIn(email, password) {
    var r = await fetch(SUPA + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    });
    var b = await r.json().catch(function () { return {}; });
    if (!r.ok || !b.access_token) throw new Error('auth ' + r.status);
    var session = {
      access_token: b.access_token,
      refresh_token: b.refresh_token,
      email: b.user && b.user.email ? b.user.email : email,
      user_id: b.user ? b.user.id : '',
      expires_at: b.expires_at || Math.floor(Date.now() / 1000) + (b.expires_in || 3600)
    };
    localStorage.setItem('bac.session', JSON.stringify(session));
    return session;
  }
  async function savePhone(session, phone) {
    try {
      await fetch(SUPA + '/rest/v1/profiles?user_id=eq.' + session.user_id, {
        method: 'PATCH',
        headers: { apikey: KEY, Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ phone: norm(phone) })
      });
    } catch (e) {}
  }

  var pendingBusy = false;
  async function flushPendingPhone() {
    if (pendingBusy) return;
    var pending = '';
    try { pending = sessionStorage.getItem('rafiq.pendingPhone') || ''; } catch (e) {}
    if (!pending) return;
    var s = null;
    try { s = JSON.parse(localStorage.getItem('bac.session') || 'null'); } catch (e) {}
    if (!s || !s.access_token || !s.user_id) return;
    pendingBusy = true;
    try {
      await fetch(SUPA + '/rest/v1/profiles?user_id=eq.' + s.user_id, {
        method: 'PATCH',
        headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ phone: pending })
      });
      sessionStorage.removeItem('rafiq.pendingPhone');
    } catch (e) {}
    pendingBusy = false;
  }

  async function emailRegistered(email) {
    try {
      var r = await fetch(SUPA + '/rest/v1/rpc/email_registered', {
        method: 'POST',
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_email: email })
      });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  var busy = false;
  async function onSubmit(e) {
    var em = emailInput();
    var pw = passInput();
    if (!em || !pw) return;
    var value = (em.value || '').trim();
    var password = pw.value || '';
    var ph = document.getElementById('rafiq-phone');
    if (!value) return;

    if (value.indexOf('@') !== -1) {
      if (window.__rafiqAllowEmail) return;
      e.preventDefault();
      e.stopPropagation();
      if (busy) return;
      busy = true;
      clearMessage();
      var given = ph ? ph.value.trim() : '';
      var exists = await emailRegistered(value);
      if (exists === false) {
        if (!given) { showMessage('رقم التلفون مطلوب لإنشاء حساب جديد.'); busy = false; return; }
        if (!validPhone(given)) { showMessage(MSG_PHONE_REQ); busy = false; return; }
        try { sessionStorage.setItem('rafiq.pendingPhone', norm(given)); } catch (err) {}
      } else if (given) {
        if (!validPhone(given)) { showMessage(MSG_PHONE_REQ); busy = false; return; }
        try { sessionStorage.setItem('rafiq.pendingPhone', norm(given)); } catch (err) {}
      }
      window.__rafiqAllowEmail = true;
      var btn0 = [].slice.call(document.querySelectorAll('button')).filter(function (b) { return /دخول|إنشاء حساب/.test(b.textContent || ''); })[0];
      if (btn0) btn0.click();
      setTimeout(function () { window.__rafiqAllowEmail = false; busy = false; flushPendingPhone(); }, 400);
      return;
    }

    /* phone path: we own it */
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    busy = true;
    clearMessage();
    try {
      if (!validPhone(value)) { showMessage(MSG_PHONE_REQ); busy = false; return; }
      var res = await rpc(value, password);
      if (res.status === 'no_user') { showMessage(MSG_NO_USER); busy = false; return; }
      if (res.status === 'bad_password') { showMessage(MSG_BAD_PASS); busy = false; return; }
      if (res.status === 'ok' && res.email) {
        await signIn(res.email, password);
        showMessage('تمام، بندخّلك…', 'ok');
        setTimeout(function () { location.reload(); }, 600);
        busy = false;
        return;
      }
      showMessage(MSG_NET);
    } catch (err) {
      showMessage(MSG_NET);
    }
    busy = false;
  }

  function hook() {
    relabel();
    flushPendingPhone();
    var pw = passInput();
    var f = formOf(pw);
    if (f && f.getAttribute('data-rafiq-phone') !== '1') {
      f.setAttribute('data-rafiq-phone', '1');
      f.addEventListener('submit', onSubmit, true);
    } else if (!f && pw) {
      /* no <form>: catch the button click */
      var btn = [].slice.call(document.querySelectorAll('button')).filter(function (b) { return /دخول|إنشاء حساب/.test(b.textContent || ''); })[0];
      if (btn && btn.getAttribute('data-rafiq-phone') !== '1') {
        btn.setAttribute('data-rafiq-phone', '1');
        btn.addEventListener('click', onSubmit, true);
      }
    }
  }

  function interceptClick(e) {
    if (window.__rafiqAllowEmail) return;
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    if (!/دخول|إنشاء حساب/.test(btn.textContent || '')) return;
    var em = emailInput();
    if (!em) return;
    var v = (em.value || '').trim();
    if (!v || v.indexOf('@') !== -1) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    onSubmit(e);
  }
  document.addEventListener('click', interceptClick, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (window.__rafiqAllowEmail) return;
    var em = emailInput();
    if (!em) return;
    var v = (em.value || '').trim();
    if (!v || v.indexOf('@') !== -1) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    onSubmit(e);
  }, true);

  setInterval(hook, 900);
  document.addEventListener('DOMContentLoaded', hook);
  hook();
})();
