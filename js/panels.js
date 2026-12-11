/* Menu rail and note panels (How it works, Settings, Share, Good to know),
   Focus view's slide-in menu, and the Share / Feedback buttons. */
/* ---------- rail and panels (Demo and Focus view click the hidden #demo and #notesbtn) ---------- */
(function(){
  var $=function(i){return document.getElementById(i)};
  var rail=document.querySelector(".rail"); if(!rail) return;
  var drawers=["steps","settings","share","about"],current=null;
  function setOpen(name){
    current=name;
    drawers.forEach(function(d){
      var el=$("dr-"+d),on=(d===name); if(el) el.classList.toggle("open",on);
      var rb=rail.querySelector('[data-act="'+d+'"]'); if(rb){rb.classList.toggle("on",on);rb.setAttribute("aria-expanded",on)}
    });
  }
  function toggle(name){setOpen(current===name?null:name)}
  var opener=null;
  function closeAndReturn(){var d=current&&$("dr-"+current),back=d&&d.contains(document.activeElement)?opener:null;setOpen(null);if(back)back.focus()}
  var acts={
    steps:function(){toggle("steps")}, settings:function(){toggle("settings")},
    share:function(){toggle("share")}, about:function(){toggle("about")},
    demo:function(){$("demo").click()}, focus:function(){$("notesbtn").click()}
  };
  rail.addEventListener("click",function(e){
    var b=e.target.closest("button[data-act]"); if(b&&acts[b.getAttribute("data-act")]) acts[b.getAttribute("data-act")]();
    /* opened from the keyboard: move focus into the panel so Tab continues there */
    if(b&&e.detail===0&&current===b.getAttribute("data-act")){var d=$("dr-"+current);opener=b;d.setAttribute("tabindex","-1");d.focus()}
  });
  document.querySelectorAll(".drawer .dclose,.drawer .dgot").forEach(function(b){b.addEventListener("click",closeAndReturn)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&current)closeAndReturn()});
  document.addEventListener("mousedown",function(e){
    if(current&&!e.target.closest(".drawer")&&!e.target.closest(".rail")) setOpen(null);
  });
  /* mirror the labels / on-state that the original Demo and Focus buttons set for themselves */
  function sync(){
    var d=$("demo"),n=$("notesbtn"),rd=$("railDemo"),rf=$("railFocus");
    if(d&&rd){var on=d.classList.contains("on");rd.querySelector(".lbl").textContent=on?"Try it fast":"Try it fast";rd.classList.toggle("on",on);rd.setAttribute("aria-pressed",on)}
    if(n&&rf){rf.querySelector(".lbl").textContent=n.textContent}
  }
  var mo=new MutationObserver(sync);
  ["demo","notesbtn"].forEach(function(id){var el=$(id);if(el)mo.observe(el,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["class"]})});
  sync();
  /* Focus view: close any open panel, and re-run the page's own resize handler so the stage re-fits */
  var wasFm=document.body.classList.contains("fm");
  new MutationObserver(function(){
    var fm=document.body.classList.contains("fm");
    if(fm&&!wasFm) setOpen(null);
    wasFm=fm;
    window.dispatchEvent(new Event("resize"));
  }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  /* How it works opens when the page loads on wider screens (nothing is saved between visits, so it can't remember).
     Not on phones, where the panel would cover most of the screen; it is one tap away in the bottom menu. */
  setTimeout(function(){ if(!document.body.classList.contains("fm")&&window.innerWidth>=720) setOpen("steps") },350);
})();

/* ---------- Focus view: reveal the rail while the pointer (or keyboard focus) is at the left edge ---------- */
(function(){
  var zone=document.querySelector(".railzone"),rail=document.querySelector(".rail");
  if(!zone||!rail) return;
  var t=0,b=document.body;
  function panelOpen(){return !!document.querySelector(".drawer.open")}
  function peek(on){clearTimeout(t);if(on){if(!b.classList.contains("peek"))b.classList.add("peek")}else{t=setTimeout(function(){if(!panelOpen())b.classList.remove("peek")},350)}}
  var closed=new MutationObserver(function(){if(b.classList.contains("peek")&&!panelOpen()&&!rail.matches(":hover")&&!rail.contains(document.activeElement))peek(false)});
  document.querySelectorAll(".drawer").forEach(function(d){closed.observe(d,{attributes:true,attributeFilter:["class"]})});
  zone.addEventListener("mouseenter",function(){peek(true)});
  rail.addEventListener("mouseenter",function(){peek(true)});
  zone.addEventListener("mouseleave",function(){peek(false)});
  rail.addEventListener("mouseleave",function(){peek(false)});
  zone.addEventListener("focus",function(){peek(true)});
  zone.addEventListener("blur",function(e){if(!rail.contains(e.relatedTarget))peek(false)});
  rail.addEventListener("focusin",function(){peek(true)});
  rail.addEventListener("focusout",function(e){if(!rail.contains(e.relatedTarget))peek(false)});
  new MutationObserver(function(){if(!b.classList.contains("fm")&&b.classList.contains("peek")){clearTimeout(t);b.classList.remove("peek")}}).observe(b,{attributes:true,attributeFilter:["class"]});
})();

/* share + feedback */
(function(){
"use strict";
var $=TT.$;
/* Share copies the address this page is served from, so it works on any host.
   Opened as a local file, it falls back to the public GitHub Pages address. */
var SHARE_URL=/^https?:$/.test(location.protocol)?location.origin+location.pathname.replace(/index\.html$/,""):"https://rachelrachel9.github.io/timebox-tomatoes/";
$("fbbtn").addEventListener("click",function(){var o=document.createElement("div");o.style.cssText="position:fixed;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;background:rgba(59,42,38,.25);z-index:99";var c=document.createElement("div");c.style.cssText="background:#dde4ea;color:#3b2a26;border-radius:14px;padding:22px 34px;box-shadow:0 12px 30px rgba(120,60,30,.3);font-family:inherit;font-weight:800;font-size:22px;text-align:center";c.textContent="Text me!";o.appendChild(c);var t;function x(){clearTimeout(t);if(o.parentNode)o.parentNode.removeChild(o);document.removeEventListener("keydown",k)}function k(e){if(e.key==="Escape")x()}o.addEventListener("click",x);document.addEventListener("keydown",k);document.body.appendChild(o);t=setTimeout(x,3500)});
$("sharebtn").addEventListener("click",function(){
  var b=$("sharebtn");function done(ok){var o=b.textContent;b.textContent=ok?"Link copied!":"Copy failed";setTimeout(function(){b.textContent="Share with a friend"},1800)}
  function fallback(){try{var ta=document.createElement("textarea");ta.value=SHARE_URL;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();var ok=document.execCommand("copy");ta.remove();done(ok)}catch(e){done(false)}}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(SHARE_URL).then(function(){done(true)},fallback)}else fallback();
});
})();
