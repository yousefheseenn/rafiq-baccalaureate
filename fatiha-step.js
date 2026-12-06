/* fatiha-step.js — خطوة «اشترك في المنصة» بعد أول دخول.
   بتظهر مرة واحدة لكل حساب، وبتتحفظ في profiles.read_fatiha.
   نص الفاتحة بالرسم العثماني من api.alquran.cloud (quran-uthmani) — مش مكتوب بإيد. */
(function () {
  var SUPA = 'https://rwnpsdfqanojmwwcanpp.supabase.co';
  var KEY = 'sb_publishable_ikZFoUeoSM31C1qb4NS7ZA_la9DmZu6';
  var AYAT = [
      "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
      "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ",
      "ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
      "مَٰلِكِ يَوْمِ ٱلدِّينِ",
      "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
      "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ",
      "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ"
];
  var shown = false;

  function session() {
    try { return JSON.parse(localStorage.getItem('bac.session') || 'null'); } catch (e) { return null; }
  }
  function css() {
    if (document.getElementById('rafiq-fatiha-css')) return;
    var s = document.createElement('style');
    s.id = 'rafiq-fatiha-css';
    s.textContent = ''
      + '#rafiq-fatiha{position:fixed;inset:0;z-index:2147483600;background:#f6f4ef;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:22px 16px 32px;direction:rtl}'
      + '#rafiq-fatiha .fx{width:100%;max-width:430px;background:#fff;border-radius:22px;padding:20px 18px 18px;box-shadow:0 18px 50px rgba(4,12,32,.14);text-align:center}'
      + '#rafiq-fatiha .k{font-size:12px;letter-spacing:.5px;color:#8a7b5a;margin:0 0 6px}'
      + '#rafiq-fatiha h2{margin:0 0 6px;font-size:20px;color:#1b1533}'
      + '#rafiq-fatiha .sub{margin:0 0 14px;font-size:13px;line-height:1.8;color:#5c5768}'
      + '#rafiq-fatiha .ayat{background:#faf8f2;border:1px solid #eee6d2;border-radius:16px;padding:14px 12px;margin:0 0 16px}'
      + '#rafiq-fatiha .ayah{margin:0 0 10px;font-size:17px;line-height:2.1;color:#1b1533;font-family:"Amiri","Scheherazade New","Traditional Arabic",serif}'
      + '#rafiq-fatiha .ayah:last-child{margin-bottom:0}'
      + '#rafiq-fatiha .n{display:inline-block;font-size:11px;color:#9a8f7a;margin-inline-start:6px;font-family:inherit}'
      + '#rafiq-fatiha .go{width:100%;border:0;border-radius:14px;background:#2a4b8d;color:#fff;font:inherit;font-size:16px;padding:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}'
      + '#rafiq-fatiha .go[disabled]{opacity:.85;cursor:default}'
      + '#rafiq-fatiha .spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;animation:rafiqspin .8s linear infinite;display:none}'
      + '#rafiq-fatiha .go.loading .spin{display:inline-block}'
      + '@keyframes rafiqspin{to{transform:rotate(360deg)}}';
    document.head.appendChild(s);
  }
  function render() {
    if (shown) return;
    shown = true;
    css();
    var root = document.createElement('div');
    root.id = 'rafiq-fatiha';
    var box = document.createElement('div');
    box.className = 'fx';
    var k = document.createElement('p'); k.className = 'k'; k.textContent = 'خطوة أولى';
    var h = document.createElement('h2'); h.textContent = 'اشترك في المنصة';
    var sub = document.createElement('p'); sub.className = 'sub';
    sub.textContent = 'اقرأ سورة الفاتحة، وبعد ما تخلص اضغط «تم» وهتدخل المنصة على طول.';
    var wrap = document.createElement('div'); wrap.className = 'ayat';
    AYAT.forEach(function (t, i) {
      var p = document.createElement('p'); p.className = 'ayah';
      p.textContent = t;
      var n = document.createElement('span'); n.className = 'n'; n.textContent = '﴿' + (i + 1) + '﴾';
      p.appendChild(n);
      wrap.appendChild(p);
    });
    var btn = document.createElement('button');
    btn.className = 'go';
    var spin = document.createElement('span'); spin.className = 'spin';
    var label = document.createElement('span'); label.textContent = 'تم';
    btn.appendChild(spin); btn.appendChild(label);
    btn.onclick = function () {
      if (btn.disabled) return;
      btn.disabled = true; btn.classList.add('loading');
      var s = session();
      var left = 5;
      label.textContent = 'تمام… (' + left + ')';
      var t = setInterval(function () {
        left--;
        if (left > 0) { label.textContent = 'تمام… (' + left + ')'; return; }
        clearInterval(t);
        label.textContent = 'تمام…';
        finish(s, root);
      }, 1000);
    };
    box.appendChild(k); box.appendChild(h); box.appendChild(sub); box.appendChild(wrap); box.appendChild(btn);
    root.appendChild(box);
    document.body.appendChild(root);
  }
  async function finish(s, root) {
    try {
      if (s && s.access_token && s.user_id) {
        await fetch(SUPA + '/rest/v1/profiles?user_id=eq.' + s.user_id, {
          method: 'PATCH',
          headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ read_fatiha: true })
        });
      }
    } catch (e) {}
    try { localStorage.setItem('bac.fatiha', '1'); } catch (e) {}
    root.style.transition = 'opacity .35s';
    root.style.opacity = '0';
    setTimeout(function () { root.remove(); }, 360);
  }
  async function check() {
    var s = session();
    if (!s || !s.access_token || !s.user_id) return;
    if (document.getElementById('rafiq-fatiha')) return;
    var read = null;
    try {
      var r = await fetch(SUPA + '/rest/v1/profiles?user_id=eq.' + s.user_id + '&select=read_fatiha', {
        headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token }
      });
      if (r.ok) {
        var rows = await r.json();
        read = rows && rows[0] ? rows[0].read_fatiha : null;
      }
    } catch (e) {}
    if (read === true) return;
    if (read === null) {
      try { if (localStorage.getItem('bac.fatiha') === '1') return; } catch (e) {}
    }
    render();
  }
  setInterval(check, 4000);
  document.addEventListener('DOMContentLoaded', check);
  check();
})();
