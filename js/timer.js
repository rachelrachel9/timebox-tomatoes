/* The timer: focus and break phases, the ticking (in a Web Worker so background tabs keep time),
   what the stage says (render/paint), and the controls. */
(function(TT){
"use strict";
var $=TT.$,s=TT.s,cfg=TT.cfg,G=TT.geo,MIN=TT.MIN,now=TT.now,mmss=TT.mmss;
var NUDGES=["Stretch like a cat.","Water. Actual water.","Look at something far away.","Roll your shoulders.","Walk to a window.","Doomscrolling is not a break.","Stand up, shake out your hands."];
var GOAL_MSGS=["The basket is full. Gnomes are proud.","Goal tomatoes: done. Go be a person.","Plot twist: you finished the vine.","Future you says thank you."];
var GREETS=["Oh, hey! You're back.","Ready when you are.","Shall we ripen another?"];
var pick=function(a){return a[Math.floor(Math.random()*a.length)]};

/* ---------- ticker ---------- */
var worker=null,fallback=null;
function startTicker(){
  if(worker||fallback)return;
  try{
    var url=URL.createObjectURL(new Blob(["setInterval(function(){postMessage(1)},500)"],{type:"text/javascript"}));
    worker=new Worker(url);worker.onmessage=onTick;
  }catch(e){fallback=setInterval(onTick,500)}
}
document.addEventListener("visibilitychange",onTick);

/* ---------- welcome-back line after a break ---------- */
var greetT=null,lastGreet=-1;
function greetNow(){
  var i;do{i=Math.floor(Math.random()*GREETS.length)}while(i===lastGreet);lastGreet=i;s.greet=GREETS[i];
  var begin=function(){clearTimeout(greetT);greetT=setTimeout(greetEnd,7000)};
  if(document.hidden){var f=function(){if(!document.hidden){document.removeEventListener("visibilitychange",f);begin()}};document.addEventListener("visibilitychange",f)}else begin();
}
function greetEnd(){
  if(!s.greet||s.phase!=="ready")return;
  var l=$("label");l.style.transition="opacity .35s";l.style.opacity=0;
  setTimeout(function(){s.greet="";render();l.style.opacity=1},380);
}

/* ---------- flow ---------- */
function nowText(){return $("now").value.trim()}
var thresholds={}; /* once-per-session events: a gulp, b shake, w two-minute heads-up */
function startFocus(){
  if(s.busy||s.phase==="focus")return;
  s.greet="";clearTimeout(greetT);
  TT.unlockAudio();TT.askNotify();startTicker();
  var slot=s.totalDone<s.goal?s.totalDone:null;
  s.phase="focus";s.total=cfg.FOCUS*MIN;s.endAt=now()+s.total;s.slot=slot;s.hideSlot=slot;s.goalMsg="";thresholds={};
  s.busy=true;TT.renderVine();render();paint(s.total);
  TT.popOut(TT.mascot);
  setTimeout(function(){TT.pluckIn(slot).then(function(){s.busy=false})},160);
}
/* Abandon: the tomato goes back on the vine */
function putBack(){
  if(s.phase!=="focus"||s.busy)return;
  s.paused=false;s.busy=true;var slot=s.slot;s.phase="ready";render();
  TT.flyBack(slot).then(function(){
    TT.focus.el.style.display="none";TT.focus.on=false;s.hideSlot=null;TT.renderVine();
    TT.popIn(TT.mascot).then(function(){s.busy=false});
  });
  document.title="Timebox Tomatoes";
}
function complete(){
  var focus=TT.focus;
  if(s.phase==="focus"){
    s.setDone++;s.totalDone++;
    var idx=s.totalDone-1,hit=(s.totalDone>=s.goal);
    if(hit)s.goalMsg=pick(GOAL_MSGS);
    s.isLong=false;
    s.nudge=pick(NUDGES);
    var len=cfg.SHORT*MIN;
    if(hit){s.phase="ready";s.isLong=false;s.setDone=0;s.busy=true;document.title="Timebox Tomatoes"}
    else{s.phase="break";s.total=len;s.endAt=now()+len;s.busy=true}
    TT.sfx("rattle",1.3);setTimeout(function(){TT.sfx("chime",hit?2:1)},1250);
    TT.notify(hit?"Vine complete":"Tomato done",hit?"Go take a longer break!":"Break. "+s.nudge,true);
    focus.setRipe(1);render();if(!hit)paint(len);
    TT.dropAfterRattle(idx).then(function(){
      TT.sfx("plop");
      var m=TT.addBagTom(idx);m.el.animate([{scale:"1 .9"},{scale:"1.05 1.05"},{scale:"1 1"}],{duration:260});
      focus.el.style.display="none";focus.on=false;focus.el.style.zIndex=3;
      s.hideSlot=null;TT.renderVine();TT.jiggleBag();if(hit)setTimeout(TT.celebrate,350);
      TT.popIn(TT.mascot).then(function(){if(!hit)TT.shadesOn();s.busy=false});
    });
  }else if(s.phase==="break"){
    TT.sfx("chime",1);
    TT.notify("Break over","Ready for the next tomato?");
    var nx=$("next").value.trim();if(nx){$("now").value=nx;$("next").value=""}
    s.phase="ready";s.isLong=false;s.goalMsg="";greetNow();render();
    document.title="Timebox Tomatoes";
    TT.shadesOff().then(function(){TT.shake(TT.mascot,6)});
  }
}
function pauseToggle(){
  if(s.phase!=="focus")return;
  if(!s.paused){s.left=s.endAt-now();s.paused=true;document.title="Paused";}
  else{s.endAt=now()+s.left;s.paused=false;}
  render();
}
function onTick(){
  if(s.phase==="ready"||s.paused)return;
  var left=s.endAt-now();
  if(left<=0){complete();return}
  paint(left);
}
/* every tick: clock, ripeness, the one-off moments, tab title */
function paint(left){
  var focus=TT.focus;
  $("clock").textContent=mmss(left);
  if(!dragging)$("scrubber").value=Math.round((1-left/s.total)*1000);
  var p=1-left/s.total;
  if(s.phase==="focus"){
    focus.setRipe(Math.max(0,Math.min(1,p)));
    if(cfg.warnOn&&left<=2*MIN&&left>0&&s.total>2*MIN&&!s.paused&&!thresholds.w){thresholds.w=1;TT.notify("Almost ripe!","Two minutes to go.",false,.8,true)}
    if(!s.busy){
      if(p>.5&&!thresholds.a){thresholds.a=1;TT.gulp(focus)}
      if(p>.95&&!thresholds.b){thresholds.b=1;TT.shake(focus,6)}
    }
    TT.setTabIcon(p<.33?"g":p<.75?"a":"b");
    document.title=mmss(left)+" focus";
  }else if(s.phase==="break"){
    document.title="☕ "+mmss(left)+" break";
  }
}

/* ---------- render: everything that changes with the phase ---------- */
var notesOpen=true,lastPhase="ready";
function render(){
  if(lastPhase!==s.phase){lastPhase=s.phase;notesOpen=s.phase==="ready"}
  document.body.classList.toggle("fm",!notesOpen);$("notesbtn").textContent=notesOpen?"Focus view":"Show all";
  var main=$("main"),clock=$("clock"),label=$("label"),chip=$("chip");
  var left=Math.max(0,s.goal-s.totalDone);
  if(s.phase==="ready"){
    main.textContent=left>0?(s.totalDone===0?"Pick your first tomato":left===1?"Pick your last tomato":"Pick your next tomato"):"All tomatoes picked";main.className=left>0?"go":"go alt";main.disabled=left===0;
    var t=nowText();
    if(left===0&&s.totalDone>0){clock.textContent="Done!";label.textContent="Vine complete.\nGo take a longer break!"}
    else{clock.textContent=cfg.FOCUS+":00";label.textContent=s.greet?s.greet:(t?"Ready: "+t:"Ready when you are")}
  }else if(s.phase==="focus"){
    main.disabled=false;
    main.textContent=s.paused?"Resume":"Pause";main.className="go alt";
    var w=nowText();label.textContent=s.paused?"Paused. The tomato is waiting.":(w?"Ripening: "+w:"Ripening. One thing only.");
  }else{
    main.disabled=false;main.textContent="Skip break";main.className="go alt";
    var nx=$("next").value.trim();if(nx.length>34)nx=nx.slice(0,32).trim()+"…";
    label.textContent=s.goalMsg?"All tomatoes picked.\n"+s.goalMsg+(nx?" Next: "+nx:""):"Break time."+"\n"+s.nudge+(nx?" Next: "+nx:"");
  }
  $("newday").classList.toggle("done",s.totalDone>0&&left===0);
  $("newday").disabled=s.phase==="focus";
  if(s.phase!=="focus")TT.setTabIcon("b");
  $("abandon").style.visibility=s.phase==="focus"?"visible":"hidden";
  TT.mascot.mode=s.phase==="ready"?"sweep":"glance";
  clock.classList.toggle("paused",s.paused&&s.phase==="focus");
  $("scrub").style.display=(cfg.demoOn&&(s.phase==="focus"||s.phase==="break"))?"":"none";
  /* wide: two lines under the bag; narrow: one line */
  var cw=chip.classList.contains("cw");
  chip.textContent=s.phase==="focus"?s.totalDone+" in the bag, 1 ripening"+(cw?"\n":", ")+Math.max(0,left-1)+" left on the vine":s.totalDone+" in the bag"+(cw?"\n":", ")+left+" left on the vine";
  $("gn").textContent=s.goal;
  $("gm").disabled=s.goal<=Math.max(cfg.GMIN,s.totalDone)||s.phase==="focus";$("gp").disabled=s.goal>=cfg.GMAX||s.phase==="focus";
  announce(left);
}
TT.render=render;
/* screen readers: say the clock and label once when the phase changes, not every second */
var srKey="";
function announce(left){
  var k=s.phase+(s.paused?"-paused":"")+(left===0?"-done":"");
  if(k===srKey)return;var first=!srKey;srKey=k;if(first)return;
  var c=$("clock").textContent,l=$("label").textContent.replace(/\n/g," ");
  $("sr").textContent=(s.phase==="ready"&&left>0)?l:c+(/[.!?]$/.test(c)?" ":". ")+l;
}

/* ---------- controls ---------- */
$("notesbtn").addEventListener("click",function(){notesOpen=!notesOpen;render()});
$("main").addEventListener("click",function(){
  if(s.phase==="ready"){if(s.goal>s.totalDone)startFocus()}
  else if(s.phase==="focus")pauseToggle();
  else if(s.phase==="break"){s.endAt=now();onTick()}
});
$("abandon").addEventListener("click",putBack);
$("gm").addEventListener("click",function(){if(s.goal>Math.max(cfg.GMIN,s.totalDone)){s.goal--;TT.renderVine();render()}});
$("gp").addEventListener("click",function(){if(s.goal<cfg.GMAX){s.goal++;TT.renderVine();render()}});
$("now").addEventListener("input",render);$("next").addEventListener("input",render);
$("newday").addEventListener("click",function(){
  if(s.phase==="focus")return;
  s.totalDone=0;s.setDone=0;s.goalMsg="";
  TT.emptyBag();
  TT.renderVine();render();
});
/* Settings */
$("snd").addEventListener("change",function(){cfg.soundOn=$("snd").checked});
$("warn2").addEventListener("change",function(){cfg.warnOn=$("warn2").checked;if(cfg.warnOn)TT.askNotify()});
$("alerts").addEventListener("change",function(){cfg.alertsOn=$("alerts").checked;TT.askNotify();TT.updateNotif()});
$("focussel").addEventListener("change",function(){cfg.FOCUS=+$("focussel").value;$("sfocus").textContent=cfg.FOCUS;if(s.phase==="ready")render()});
$("breaksel").addEventListener("change",function(){cfg.SHORT=+$("breaksel").value;$("sshort").textContent=cfg.SHORT});
$("chime").addEventListener("change",function(){cfg.chime=$("chime").value;TT.unlockAudio();TT.sfx("chime",1)});
/* Try it fast (demo mode): a slider to drag through a session, so visitors can see the whole cycle quickly */
$("demo").addEventListener("click",function(){cfg.demoOn=!cfg.demoOn;$("demo").textContent=cfg.demoOn?"Try it fast":"Try it fast";$("demo").classList.toggle("on",cfg.demoOn);$("railDemo").classList.toggle("on",cfg.demoOn);render()});
var dragging=false;
$("scrubber").addEventListener("pointerdown",function(){dragging=true});
window.addEventListener("pointerup",function(){dragging=false});
$("scrubber").addEventListener("input",function(){
  if(s.phase==="ready")return;
  var v=$("scrubber").value/1000,left=s.total*(1-v);
  if(v>=.995){s.paused=false;s.endAt=now();onTick();return}
  if(s.paused)s.left=left;else s.endAt=now()+left;
  if(s.phase==="focus"){if(v<.5)thresholds.a=0;if(v<.95)thresholds.b=0;if(left>2*MIN)thresholds.w=0}
  paint(left);
});
})(TT);
