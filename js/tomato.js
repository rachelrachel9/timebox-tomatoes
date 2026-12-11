/* Tomatoes with eyes: the layered artwork (t1 green, t2 orange, t3 red) plus code-moved pupils.
   One animation loop moves every tomato's pupils (pointer-follow, idle glances, the mascot's sweep). */
(function(TT){
"use strict";
var s=TT.s,toms=TT.toms;
/* eye positions as fractions of the artwork: x, y, eye radius, pupil radius */
var E=[{"x": 0.3437, "y": 0.6122, "r": 0.0739, "pr": 0.0437}, {"x": 0.6654, "y": 0.6673, "r": 0.0741, "pr": 0.0438}];
TT.makeTom=function(size,kind,mode){
  var el=document.createElement("div");el.className="tom";el.style.width=el.style.height=size+"px";
  var stages=kind==="ripen"?[1,2,3]:[kind],layers=[];
  stages.forEach(function(st){var im=new Image();im.src=TT.SRC["t"+st];im.alt="";im.draggable=false;el.appendChild(im);layers.push(im)});
  var pup=E.map(function(e){
    var p=document.createElement("div");p.className="pup";
    var pr=e.pr*size*1.05;p.style.width=p.style.height=(2*pr)+"px";
    p.style.left=(e.x*size-pr)+"px";p.style.top=(e.y*size-pr)+"px";el.appendChild(p);
    return {el:p,max:(e.r-e.pr)*size*0.95,x:0,y:0,vx:0,vy:0,tx:0,ty:0};
  });
  var m={el:el,size:size,layers:layers,pup:pup,mode:mode||"glance",on:true,next:2+Math.random()*8,crossUntil:0,crossNext:0,hold:0,rattle:0,
    setRipe:function(p){if(layers.length===3){layers[1].style.opacity=TT.sm(.1,.55,p);layers[2].style.opacity=TT.sm(.55,.95,p)}},
    wobble:function(a){pup.forEach(function(q){q.vx+=(Math.random()-.5)*a;q.vy+=(Math.random()-.5)*a})}};
  if(layers.length===3){layers[1].style.opacity=0;layers[2].style.opacity=0}
  toms.push(m);return m;
};
var ptr={x:0,y:0,t:-99};
window.addEventListener("pointermove",function(e){ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=performance.now()/1000},{passive:true});
/* where each tomato wants to look */
function think(m,ts){
  var r=null;
  if(ts<m.hold)return;
  if(ts<m.rattle){m.pup.forEach(function(q){q.tx=0;q.ty=.7});return}
  if(ts-ptr.t<2.2){
    r=m.el.getBoundingClientRect();
    var dx=ptr.x-(r.left+r.width/2),dy=ptr.y-(r.top+r.height/2),d=Math.sqrt(dx*dx+dy*dy)||1,k=Math.min(1,d/90);
    m.pup.forEach(function(q){q.tx=dx/d*k;q.ty=dy/d*k});return;
  }
  if(m.mode==="sweep"){
    var c=ts%14;
    if(c<3.4){var a=Math.sin(c*1.9);m.pup.forEach(function(q){q.tx=a;q.ty=.15*Math.sin(c*1.1)})}
    else if(c<4.6){m.pup[0].tx=.85;m.pup[1].tx=-.85;m.pup[0].ty=m.pup[1].ty=.35}
    else{m.pup.forEach(function(q){q.tx=0;q.ty=0})}
  }else{
    if(ts>m.next){
      if(Math.random()<.4){m.pup.forEach(function(q){q.tx=0;q.ty=0})}
      else{var ang=Math.random()*6.283,mag=.35+Math.random()*.5;
        m.pup.forEach(function(q){q.tx=Math.cos(ang)*mag;q.ty=Math.sin(ang)*mag})}
      m.next=ts+(5+Math.random()*8)*(s.phase==="focus"?2.5:1);
    }
  }
}
/* spring physics for the pupils */
var last=performance.now();
function loop(t){
  var dt=Math.min(.05,(t-last)/1000);last=t;var ts=t/1000;
  for(var i=0;i<toms.length;i++){
    var m=toms[i];if(!m.on||!m.el.isConnected)continue;
    think(m,ts);
    for(var j=0;j<m.pup.length;j++){
      var q=m.pup[j];
      if(ts<m.rattle){q.vx+=(Math.random()-.5)*9;q.vy+=(Math.random()-.5)*9;q.vx+=((q.tx-q.x)*14-q.vx*1.2)*dt;q.vy+=((q.ty-q.y)*14-q.vy*1.2)*dt}
      else{q.vx+=((q.tx-q.x)*150-q.vx*9)*dt;q.vy+=((q.ty-q.y)*150-q.vy*9)*dt}
      q.x+=q.vx*dt;q.y+=q.vy*dt;
      var d=Math.sqrt(q.x*q.x+q.y*q.y);
      if(d>1){q.x/=d;q.y/=d;var e=ts<m.rattle?-.8:-.35;q.vx*=e;q.vy*=e}
      q.el.style.transform="translate("+(q.x*q.max).toFixed(2)+"px,"+(q.y*q.max).toFixed(2)+"px)";
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})(TT);
