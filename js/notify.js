/* Browser notifications, the tab icon, and the Notifications part of Settings */
(function(TT){
"use strict";
var $=TT.$,cfg=TT.cfg;
TT.askNotify=function(){try{if(cfg.alertsOn&&"Notification"in window&&Notification.permission==="default")Notification.requestPermission().then(TT.updateNotif)}catch(e){}};
var tomIcons={},artIcons={},tabKey="b";
/* tab icon: ripens green, orange, red during a tomato (g, a, b); red the rest of the time.
   Plain image files, so it also works when the page is opened straight from disk. */
var TAB={g:"assets/img/icon-green.png",a:"assets/img/icon-orange.png",b:"assets/img/icon-red.png"};
function setTab(k){if(k===tabKey)return;tabKey=k;$("tabicon").href=TAB[k]}
TT.setTabIcon=function(k){try{setTab(k)}catch(e){}};
/* icon for notifications: the tomato art when it can be drawn, else a code-drawn tomato */
function tomatoIcon(r){r=r==null?1:r;var k=r<1?"a":"b";if(artIcons[k])return artIcons[k];if(tomIcons[k]!==undefined)return tomIcons[k]||undefined;try{var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d");x.fillStyle=r<1?"#ea6a3c":"#e5392b";x.beginPath();x.arc(64,76,46,0,6.283);x.fill();x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.ellipse(46,58,14,8,-0.5,0,6.283);x.fill();x.fillStyle="#4c9a2a";x.beginPath();x.moveTo(64,30);x.lineTo(44,42);x.lineTo(58,46);x.lineTo(48,58);x.lineTo(64,50);x.lineTo(80,58);x.lineTo(70,46);x.lineTo(84,42);x.closePath();x.fill();x.fillStyle="#3d7d22";x.fillRect(61,12,6,24);tomIcons[k]=c.toDataURL("image/png")}catch(e){tomIcons[k]=""}return tomIcons[k]||undefined}
TT.notify=function(title,body,urgent,ripe,quiet){try{if(cfg.alertsOn&&"Notification"in window&&Notification.permission==="granted"){var n=new Notification(title,{body:body,icon:tomatoIcon(ripe),tag:"timebox",renotify:true,requireInteraction:!!urgent,silent:!!quiet});n.onclick=function(){try{window.focus();n.close()}catch(e){}}}}catch(e){}};

(function(){try{[["a","t2"],["b","t3"]].forEach(function(q){var im=new Image();im.onload=function(){try{var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d"),sc=Math.min(128/im.naturalWidth,128/im.naturalHeight)*.94,w=im.naturalWidth*sc,hh=im.naturalHeight*sc;x.drawImage(im,(128-w)/2,(128-hh)/2,w,hh);artIcons[q[0]]=c.toDataURL("image/png")}catch(e){}};im.src=TT.SRC[q[1]]})}catch(e){}})();
/* Settings: "Desktop alerts" turns all notifications on or off; the two-minute warning is one of them */
TT.updateNotif=function(){
  var has="Notification" in window,p=has?Notification.permission:"denied",ok=has&&p!=="denied";
  var da=$("alerts"),w2=$("warn2"),t=$("notif");
  da.disabled=!ok;da.checked=ok&&cfg.alertsOn;
  w2.disabled=!(ok&&cfg.alertsOn);w2.checked=ok&&cfg.alertsOn&&cfg.warnOn;
  $("notiftest").style.display="";
  if(!has)t.textContent="This browser can't show desktop alerts.";
  else if(p==="denied")t.textContent="Desktop alerts are blocked. Allow them for this site in your browser settings.";
  else t.textContent="";
  t.parentNode.style.display=t.textContent?"":"none";
};
$("notiftest").addEventListener("click",function(){
  var go=function(){TT.notify("Test tomato","If you can see this, notifications work.")};
  if(!("Notification" in window)){$("notif").textContent="Your browser can't show notifications.";return}
  if(Notification.permission==="granted"){go();return}
  var blocked=function(){$("notif").textContent="Notifications are blocked. Allow them for this site in your browser settings."};
  $("notif").textContent="Checking... look for a permission popup from your browser.";
  var tm=setTimeout(blocked,1500);
  try{Notification.requestPermission().then(function(){clearTimeout(tm);TT.updateNotif();if(Notification.permission==="granted")go();else blocked()})}catch(e){clearTimeout(tm);blocked()}
});
})(TT);
