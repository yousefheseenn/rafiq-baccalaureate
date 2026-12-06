/* phone-auth.js — additive runtime substitution for the login screen (v9).
   يدخّل برقم التلفون (أو الإيميل) + باسورد، ورسالة واضحة تحت الخانات لكل حالة.
   الشاشة: خانة واحدة للرقم/الإيميل + خانة الباسورد + زرار واحد + رابطين تحتهم.
   مش بيمسّ الـbundle. */
(function () {
  var SUPA = 'https://rwsupabase'.replace('rwsupabase','rwnpsdfqanojmwwcanpp') + '.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
  var MSG_NO_USER = 'الرقم ده مش متسجل عندنا.';
  var MSG_BAD_PASS = 'الباسورد غلط.';
  var MSG_EMAIL_OFF = 'الدخول برقم التلفون بس. اكتب رقمك بالشكل ده: 01xxxxxxxxx';
  var MSG_NET = 'حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.';
  var MSG_PHONE_REQ = 'اكتب رقم تلفونك (01xxxxxxxxx) عشان تقدر تدخل بيه بعدين.';
  var MSG_NEW_EMAIL = 'الإيميل ده جديد. اكتب رقم تلفونك تحت عشان نكمّل إنشاء الحساب.';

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
  function passInput() { return document.querySelector('input[type="password"]'); }
  function formOf(el) { return el ? el.closest('form') : null; }
  function submitBtn() {
    return [].slice.call(document.querySelectorAll('button')).filter(function (b) {
      return !b.closest('#rafiq-auth-links') && /دخول|إنشاء حساب/.test(b.textContent || '');
    })[0];
  }

  var css = ''
    + '#rafiq-phone-msg{margin:12px 0 0;font-size:13.5px;line-height:1.7;padding:10px 12px;border-radius:12px;'
    + 'border:1px solid rgba(179,38,30,.28);background:rgba(179,38,30,.06);color:#b3261e;display:none;text-align:right}'
    + '#rafiq-phone-msg[data-tone="ok"]{border-color:rgba(10,125,79,.28);background:rgba(10,125,79,.07);color:#0a7d4f}'
    + '#rafiq-phone-field{display:none;margin-top:12px}'
    + '#rafiq-phone-field.on{display:block}'
    + '#rafiq-phone-field span{display:block;font-size:12.5px;opacity:.7;margin-bottom:6px;text-align:right}'
    + '#rafiq-phone-field input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;'
    + 'border:1px solid rgba(27,21,51,.2);font-family:inherit;font-size:15px;direction:ltr;text-align:left;background:#fff}'
    + '#rafiq-auth-links{display:flex;justify-content:space-between;gap:10px;margin-top:14px}'
    + '#rafiq-auth-links button{background:none;border:0;padding:6px 2px;font:inherit;font-size:13px;color:#2a4b8d;cursor:pointer;text-decoration:underline}'
    + '#rafiq-reset{display:none;margin-top:12px;padding:12px;border-radius:12px;background:rgba(27,21,51,.04)}'
    + '#rafiq-reset.on{display:block}'
    + '#rafiq-reset input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(27,21,51,.2);font-family:inherit;font-size:14px;direction:ltr;text-align:left;background:#fff}'
    + '#rafiq-reset button{margin-top:8px;width:100%;padding:10px;border-radius:10px;border:0;background:#2a4b8d;color:#fff;font:inherit;font-size:13.5px;cursor:pointer}';
  function injectCss() {
    if (document.getElementById('rafiq-auth-css')) return;
    var s = document.createElement('style');
    s.id = 'rafiq-auth-css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function messageBox() {
    var box = document.getElementById('rafiq-phone-msg');
    if (box) return box;
    box = document.createElement('p');
    box.id = 'rafiq-phone-msg';
    box.setAttribute('role', 'alert');
    var btn = submitBtn();
    if (btn && btn.parentElement) btn.parentElement.insertBefore(box, btn);
    else document.body.appendChild(box);
    return box;
  }
  function showMessage(text, tone) {
    var box = messageBox();
    box.textContent = text;
    box.setAttribute('data-tone', tone === 'ok' ? 'ok' : 'err');
    box.style.display = 'block';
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
    var span = document.createElement('span');
    span.textContent = 'رقم التلفون';
    var inp = document.createElement('input');
    inp.type = 'tel';
    inp.id = 'rafiq-phone';
    inp.inputMode = 'tel';
    inp.autocomplete = 'tel';
    inp.placeholder = '01xxxxxxxxx';
    wrap.appendChild(span);
    wrap.appendChild(inp);
    var msg = document.getElementById('rafiq-phone-msg');
    if (msg && msg.parentElement === host) host.insertBefore(wrap, msg);
    else host.appendChild(wrap);
    return wrap;
  }
  function showPhoneField() { var f = phoneField(); if (f) f.classList.add('on'); }

  function linksRow() {
    var row = document.getElementById('rafiq-auth-links');
    if (row) return row;
    var btn = submitBtn();
    if (!btn || !btn.parentElement) return null;
    row = document.createElement('div');
    row.id = 'rafiq-auth-links';
    var a = document.createElement('button');
    a.type = 'button';
    a.textContent = 'إنشاء حساب جديد';
    a.onclick = function () {
      showPhoneField();
      showMessage('اكتب إيميلك وباسوردك ورقم تلفونك، وبعدها اضغط «دخول أو إنشاء حساب».', 'ok');
      var em = emailInput();
      if (em) em.focus();
    };
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'نسيت الباسورد';
    b.onclick = function () {
      var box = resetBox();
      if (box) { box.classList.add('on'); var i = box.querySelector('input'); if (i) i.focus(); }
    };
    row.appendChild(a);
    row.appendChild(b);
    btn.parentElement.insertBefore(row, btn.nextSibling);
    return row;
  }

  function resetBox() {
    var box = document.getElementById('rafiq-reset');
    if (box) return box;
    var row = document.getElementById('rafiq-auth-links');
    if (!row || !row.parentElement) return null;
    box = document.createElement('div');
    box.id = 'rafiq-reset';
    var inp = document.createElement('input');
    inp.type = 'email';
    inp.placeholder = 'you@example.com';
    var send = document.createElement('button');
    send.type = 'button';
    send.textContent = 'ابعتلي رابط تغيير الباسورد';
    send.onclick = async function () {
      var v = (inp.value || '').trim();
      if (v.indexOf('@') === -1) { showMessage('اكتب إيميلك الأول.'); return; }
      send.disabled = true;
      send.textContent = 'بنبعت…';
      try {
        var r = await fetch(SUPA + '/auth/v1/recover', {
          method: 'POST',
          headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: v })
        });
        if (!r.ok) throw new Error('recover ' + r.status);
        showMessage('لو الإيميل ده متسجل، هيوصلك رابط لتغيير الباسورد على بريدك.', 'ok');
      } catch (e) {
        showMessage(MSG_NET);
      }
      send.disabled = false;
      send.textContent = 'ابعتلي رابط تغيير الباسورد';
    };
    box.appendChild(inp);
    box.appendChild(send);
    row.parentElement.insertBefore(box, row.nextSibling);
    return box;
  }

  function hideExtraPhoneFields() {
    var mine = document.getElementById('rafiq-phone');
    [].slice.call(document.querySelectorAll('input')).forEach(function (i) {
      if (i === mine || i.type === 'password') return;
      var lab = i.closest('label');
      var txt = ((lab ? lab.innerText : '') + ' ' + (i.previousElementSibling ? i.previousElementSibling.textContent : '')).trim();
      var looksPhone = /تأكيد|التلفون|الهاتف|01x/.test(txt) || /^01x/i.test(i.placeholder || '');
      if (!looksPhone) return;
      if (i.getAttribute('data-rafiq-phone') === '1') return;
      var host = lab || i.parentElement;
      if (host) host.style.display = 'none';
      i.setAttribute('data-rafiq-hidden', '1');
    });
  }

  function relabel() {
    injectCss();
    var ins = [].slice.call(document.querySelectorAll('label, span, p, div')).filter(function (e) {
      return e.children.length === 0 && (e.textContent || '').trim() === 'الإيميل';
    });
    ins.forEach(function (e) { e.textContent = 'رقم التلفون'; });
    var alsoLabel = [].slice.call(document.querySelectorAll('label, span, p, div')).filter(function (e) {
      return e.children.length === 0 && (e.textContent || '').trim() === 'رقم التلفون أو الإيميل';
    });
    alsoLabel.forEach(function (e) { e.textContent = 'رقم التلفون'; });
    var leads = [].slice.call(document.querySelectorAll('p, div, span')).filter(function (e) {
      var t = (e.textContent || '');
      return e.children.length === 0 && (t.indexOf('الدخول بالإيميل والباسورد') !== -1 || t.indexOf('ادخل برقم تلفونك أو إيميلك') !== -1 || t.indexOf('برقم التلفون أو الإيميل') !== -1);
    });
    leads.forEach(function (e) {
      e.textContent = 'ادخل برقم تلفونك والباسورد. لو أول مرة، اكتب رقمك والباسورد واضغط الزرار وهيتم عمل الحساب.';
    });
    var em = emailInput();
    if (em && em.getAttribute('data-rafiq-phone') !== '1') {
      em.setAttribute('data-rafiq-phone', '1');
      em.placeholder = '01xxxxxxxxx';
      em.setAttribute('inputmode', 'tel');
      em.setAttribute('dir', 'ltr');
      em.style.textAlign = 'left';
    }
    hideExtraPhoneFields();
    if (submitBtn()) messageBox();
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
  async function signUp(email, password) {
    var r = await fetch(SUPA + '/auth/v1/signup', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    });
    var b = await r.json().catch(function () { return {}; });
    if (b && b.access_token) {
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
    /* لو الإيميل محتاج تأكيد، بنعمل دخول بالباسورد اللي اتكتب */
    return await signIn(email, password);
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
      var r = await fetch(SUPA + '/rest/v1/profiles?user_id=eq.' + s.user_id, {
        method: 'PATCH',
        headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ phone: pending })
      });
      if (r.ok) {
        sessionStorage.removeItem('rafiq.pendingPhone');
        showMessage('تم إنشاء حسابك، ورقم تلفونك اتحفظ.', 'ok');
      } else if (r.status === 409) {
        sessionStorage.removeItem('rafiq.pendingPhone');
        showMessage('الرقم ده مستخدم في حساب تاني. اختار رقم مختلف من الإعدادات.');
      }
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
  var pendingSignup = '';
  async function onSubmit(e) {
    var em = emailInput();
    var pw = passInput();
    if (!em || !pw) return;
    var value = (em.value || '').trim();
    var password = pw.value || '';
    var ph = document.getElementById('rafiq-phone');
    if (!value) { showMessage('اكتب رقم التلفون أو الإيميل الأول.'); return; }

    if (value.indexOf('@') !== -1) {
      e.preventDefault();
      e.stopPropagation();
      showMessage(MSG_EMAIL_OFF);
      return;
    }
    if (false) {
      if (busy) return;
      busy = true;
      clearMessage();
      var given = ph ? ph.value.trim() : '';
      var exists = await emailRegistered(value);
      if (exists === false) {
        if (!given) { showPhoneField(); showMessage(MSG_NEW_EMAIL, 'ok'); busy = false; return; }
        if (!validPhone(given)) { showMessage(MSG_PHONE_REQ); busy = false; return; }
        try { sessionStorage.setItem('rafiq.pendingPhone', norm(given)); } catch (err) {}
      } else if (given) {
        if (!validPhone(given)) { showMessage(MSG_PHONE_REQ); busy = false; return; }
        try { sessionStorage.setItem('rafiq.pendingPhone', norm(given)); } catch (err) {}
      }
      window.__rafiqAllowEmail = true;
      var btn0 = submitBtn();
      if (btn0) btn0.click();
      setTimeout(function () { window.__rafiqAllowEmail = false; busy = false; flushPendingPhone(); }, 400);
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    busy = true;
    clearMessage();
    try {
      if (!validPhone(value)) { showMessage('رقم التلفون مش مظبوط. اكتبه بالشكل ده: 01xxxxxxxxx'); busy = false; return; }
      var res = await rpc(value, password);
      if (res.status === 'no_user') {
        if (pendingSignup !== norm(value)) {
          pendingSignup = norm(value);
          showMessage('الرقم ده مش متسجل عندنا. اضغط الزرار تاني عشان نعملك حساب جديد بالباسورد ده.', 'ok');
          busy = false;
          return;
        }
        var ns = await signUp(norm(value) + '@phone.rafiq.app', password);
        await savePhone(ns, value);
        showMessage('تم إنشاء حسابك. بنحوّلك…', 'ok');
        setTimeout(function () { location.reload(); }, 800);
        busy = false;
        return;
      }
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
    }
  }

  function interceptClick(e) {
    if (window.__rafiqAllowEmail) return;
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn || btn.closest('#rafiq-auth-links') || btn.closest('#rafiq-reset')) return;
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
