/* AVERLI Journal · urednička animacija (višekratna komponenta, bez vanjskih biblioteka, bez kolačića i praćenja).
   Postavlja --p (napredak ciklusa 0–1) i --o (blago gašenje na kraju ciklusa) na svaki .jn-motion.
   Animira se samo dok je element vidljiv na ekranu; gumb .mo-toggle pauzira i pokreće; uz prefers-reduced-motion prikazuje statičan kadar.
   Svaki drugi ciklus mijenja inačicu (data-v="a" / "b"), tako da ishod nije uvijek isti. */
(function(){
  var figs=Array.prototype.slice.call(document.querySelectorAll('.jn-motion'));
  if(!figs.length)return;
  var rm=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  var raf=0;
  var items=figs.map(function(f){
    return {f:f,btn:f.querySelector('.mo-toggle'),cycle:(parseFloat(f.getAttribute('data-cycle'))||8)*1000,
      hold:parseFloat(f.getAttribute('data-hold'))||.88,still:f.getAttribute('data-still')||'a',
      el:0,last:null,n:0,visible:false,paused:false};
  });
  function setP(it,p){
    var o=p>.92?Math.max(0,1-(p-.92)/.08):1;
    it.f.style.setProperty('--p',p.toFixed(4));
    it.f.style.setProperty('--o',o.toFixed(3));
  }
  function showStill(it){it.f.setAttribute('data-v',it.still);it.f.style.setProperty('--p',it.hold);it.f.style.setProperty('--o','1');}
  function label(it){
    if(!it.btn)return;
    it.btn.textContent=it.paused?'Pokreni':'Pauza';
    it.btn.setAttribute('aria-pressed',it.paused?'true':'false');
    it.btn.setAttribute('aria-label',it.paused?'Pokreni animaciju':'Zaustavi animaciju');
  }
  function tick(ts){
    raf=0;var running=false;
    items.forEach(function(it){
      if(rm.matches||!it.visible||it.paused){it.last=null;return;}
      running=true;
      if(it.last!==null)it.el+=Math.min(ts-it.last,100);
      it.last=ts;
      var c=Math.floor(it.el/it.cycle);
      if(c!==it.n){it.n=c;it.f.setAttribute('data-v',c%2?'b':'a');}
      setP(it,(it.el%it.cycle)/it.cycle);
    });
    if(running)raf=requestAnimationFrame(tick);
  }
  function kick(){if(!raf)raf=requestAnimationFrame(tick);}
  function applyMode(){
    items.forEach(function(it){
      if(rm.matches){showStill(it);if(it.btn)it.btn.hidden=true;}
      else{if(it.btn)it.btn.hidden=false;it.f.setAttribute('data-v',it.n%2?'b':'a');setP(it,(it.el%it.cycle)/it.cycle);label(it);}
    });
    kick();
  }
  items.forEach(function(it){
    var toggle=function(){if(rm.matches)return;it.paused=!it.paused;it.last=null;label(it);kick();};
    if(it.btn)it.btn.addEventListener('click',toggle);
    var st=it.f.querySelector('.mo-stage');if(st)st.addEventListener('click',toggle); // klik ili dodir na animaciju
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){items.forEach(function(it){if(it.f===en.target){it.visible=en.isIntersecting;if(!it.visible)it.last=null;}});});
      kick();
    },{threshold:.15});
    items.forEach(function(it){io.observe(it.f);});
  }else{items.forEach(function(it){it.visible=true;});}
  if(rm.addEventListener)rm.addEventListener('change',applyMode);else if(rm.addListener)rm.addListener(applyMode);
  document.addEventListener('visibilitychange',function(){items.forEach(function(it){it.last=null;});if(!document.hidden)kick();});
  applyMode();
})();
