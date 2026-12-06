/* layout-fixes.js — additive: makes the mobile bottom tabbar share the width equally. */
(function () {
  if (document.getElementById('rafiq-layout-fixes')) return;
  var st = document.createElement('style');
  st.id = 'rafiq-layout-fixes';
  st.textContent = [
    '@media (max-width:720px){',
    '.bac-tabbar{display:flex!important;flex-wrap:nowrap!important;gap:2px!important;align-items:stretch!important;width:100%!important;box-sizing:border-box!important}',
    '.bac-tabbar>*{flex:1 1 0%!important;min-width:0!important;max-width:none!important;overflow:hidden!important}',
    '.bac-tabbar>*>span,.bac-tabbar>*{white-space:nowrap!important;text-overflow:ellipsis!important}',
    '.bac-tabbar a,.bac-tabbar button{width:100%!important;font-size:10.5px!important;padding-inline:0!important}',
    '.bac-tabbar>* .tab-icon,.bac-tabbar>* svg{flex:0 0 auto!important}',
    '}',
    '@media (max-width:340px){',
    '.bac-tabbar{padding-top:6px!important;padding-bottom:calc(6px + env(safe-area-inset-bottom))!important}',
    '.bac-tabbar a,.bac-tabbar button{font-size:10px!important;line-height:1.15!important;padding-top:4px!important;padding-bottom:4px!important}',
    '.bac-tabbar>*>span{letter-spacing:0!important}',
    '}'
  ].join('');
  document.head.appendChild(st);
})();
