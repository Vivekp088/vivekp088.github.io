"use strict";
function desktopPower({website,shutdown,isOS,reboot}) {
  const screen=one("#sleepScreen"), boot=one("#bootScreen"), delay=180000;
  let last=Date.now(), alarm, bootEnd, clock, asleep=false, idle=true;
  try{idle=localStorage.getItem("vivekos.idle")!=="off";}catch{}
  function activity(){last=Date.now();}
  function track(target){
    for(const type of ["pointerdown","pointermove","keydown","wheel","touchstart","input"])
      target.addEventListener(type,activity,{capture:true,passive:true});
  }
  track(window);
  function wake(){
    if(!asleep)return;
    asleep=false;clearInterval(clock);activity();screen.close();
    placeScene();
  }
  function sleep(){
    if(!isOS()||asleep||panel.open||boot.open||document.hidden||document.body.classList.contains("immersive"))return;
    asleep=true;
    screen.showModal();
    if(world!=="classic"){screen.prepend(sky);fitSky();}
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
      if(isOS() && animate && !reduced.matches)
        one("#desktop").animate([{opacity:.35},{opacity:1}],{duration:290,easing:"cubic-bezier(.2,.8,.2,1)"});
    }
    if(isOS())one("#desktop").focus({preventScroll:true});
    activity();
  }
  function start(force=false){
    arm();
    let seen=false;
    try{seen=sessionStorage.getItem("vivekos.booted")==="yes";sessionStorage.setItem("vivekos.booted","yes");}catch{}
    if((seen&&!force)||reduced.matches||!animate||(!force&&preference("startup")==="off"))return;
    boot.showModal();
    const banks=[...boot.querySelectorAll(".gridLights i")];
    let step=0;
    function advance(){
      if(step===banks.length){
        banks.forEach(bank=>bank.classList.remove("lit"));
        bootEnd=setTimeout(ready,330);
        return;
      }
      banks[step++].classList.add("lit");
      bootEnd=setTimeout(advance,step===banks.length?1000+Math.random()*700:1000);
    }
    bootEnd=setTimeout(advance,250);
  }
  boot.oncancel=e=>{e.preventDefault();ready();};
  one("#skipBoot").onclick=ready;
  one("#bootSite").onclick=()=>{ready();website();};
  one("#wakeOS").onclick=()=>{one("#offScreen").close();reboot();start(true);};
  one("#offSite").onclick=()=>{one("#offScreen").close();website();};
  one("#powerMenu").onclick=()=>{
    const box=el("div");box.className="desktopOptions";
    box.append(btn("Screensaver",()=>{panel.close();sleep();}),
      btn("Standard website",()=>{panel.close();website();}),
      btn("Shut down…",()=>{
        show("Shut down VivekOS?",el("p","Open apps will close. Download notes and text edits first. Starred items and notifications will clear. This only affects the portfolio."),
          btn("Cancel",()=>panel.close()),btn("Shut down",()=>{
            panel.close();shutdown();one("#offScreen").showModal();
          }));
      }));
    show("Power",box);
  };
  one("#offScreen").oncancel=e=>{e.preventDefault();one("#wakeOS").click();};
  return {track,start,arm,idle:()=>idle,setIdle(value){
    localStorage.setItem("vivekos.idle",value?"on":"off");idle=value;arm();
  },stop(){clearInterval(alarm);wake();ready();}};
}
