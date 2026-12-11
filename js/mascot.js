/* The big tomato in the middle (mascot) and the focus tomato that ripens,
   with the reusable animations: popIn, popOut, shake, rattle, gulp, and the break sunglasses. */
(function(TT){
"use strict";
var G=TT.geo,T=TT.T,anim=TT.anim,stage=TT.$("stage");
var mascot=TT.mascot=TT.makeTom(G.FS,3,"sweep");mascot.el.classList.add("mascot");mascot.el.style.transform=T(G.FC,G.FS,1);stage.appendChild(mascot.el);
var focus=TT.focus=TT.makeTom(G.FS,"ripen","glance");focus.el.classList.add("focus");focus.el.style.display="none";focus.on=false;stage.appendChild(focus.el);

TT.popIn=function(m){
  var FC=G.FC,FS=G.FS;
  m.el.style.display="";m.on=true;
  return anim(m.el,[{transform:T(FC,FS,.1,-20)},{transform:T(FC,FS,1.12,6),offset:.6},{transform:T(FC,FS,.96,-2),offset:.8},{transform:T(FC,FS,1,0)}],{duration:520,easing:"ease-out"}).then(function(){m.el.style.transform=T(FC,FS,1,0)});
};
TT.popOut=function(m){
  var FC=G.FC,FS=G.FS;
  return anim(m.el,[{transform:T(FC,FS,1,0)},{transform:T(FC,FS,1.1,-6,.92,1.08),offset:.3},{transform:T(FC,FS,0,25)}],{duration:380,easing:"ease-in"}).then(function(){m.el.style.display="none";m.on=false});
};
TT.shake=function(m,amp){
  m.wobble(amp||4);
  m.el.animate([{rotate:"0deg"},{rotate:"-5deg"},{rotate:"5deg"},{rotate:"-3deg"},{rotate:"0deg"}],{duration:480,easing:"ease-in-out"});
};
TT.rattle=function(m,sec){
  m.rattle=performance.now()/1000+sec;
  var fr=[],n=12;for(var i=0;i<=n;i++)fr.push({rotate:(i%2?7:-7)*(1-i/(n+2))+"deg"});
  m.el.animate(fr,{duration:sec*1000,easing:"linear"});
};
TT.gulp=function(m){
  TT.sfx("gulp");
  m.hold=performance.now()/1000+1.3;
  m.pup.forEach(function(q){q.tx=0;q.ty=.55;q.vy+=2});
  m.el.animate([{scale:"1"},{scale:"1.07 1.1",offset:.3},{scale:"1.02 .9",offset:.6},{scale:"1"}],{duration:700,easing:"ease-in-out"});
  var d=document.createElement("div");d.className="sweat";d.style.left="70%";d.style.top="12%";m.el.appendChild(d);
  d.animate([{opacity:0,translate:"0 0"},{opacity:1,translate:"0 8px",offset:.2},{opacity:1,translate:"0 70px",offset:.8},{opacity:0,translate:"0 90px"}],{duration:1200,easing:"ease-in"}).finished.then(function(){d.remove()},function(){d.remove()});
};

/* break: code-drawn sunglasses slide down and the mascot bobs */
var shadesEl=null,bobAnim=null;
function shadesSVG(){
  return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none">'
   +'<defs><linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2f33"/><stop offset="1" stop-color="#120c0e"/></linearGradient></defs>'
   +'<g transform="rotate(9.7 50.5 63.9)">'
   +'<path d="M17 60 L24 62 M77 62 L84 60" stroke="#120c0e" stroke-width="2.2" stroke-linecap="round" fill="none"/>'
   +'<path d="M43 62 Q50.5 58.5 58 62" stroke="#120c0e" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
   +'<rect x="23.5" y="56" width="21.5" height="15.5" rx="6.5" fill="url(#lens)"/>'
   +'<rect x="56" y="56" width="21.5" height="15.5" rx="6.5" fill="url(#lens)"/>'
   +'<path d="M28 60.5 L33.5 60.5 L28.5 66 Z M60.5 60.5 L66 60.5 L61 66 Z" fill="#fff" opacity=".28"/>'
   +'</g></svg>';
}
TT.shadesOn=function(){
  if(shadesEl)return Promise.resolve();
  shadesEl=document.createElement("div");shadesEl.style.cssText="position:absolute;inset:0;pointer-events:none";shadesEl.innerHTML=shadesSVG();
  mascot.el.appendChild(shadesEl);mascot.pup.forEach(function(q){q.el.style.display="none"});
  mascot.mode="glance";
  var p=anim(shadesEl,[{transform:"translateY(-55%)",opacity:0},{transform:"translateY(4%)",opacity:1,offset:.55},{transform:"translateY(-3%)",offset:.75},{transform:"translateY(0)",opacity:1}],{duration:650,easing:"ease-out"});
  bobAnim=mascot.el.animate([{rotate:"-2.5deg"},{rotate:"2.5deg"},{rotate:"-2.5deg"}],{duration:4200,iterations:Infinity,easing:"ease-in-out"});
  return p;
};
TT.shadesOff=function(){
  if(!shadesEl)return Promise.resolve();
  var el=shadesEl;shadesEl=null;if(bobAnim){bobAnim.cancel();bobAnim=null}
  return anim(el,[{transform:"translateY(0)",opacity:1},{transform:"translateY(-60%)",opacity:0}],{duration:320,easing:"ease-in"}).then(function(){
    el.remove();mascot.pup.forEach(function(q){q.el.style.display=""});
  });
};
})(TT);
