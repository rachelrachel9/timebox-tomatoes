/* Timebox Tomatoes: shared namespace, settings, state and small helpers.
   Plain scripts (not ES modules) so the page also works when opened straight from disk. */
var TT=window.TT={};
(function(TT){
"use strict";
TT.$=function(i){return document.getElementById(i)};
TT.MIN=60000;
/* window.__off lets tests and the console shift the clock */
TT.now=function(){return Date.now()+(window.__off||0)};
/* user settings (Settings panel) */
TT.cfg={FOCUS:25,SHORT:5,GMIN:1,GMAX:6,soundOn:true,chime:"bell",warnOn:true,alertsOn:true,demoOn:false};
/* session state: phase is ready / focus / break */
TT.s={phase:"ready",endAt:0,total:0,setDone:0,totalDone:0,isLong:false,nudge:"",goal:4,goalMsg:"",hideSlot:null,slot:null,busy:false,paused:false,left:0};
/* stage geometry in design pixels; layout.js switches the wide and narrow values */
TT.geo={W:420,H:700,FC:{x:305,y:150},FS:190,BAGX:60,BAGY:392,BAGW:250,BAGH:308,BS:74,VINE_W:190,VINE_X:18,VS:78};
TT.SRC={t1:"assets/img/tomato-green.webp",t2:"assets/img/tomato-orange.webp",t3:"assets/img/tomato-red.webp"};
TT.toms=[]; /* every tomato with eyes; tomato.js animates them */
TT.sm=function(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
TT.mmss=function(ms){var t=Math.max(0,Math.ceil(ms/TT.MIN*60)),m=Math.floor(t/60),x=t%60;return (m<10?"0":"")+m+":"+(x<10?"0":"")+x};
/* CSS transform that centers a tomato of `size` on point c */
TT.T=function(c,size,sc,r,sx,sy){return "translate("+(c.x-size/2)+"px,"+(c.y-size/2)+"px) rotate("+(r||0)+"deg) scale("+((sx||1)*sc)+","+((sy||1)*sc)+")"};
TT.anim=function(el,frames,opt){var a=el.animate(frames,opt);return a.finished.catch(function(){})};
})(TT);
