/* Sound effects and chimes (Web Audio, no files) */
(function(TT){
"use strict";
var cfg=TT.cfg,actx=null;
TT.unlockAudio=function(){try{var C=window.AudioContext||window.webkitAudioContext;if(!actx&&C)actx=new C();if(actx&&actx.state==="suspended")actx.resume()}catch(e){}};
function tone(f,t0,dur,vol,type,f2){
  var o=actx.createOscillator(),g=actx.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t0);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  o.connect(g);g.connect(actx.destination);o.start(t0);o.stop(t0+dur+.05);
}
function noiseBurst(t0,dur,vol,freq){
  var n=Math.floor(actx.sampleRate*dur),buf=actx.createBuffer(1,n,actx.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  var src=actx.createBufferSource();src.buffer=buf;
  var f=actx.createBiquadFilter();f.type="bandpass";f.frequency.value=freq;f.Q.value=1.2;
  var g=actx.createGain();g.gain.value=vol;src.connect(f);f.connect(g);g.connect(actx.destination);src.start(t0);
}
TT.sfx=function(name,arg){
  if(!actx||!cfg.soundOn)return;
  try{
    var t=actx.currentTime+.02,i;
    if(name==="rattle"){for(i=0;i*.07<arg;i++)noiseBurst(t+i*.07+Math.random()*.03,.05,.22,2500+Math.random()*3500)}
    else if(name==="plop"){tone(330,t,.16,.22,"sine",110)}
    else if(name==="gulp"){tone(260,t,.09,.1,"sine",120);tone(200,t+.15,.1,.09,"sine",90)}
    else if(name==="chime"){
      var n=arg||1;
      for(i=0;i<n;i++){
        var t0=t+i*.75;
        if(cfg.chime==="bell"){[[784,.22],[1568,.06],[2349,.03]].forEach(function(p){tone(p[0],t0,1.6,p[1])})}
        else if(cfg.chime==="marimba"){[523,659,784,1047].forEach(function(f,j){tone(f,t0+j*.12,.55,.2);tone(f*4,t0+j*.12,.1,.05)})}
        else if(cfg.chime==="ding"){tone(1760,t0,1,.2,"triangle");tone(1760,t0+.4,1,.2,"triangle")}
        else{tone(520,t0,.6,.22,"sine",130);tone(1040,t0,.3,.06,"sine",260)}
      }
    }
  }catch(e){}
};
})(TT);
