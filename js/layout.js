/* Stage layout: a fixed-size design (760x398 wide, 420x596 narrow, with a smaller bag on phones) scaled to the window by fit().
   The main button sits under the stage. On wide screens the stepper joins the Working on / Up next row. */
(function(TT){
"use strict";
var $=TT.$,s=TT.s,G=TT.geo,T=TT.T;
var wrap=$("wrap"),stage=$("stage"),wideKey=null;
function layoutFor(){return window.innerWidth>=640?{wide:true,W:760,H:398,FC:{x:330,y:136},rx:231,clock:248,label:314,chip:394,chipY:368,BAGX:470,BAGY:30,BAGW:250,BAGH:308,BS:74}:{wide:false,W:420,H:596,FC:{x:305,y:150},rx:206,clock:252,label:312,chip:362,BAGX:128,BAGY:380,BAGW:164,BAGH:202,BS:49}}
function fit(){
  var k,app=document.querySelector(".app");
  if(wideKey==="w"){app.style.maxWidth="none";var fmv=document.body.classList.contains("fm"),base=Math.min(document.querySelector(".main").clientWidth,fmv?1700:1300);k=Math.min(base/G.W,Math.max(.75,(window.innerHeight-(fmv?220:330))/G.H),fmv?1.8:1.5);app.style.maxWidth=Math.round(G.W*k)+"px"}
  else k=wrap.parentNode.clientWidth/G.W;
  var h=G.H*k;
  /* shifted 24px right so the vine and bag have equal side space */
  stage.style.transform=(wideKey==="w"?"translateX("+(24*k)+"px) ":"")+"scale("+k+")";wrap.style.width=(G.W*k)+"px";wrap.style.height=h+"px";wrap.style.margin="0 auto";stage.style.setProperty("--kfix",(1/k).toFixed(3));if(wideKey==="w")app.style.maxWidth=Math.round(G.W*k)+"px";
}
function applyLayout(){
  var l=layoutFor(),key=l.wide?"w":"p";if(key===wideKey)return;wideKey=key;
  G.W=l.W;G.H=l.H;G.FC=l.FC;G.BAGX=l.BAGX;G.BAGY=l.BAGY;G.BAGW=l.BAGW;G.BAGH=l.BAGH;G.BS=l.BS;
  stage.style.width=G.W+"px";stage.style.height=G.H+"px";
  var bb=$("bagbox");bb.style.left=G.BAGX+"px";bb.style.top=G.BAGY+"px";bb.style.width=G.BAGW+"px";bb.style.height=G.BAGH+"px";
  [["clock",l.clock],["label",l.label],["chip",l.chip]].forEach(function(p){var e=$(p[0]);e.style.left=(p[0]==="chip"&&!l.wide?l.W/2:l.rx+(p[0]==="chip"?99:0))+"px";e.style.top=p[1]+"px"});
  var ln=Math.max(2,Math.floor((l.chip-l.label-8)/19.5));$("label").style.cssText="display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;-webkit-line-clamp:"+ln+";left:"+l.rx+"px;top:"+l.label+"px";
  if(TT.mascot.on&&!s.busy)TT.mascot.el.style.transform=T(G.FC,G.FS,1);
  if(TT.focus.on&&!s.busy)TT.focus.el.style.transform=T(G.FC,G.FS,1);
  TT.bagToms.forEach(TT.posBagTom);
  $("chip").classList.toggle("cw",l.wide);if(l.wide){var ch=$("chip");ch.style.left=(l.BAGX+125)+"px";ch.style.top=l.chipY+"px"}
  var hv=document.querySelector(".harvest"),pnl=document.querySelector(".panel"),ses=document.querySelector(".session");
  if(l.wide){if(hv.parentNode!==ses)ses.insertBefore(hv,ses.firstChild)}
  else{if(hv.parentNode!==pnl)pnl.insertBefore(hv,pnl.firstChild)}
  if(TT.render)TT.render();
  document.querySelector(".app").style.maxWidth=l.wide?"1220px":"440px";
  fit();
}
TT.fit=fit;TT.applyLayout=applyLayout;
/* called from main.js once every module has loaded (a resize can fire between script files) */
TT.startLayout=function(){
applyLayout();
window.addEventListener("resize",function(){applyLayout();fit()});
/* re-fit on the next frame (avoids "ResizeObserver loop" errors) */
if(window.ResizeObserver){var roRaf=0,ro=new ResizeObserver(function(){if(roRaf)return;roRaf=requestAnimationFrame(function(){roRaf=0;fit()})});ro.observe(wrap);ro.observe(document.querySelector(".steps"));ro.observe(document.querySelector(".panel"))}
if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){window.dispatchEvent(new Event("resize"))})}
};
})(TT);
