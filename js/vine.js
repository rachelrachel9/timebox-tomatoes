/* The vine (tomatoes waiting to be picked) and the produce bag (tomatoes done),
   plus the moves between them: pluck from the vine, drop into the bag, fly back, confetti. */
(function(TT){
"use strict";
var $=TT.$,s=TT.s,G=TT.geo,T=TT.T,anim=TT.anim;
var stage=$("stage");
/* branch tips as fractions of the vine image (300x564), top to bottom */
var TIPS=[[.183,.168],[.653,.265],[.167,.422],[.667,.535],[.19,.67],[.663,.762]];
var VR=G.VINE_W*564/300; $("vine").style.height=VR+"px";
function slotCenter(i){var t=TIPS[i];return {x:G.VINE_X+t[0]*G.VINE_W,y:t[1]*VR+G.VS*.36}}
/* where bagged tomatoes sit, as fractions of the bag */
var BSLOTS=[[.4,.8],[.62,.8],[.5,.68],[.33,.62],[.68,.62],[.5,.54]];
function bagCenter(i){var b=BSLOTS[i%BSLOTS.length];return {x:G.BAGX+b[0]*G.BAGW,y:G.BAGY+b[1]*G.BAGH}}

var vineToms=TIPS.map(function(_,i){
  var m=TT.makeTom(G.VS,1,"glance"),c=slotCenter(i);
  var holder=document.createElement("div");holder.className="vt";
  holder.style.left=(c.x-G.VS/2)+"px";holder.style.top=(c.y-G.VS/2)+"px";holder.style.width=holder.style.height=G.VS+"px";
  holder.style.animationDelay=(-i*.9)+"s";holder.style.animationDuration=(4+i*.35)+"s";
  m.el.style.position="absolute";m.el.style.left=0;m.el.style.top=0;
  holder.appendChild(m.el);stage.insertBefore(holder,$("bagbox"));m.holder=holder;return m;
});
var bagToms=TT.bagToms=[];

TT.renderVine=function(){
  vineToms.forEach(function(m,i){
    var show=i<s.goal&&i>=s.totalDone&&i!==s.hideSlot;
    m.holder.style.display=show?"":"none";m.on=show;
  });
};
/* bag tomatoes keep the size they were made at, so scale them if the layout changed the bag size */
TT.posBagTom=function(m){var c=bagCenter(m.idx),k=G.BS/m.size;m.el.style.transform="translate("+(c.x-G.BAGX-m.size/2+m.jx)+"px,"+(c.y-G.BAGY-m.size/2)+"px) rotate("+m.rot+"deg) scale("+k+")"};
TT.addBagTom=function(i){
  var m=TT.makeTom(G.BS,3,"glance");
  m.idx=i;m.jx=(i>=BSLOTS.length)?(Math.random()-.5)*16:0;m.rot=(Math.random()-.5)*14;
  TT.posBagTom(m);
  $("bagtoms").appendChild(m.el);bagToms.push(m);return m;
};
TT.emptyBag=function(){
  bagToms.forEach(function(m){m.el.remove();var i=TT.toms.indexOf(m);if(i>=0)TT.toms.splice(i,1)});bagToms.length=0;
};

/* the focus tomato: vine -> center, center -> bag, center -> back to the vine */
TT.pluckIn=function(slot){
  var focus=TT.focus,FC=G.FC,FS=G.FS;
  var from=slot!=null?slotCenter(slot):{x:FC.x,y:-110},s0=slot!=null?G.VS/FS:.5;
  focus.setRipe(0);focus.el.style.display="";focus.on=true;focus.el.style.zIndex=3;
  var f=[{transform:T(from,FS,s0,-8)},{transform:T({x:from.x+6,y:from.y-18},FS,s0*1.2,6),offset:.16},{transform:T({x:FC.x-8,y:FC.y+14},FS,1.08,-4,.95,1.06),offset:.78},{transform:T(FC,FS,1,0)}];
  return anim(focus.el,f,{duration:900,easing:"cubic-bezier(.3,.7,.3,1)"}).then(function(){focus.el.style.transform=T(FC,FS,1,0)});
};
function dropToBag(idx){
  var focus=TT.focus,FC=G.FC,FS=G.FS;
  var c=bagCenter(idx),sc=G.BS/FS;
  focus.el.style.zIndex=3;
  setTimeout(function(){focus.el.style.zIndex=1;},640);
  var f=[
    {transform:T(FC,FS,1,0)},
    {transform:T({x:FC.x,y:FC.y-26},FS,1.06,0,.92,1.1),offset:.16},
    {transform:T({x:(FC.x+c.x)/2,y:Math.max(10,G.BAGY-70)},FS,.62,-12),offset:.5},
    {transform:T({x:c.x,y:G.BAGY-6},FS,sc*1.05,6),offset:.72},
    {transform:T({x:c.x,y:c.y},FS,sc,0,1.18,.82),offset:.9},
    {transform:T(c,FS,sc,0,1,1)}];
  return anim(focus.el,f,{duration:1150,easing:"cubic-bezier(.45,.05,.4,1)"});
}
TT.dropAfterRattle=function(idx){TT.rattle(TT.focus,1.3);return new Promise(function(r){setTimeout(r,1350)}).then(function(){return dropToBag(idx)})};
TT.flyBack=function(slot){
  var focus=TT.focus,FC=G.FC,FS=G.FS;
  var to=slot!=null?slotCenter(slot):{x:FC.x,y:-110},s0=slot!=null?G.VS/FS:.5;
  return anim(focus.el,[{transform:T(FC,FS,focus.el.dataset.s||1,0)},{transform:T({x:FC.x-20,y:FC.y-30},FS,1.05,-8),offset:.25},{transform:T(to,FS,s0,6)}],{duration:640,easing:"ease-in-out"});
};

/* the bag */
var CONF_SP="assets/img/confetti-sparkle.webp",CONF_TOM=["assets/img/confetti-tomato-1.webp","assets/img/confetti-tomato-2.webp","assets/img/confetti-tomato-3.webp"];
TT.celebrate=function(){
  var bb=$("bagbox"),cx=bb.offsetLeft+bb.offsetWidth/2,cy=bb.offsetTop+40;
  bb.animate([{rotate:"0deg",scale:"1"},{rotate:"-9deg",scale:"1.06"},{rotate:"8deg",scale:"1.08"},{rotate:"-7deg",scale:"1.06"},{rotate:"5deg",scale:"1.04"},{rotate:"-3deg"},{rotate:"0deg",scale:"1"}],{duration:2600,easing:"ease-out"});
  for(var i=0;i<26;i++){
    var tom=i%3===0,d=document.createElement("img"),sz=tom?20+Math.random()*8:16+Math.random()*16,ang=-Math.PI/2+(Math.random()-.5)*2.2,r=90+Math.random()*130,spin=(Math.random()-.5)*540;
    d.src=tom?CONF_TOM[i%9/3|0]:CONF_SP;d.alt="";
    d.style.cssText="position:absolute;z-index:6;pointer-events:none;height:"+sz+"px;width:auto;left:"+(cx-sz/2)+"px;top:"+cy+"px";
    bb.parentNode.appendChild(d);
    (function(d,dx,dy,spin){d.animate([{transform:"translate(0,0) rotate(0deg) scale(.4)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) rotate("+spin/2+"deg) scale(1)",opacity:1,offset:.35},{transform:"translate("+dx*1.1+"px,"+(dy+50)+"px) rotate("+spin*.75+"deg) scale(1)",opacity:1,offset:.75},{transform:"translate("+dx*1.2+"px,"+(dy+120)+"px) rotate("+spin+"deg) scale(.9)",opacity:0}],{duration:4000+Math.random()*800,easing:"ease-out"}).onfinish=function(){d.remove()};})(d,Math.cos(ang)*r,Math.sin(ang)*r,spin);
  }
};
TT.jiggleBag=function(){
  $("bagbox").animate([{rotate:"0deg"},{rotate:"-3deg"},{rotate:"2.4deg"},{rotate:"-1.2deg"},{rotate:"0deg"}],{duration:700,easing:"ease-out"});
  bagToms.forEach(function(m){m.wobble(5)});
};
})(TT);
