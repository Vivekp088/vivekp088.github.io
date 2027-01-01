"use strict";
function desktopPower({website,shutdown,isOS,reboot}) {
  const screen=one("#sleepScreen"), boot=one("#bootScreen"), delay=180000;
  let last=Date.now(), alarm, bootEnd, clock, asleep=false, idle=true;
  try{idle=localStorage.getItem("vivekos.idle")!=="off";}catch{}
  let saver="rain",stopRain=()=>{};
  try{if(localStorage.getItem("vivekos.saver")==="clock")saver="clock"}catch{}
  function activity(){last=Date.now();}
  function track(target,signal){
    for(const type of ["pointerdown","pointermove","keydown","wheel","touchstart","input"])
      target.addEventListener(type,activity,{capture:true,passive:true,signal});
  }
  track(window);
  function wake(){
    if(!asleep)return;
    asleep=false;stopRain();clearInterval(clock);activity();screen.close();
    placeScene();
  }
  function sleep(){
    if(!isOS()||asleep||panel.open||boot.open||document.hidden||document.body.classList.contains("immersive"))return;
    asleep=true;
    screen.showModal();
    screen.dataset.saver=saver;
    if(saver==="rain")stopRain=codeRain(screen);
    else if(world!=="classic"){screen.prepend(sky);fitSky();}
    const showTime=()=>{one("#sleepTime").textContent=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});};
    showTime();clock=setInterval(showTime,15000);
  }
  screen.onclick=wake;
  screen.oncancel=e=>{e.preventDefault();wake();};
  screen.onkeydown=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();e.stopPropagation();wake();}};
  screen.onpointermove=e=>{if(e.pointerType==="mouse" && (e.movementX||e.movementY))wake();};
  function arm(){
    clearInterval(alarm);activity();
    if(!idle||!isOS())return;
    alarm=setInterval(()=>{
      if(Date.now()-last<delay||document.hidden||asleep||panel.open||boot.open)return;
      if(document.fullscreenElement||document.querySelector("video:not([paused])")?.paused===false)return;
      for(const frame of document.querySelectorAll("#osWindow iframe")){
        const doc=frame.contentDocument;
        if(!doc||doc.fullscreenElement||[...doc.querySelectorAll("video,audio")].some(v=>!v.paused))return;
      }
      sleep();
    },10000);
  }
  document.addEventListener("visibilitychange",activity);
  function ready(){
    clearTimeout(bootEnd);
    boot.querySelectorAll(".lit").forEach(bank=>bank.classList.remove("lit"));
    if(boot.open){
      boot.close();
      if(!one("#osBrowser").hidden && document.activeElement===document.body)one("#desktop").focus({preventScroll:true});
    }
    activity();
  }
  function start(force=false){
    arm();
    let seen=false;
    if(!force && (location.search||location.hash))return;
    try{seen=localStorage.getItem("vivekos.booted")==="yes";localStorage.setItem("vivekos.booted","yes");}catch{return;}
    if((seen&&!force)||reduced.matches||!animate||(!force&&preference("startup")==="off"))return;
    document.body.append(boot);
    boot.setAttribute("open","");
    const limit=performance.now()+1050;
    const banks=[...boot.querySelectorAll(".gridLights i")];
    let step=0;
    function advance(){
      if(performance.now()>=limit){ready();return;}
      if(step===banks.length){
        banks.forEach(bank=>bank.classList.remove("lit"));
        bootEnd=setTimeout(ready,90);
        return;
      }
      banks[step++].classList.add("lit");
      bootEnd=setTimeout(advance,step===banks.length?210:150);
    }
    bootEnd=setTimeout(advance,60);
  }
  boot.oncancel=e=>{e.preventDefault();ready();};
  one("#skipBoot").onclick=ready;
  one("#bootSite").onclick=()=>{ready();website();};
  one("#wakeOS").onclick=()=>{one("#offScreen").close();reboot();start(true);};
  one("#offSite").onclick=()=>{one("#offScreen").close();website();};
  one("#powerMenu").onclick=()=>{
    const box=el("div");box.className="desktopOptions";
    box.append(btn("Screensaver",()=>{panel.close();sleep();}),
      btn("Classic View",()=>{panel.close();website();}),
      btn("Shut down…",()=>{
        show("Shut down VivekOS?",el("p","Open apps will close. Download notes and text edits first. Starred items and notifications will clear. This only affects the portfolio."),
          btn("Cancel",()=>panel.close()),btn("Shut down",()=>{
            panel.close();shutdown();one("#offScreen").showModal();
          }));
      }));
    show("Power",box);
  };
  one("#offScreen").oncancel=e=>{e.preventDefault();one("#wakeOS").click();};
  return {track,start,arm,preview:sleep,style:()=>saver,setStyle(value){
    saver=value;
    try{localStorage.setItem("vivekos.saver",value)}catch{}
  },idle:()=>idle,setIdle(value){
    localStorage.setItem("vivekos.idle",value?"on":"off");idle=value;arm();
  },stop(){clearInterval(alarm);wake();ready();}};
}

// Cache complete trails. Each frame moves one small image per visible column.
function codeRain(host){
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  if(!ctx)return ()=>{};
  canvas.setAttribute("aria-hidden","true");
  host.prepend(canvas);
  const chars="0123456789ABCDEF<>/|{}:+=*";
  const strips=Array.from({length:24},()=>{
    const strip=document.createElement("canvas"),ink=strip.getContext("2d");
    strip.width=36;strip.height=36*(9+Math.floor(Math.random()*22));
    ink.font="bold 28px monospace";
    for(let y=36;y<=strip.height;y+=36){
      ink.globalAlpha=(y/strip.height)**1.7;
      ink.fillStyle=y===strip.height?"#ddfff2":y===strip.height-36?"#66ffb8":"#0ee481";
      ink.fillText(chars[Math.floor(Math.random()*chars.length)],9,y-6);
    }
    return strip;
  });
  let frame,last=0,height=0,columns=[];
  function draw(now){
    const moving=animate&&!reduced.matches;
    if(moving)frame=requestAnimationFrame(draw);
    if(moving&&last&&now-last<32)return;
    const dt=Math.min(80,now-last);
    last=now;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const c of columns){
      const h=c.strip.height/2;
      if(moving)c.y+=dt*c.speed;
      if(c.y>height+h)c.y=-Math.random()*200;
      ctx.globalAlpha=c.alpha;
      ctx.drawImage(c.strip,c.x,Math.round(c.y-h),18,h);
    }
  }
  function fit(){
    cancelAnimationFrame(frame);
    const w=host.clientWidth,h=host.clientHeight,dpr=Math.min(1.5,devicePixelRatio);
    height=h;canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
    columns=Array.from({length:Math.ceil(w/18)*2},(_,i)=>({
      x:Math.floor(i/2)*18+(i%2)*8,y:Math.random()*(h+180),speed:.035+.12*Math.random(),
      strip:strips[Math.floor(Math.random()*strips.length)],alpha:i%2 ? .32 : .65+.35*Math.random()
    }));
    last=0;draw(performance.now());
  }
  fit();
  window.addEventListener("resize",fit);
  reduced.addEventListener("change",fit);
  return ()=>{
    cancelAnimationFrame(frame);
    window.removeEventListener("resize",fit);
    reduced.removeEventListener("change",fit);
    canvas.remove();
  };
}
