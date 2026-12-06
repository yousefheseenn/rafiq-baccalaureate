(function(){
  var NEW='بياناتك بتتحفظ على حسابك وتظهر على أي جهاز تدخل منه.';
  var KEY='لا يوجد حساب على السيرفر';
  function fix(){
    var all=document.body?document.body.querySelectorAll('p,div,span,small,li'):[];
    for(var i=0;i<all.length;i++){
      var el=all[i];
      var t=(el.textContent||'').replace(/\s+/g,' ');
      if(t.indexOf(KEY)<0||el.getAttribute('data-acct-fixed')) continue;
      var deeper=false;
      for(var c=el.firstElementChild;c;c=c.nextElementSibling){
        if(((c.textContent||'').replace(/\s+/g,' ')).indexOf(KEY)>=0){deeper=true;break;}
      }
      if(deeper) continue;
      el.textContent=NEW;
      el.setAttribute('data-acct-fixed','1');
    }
  }
  var timer=null;
  function schedule(){ if(timer) return; timer=setTimeout(function(){timer=null;fix();},150); }
  function start(){
    fix();
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
