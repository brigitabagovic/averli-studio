/* AVERLI Journal · animirana naslovnica „zaustavljen trailer” (bez vanjskih biblioteka, bez kolačića i praćenja).
   Ciklus: traka i vremenski kod sve sporije se približavaju kraju; iza obzora raste svjetlo, svjetlosna crta se širi,
   a kadar se sužava u kino format. Na 02:29 / 02:30 sve zastane (trenutak iščekivanja), zatim rez u mrak i novi ciklus.
   Animira se samo dok je naslovnica na ekranu. Gumb .cv-toggle (vidljiv tek uz fokus tipkovnicom) pauzira i pokreće.
   Uz prefers-reduced-motion i bez JS-a ostaje završni kadar. */
(function(){
  var fig=document.querySelector('.jn-player');
  if(!fig)return;
  var TOTAL=150,START=.8,END=.9933;               // 02:00 → 02:29 od 02:30
  var cycle=(parseFloat(fig.getAttribute('data-cycle'))||12)*1000;
  var btn=fig.querySelector('.cv-toggle'),grain=fig.querySelector('.cv-grain');
  var rm=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  function n(el,a){return parseFloat(el.getAttribute(a));}
  var svgs=Array.prototype.map.call(fig.querySelectorAll('svg'),function(s){
    var q=function(c){return s.querySelector(c);};
    var v={run:q('.cv-run'),scr:q('.cv-scr'),pl:q('.cv-played'),hd:q('.cv-head'),hg:q('.cv-hglow'),now:q('.cv-now'),
      glow:q('.cv-glow'),sl:q('.cv-sliver'),sg:q('.cv-sglow'),lt:q('.cv-lt'),lb:q('.cv-lb'),
      cx:n(s,'data-cx'),sMax:n(s,'data-sl'),sb:n(s,'data-sb'),lbMax:n(s,'data-lb')};
    v.x=n(v.hd,'data-x');v.w=n(v.pl,'data-w');v.hw=n(v.hd,'data-hw');v.gw=n(v.hg,'data-gw');
    return v;
  });
  var el=.7*cycle,last=null,raf=0,visible=false,paused=false,lastSec=-1,grainT=0;
  function clamp(v){return v<0?0:v>1?1:v;}
  function ease(x){return (1-Math.cos(Math.PI*Math.pow(x,.72)))/2;} // blag početak, dugo usporavanje pred kraj
  function tc(s){return '0'+Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}
  function A(e,k,val){e.setAttribute(k,val.toFixed(2));}
  // q: položaj trake; g: rast atmosfere 0–1; op: vidljivost (0 = rez u mrak); breathe: zastoj 0–1
  function render(q,g,op,breathe){
    var sec=Math.floor(q*TOTAL+.01),b=Math.sin(Math.PI*breathe);
    svgs.forEach(function(v){
      var pw=v.w*q,hx=v.x+pw-v.hw/2;
      A(v.pl,'width',pw);A(v.hd,'x',hx);A(v.hg,'x',hx-(v.gw-v.hw)/2);
      A(v.hd,'opacity',1-.35*b);A(v.hg,'opacity',.15+.45*g+.2*b);
      var sw=v.sMax*Math.pow(g,1.4)*(1+.04*b);
      A(v.sl,'width',sw);A(v.sl,'x',v.cx-sw/2);A(v.sg,'width',sw);A(v.sg,'x',v.cx-sw/2);
      A(v.glow,'opacity',.1+.8*g+.1*b);
      var h=v.lbMax*g;A(v.lt,'height',h);A(v.lb,'height',h);A(v.lb,'y',v.sb-h);
      A(v.run,'opacity',op);A(v.scr,'opacity',op);
      if(sec!==lastSec)v.now.textContent=tc(sec);
    });
    lastSec=sec;
  }
  function frame(p){
    if(p>=.9){render(START,0,0,0);return;}          // rez u mrak, oko 1,2 s
    var op=p<.05?clamp(p/.05):1;op=op*op*(3-2*op);
    var e=ease(clamp((p-.02)/.64));
    var breathe=p>.66?clamp((p-.66)/.24):0;
    render(START+(END-START)*e,Math.pow(e,2.2),op,breathe);
  }
  function still(){render(END,1,1,0);}
  function label(){
    if(!btn)return;
    btn.textContent=paused?'Pokreni':'Pauza';
    btn.setAttribute('aria-pressed',paused?'true':'false');
    btn.setAttribute('aria-label',paused?'Pokreni animaciju naslovnice':'Zaustavi animaciju naslovnice');
  }
  // Filmsko zrno: jedna mala pločica šuma, pomiče se oko 12 puta u sekundi (kao film), ne generira se ispočetka.
  if(grain){
    try{
      var c=document.createElement('canvas');c.width=c.height=180;var x=c.getContext('2d'),d=x.createImageData(180,180);
      for(var i=0;i<d.data.length;i+=4){var r=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=r;d.data[i+3]=255;}
      x.putImageData(d,0,0);grain.style.backgroundImage='url('+c.toDataURL()+')';grain.classList.add('on');
    }catch(err){grain=null;}
  }
  function tick(ts){
    raf=0;
    if(rm.matches||!visible||paused||document.hidden){last=null;return;}
    if(last!==null)el+=Math.min(ts-last,100);
    last=ts;
    frame((el%cycle)/cycle);
    if(grain&&ts-grainT>83){grainT=ts;grain.style.backgroundPosition=(Math.random()*180|0)+'px '+(Math.random()*180|0)+'px';}
    raf=requestAnimationFrame(tick);
  }
  function kick(){if(!raf)raf=requestAnimationFrame(tick);}
  function applyMode(){
    if(rm.matches){still();if(btn)btn.hidden=true;}
    else{if(btn)btn.hidden=false;label();frame((el%cycle)/cycle);kick();}
  }
  function toggle(){if(rm.matches)return;paused=!paused;last=null;label();kick();}
  if(btn)btn.addEventListener('click',toggle);
  var stage=fig.querySelector('.cv-stage');if(stage)stage.addEventListener('click',toggle); // klik ili dodir na naslovnicu
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){visible=en[en.length-1].isIntersecting;if(!visible)last=null;kick();},{threshold:.1}).observe(fig);
  }else{visible=true;}
  if(rm.addEventListener)rm.addEventListener('change',applyMode);else if(rm.addListener)rm.addListener(applyMode);
  document.addEventListener('visibilitychange',function(){last=null;if(!document.hidden)kick();});
  applyMode();
})();
