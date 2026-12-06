/* settings-fresh.js — additive, loads BEFORE the app bundle.
   Fixes "الموقع بيدخل الصيانة ومش بيخرج":
   1) كل قراءة لـsite_settings بتبقى no-store.
   2) لو الجهاز مخزّن maintenance=true والسيرفر بيقول false، بنصلّح التخزين قبل ما التطبيق يقوم.
   3) لو شاشة الصيانة ظاهرة والسيرفر بيقول false، بنعيد المحاولة لوحدنا (كل ١٥ ثانية، وبعد ٣٠ ثانية reload مرة واحدة). */
(function () {
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publish_if_placeholder';
  try { KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6'; } catch (e) {}

  /* 1) fetch: settings never from cache */
  var orig = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      if (url.indexOf('site_settings') !== -1 || url.indexOf('settings_get') !== -1) {
        init = Object.assign({}, init || {}, { cache: 'no-store' });
        return orig.call(this, input, init);
      }
    } catch (e) {}
    return arguments.length > 1 ? orig.call(this, input, init) : orig.call(this, input);
  };

  function flags() {
    try { return JSON.parse(localStorage.getItem('bac.flags') || 'null'); } catch (e) { return null; }
  }
  function writeFlags(maintenance, text, role) {
    try {
      localStorage.setItem('bac.flags', JSON.stringify({ maintenance: !!maintenance, text: text || '', role: role || '' }));
    } catch (e) {}
  }
  function serverMaintenanceSync() {
    try {
      var x = new XMLHttpRequest();
      x.open('GET', SUPA + '/rest/v1/site_settings?select=maintenance_mode,maintenance_text&id=eq.1&_=' + Date.now(), false);
      x.setRequestHeader('apikey', KEY);
      x.setRequestHeader('Authorization', 'Bearer ' + KEY);
      x.setRequestHeader('Cache-Control', 'no-cache');
      x.send(null);
      if (x.status === 200) {
        var rows = JSON.parse(x.responseText);
        if (rows && rows.length) return { maintenance: !!rows[0].maintenance_mode, text: String(rows[0].maintenance_text || '') };
      }
    } catch (e) {}
    return null;
  }
  async function serverMaintenance() {
    try {
      var r = await orig.call(window, SUPA + '/rest/v1/site_settings?select=maintenance_mode,maintenance_text&id=eq.1&_=' + Date.now(), {
        cache: 'no-store',
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Cache-Control': 'no-cache' }
      });
      if (!r.ok) return null;
      var rows = await r.json();
      if (rows && rows.length) return { maintenance: !!rows[0].maintenance_mode, text: String(rows[0].maintenance_text || '') };
    } catch (e) {}
    return null;
  }

  /* 2) boot-time correction, before the app module runs */
  var f = flags();
  if (f && f.maintenance) {
    var live = serverMaintenanceSync();
    if (live && live.maintenance === false) writeFlags(false, live.text, f.role);
  }

  /* 3) keep watching: clear a stale maintenance screen without a manual reload */
  function cooldownOk(key, ms) {
    try {
      var last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last < ms) return false;
      sessionStorage.setItem(key, String(Date.now()));
      return true;
    } catch (e) { return true; }
  }
  var seenAt = 0;
  async function check() {
    var cur = flags();
    if (!cur || !cur.maintenance) { seenAt = 0; return; }
    if (!seenAt) seenAt = Date.now();
    var live = await serverMaintenance();
    if (live && live.maintenance === false) {
      writeFlags(false, live.text, cur.role);
      if (cooldownOk('rafiq.maint.reload', 45000)) location.reload();
      return;
    }
    /* still down per the server: retry on our own after 30s */
    if (Date.now() - seenAt > 30000 && cooldownOk('rafiq.maint.retry', 35000)) {
      location.reload();
    }
  }
  setInterval(check, 15000);
  setTimeout(check, 3000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
