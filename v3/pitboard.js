"use strict";
// The timer stays in memory. Render only visible readings, never count timer ticks.
function pitBoard(desktop) {
  const clock=one("#clock"), chip=one("#timeChip"), flag=one("#lapFlag");
  const fine=matchMedia("(hover:hover) and (pointer:fine)");
  const motion=()=>animate && !reduced.matches;
  let enabled=false, active=false, started=null, accumulated=0, split=0, best=Infinity;
  let tick, face, count=0;
  const laps=[];
  try { enabled=localStorage.getItem("vivekos.ripples")==="on"; } catch {}
  desktop.addEventListener("pointerdown",e=>{
    if(!enabled || !motion() || !fine.matches || e.pointerType!=="mouse" ||
       e.button!==0 || !e.target.closest("button,a"))return;
    const dot=el("span");
    dot.className="deskRipple";
    dot.style.left=e.clientX+"px";
    dot.style.top=e.clientY+"px";
    dot.setAttribute("aria-hidden","true");
    desktop.append(dot);
    dot.animate([{opacity:.8,transform:"scale(.25)"},{opacity:0,transform:"scale(2.6)"}],
      {duration:360,easing:"ease-out"}).finished.finally(()=>dot.remove());
  });
  const elapsed=()=>accumulated+(started===null?0:performance.now()-started);
  const pad=x=>String(Math.floor(x)).padStart(2,"0");
  const format=ms=>pad(ms/60000)+":"+pad(ms/1000%60)+"."+pad(ms/10%100);
  function update(){
    clearTimeout(tick);
    if(!active || document.hidden)return;
    const value=format(elapsed());
    if(face)face.textContent=value;
    const running=started!==null;
    const label=running?"Running":accumulated?"Paused":"Open ↗";
    flag.textContent=label;
    chip.textContent=running||accumulated?value.slice(0,-3):"Lap timer";
    clock.classList.toggle("ticking",running);
    if(running)tick=setTimeout(update,face?40:500);
  }
  document.addEventListener("visibilitychange",update);
  function openTimer(){
    const box=el("div"), readout=el("div"), status=el("p"), results=el("ol"), actions=el("div");
    box.className="pitTimer";
    readout.setAttribute("role","timer");
    status.setAttribute("role","status");
    actions.className="pitKeys";
    const play=btn("",()=>{
      if(started===null)started=performance.now();
      else {accumulated=elapsed();started=null;}
      render();
    });
    const lap=btn("Lap",()=>{
      if(started===null)return;
      const total=elapsed(), delta=total-split;
      split=total;
      best=Math.min(best,delta);
      laps.unshift({number:++count,delta});
      if(laps.length>20)laps.pop();
      render();
      if(motion())results.firstChild.animate([{transform:"translateY(-6px)",opacity:.35},{transform:"none",opacity:1}],{duration:190});
    });
    const reset=btn("Reset",()=>{
      accumulated=split=count=0;
      best=Infinity;
      laps.length=0;
      render();
    });
    function render(){
      play.textContent=started!==null?"Pause":accumulated?"Resume":"Start";
      lap.disabled=started===null;
      reset.disabled=started!==null||!accumulated;
      status.textContent=count?"Lap "+count+" · Best "+format(best):"Time a task or a lap. Pit crew sold separately.";
      results.replaceChildren();
      for(const item of laps){
        const row=el("li","Lap "+pad(item.number));
        row.append(el("span",item.delta===best?"Best":""),el("strong",format(item.delta)));
        results.append(row);
      }
      update();
    }
    actions.append(play,lap,reset);
    box.append(readout,actions,status,results,el("small","Last 20 splits · Runs while this panel is closed. Refreshing clears the timer."));
    show("Lap timer",box);
    face=readout;
    release=()=>{face=null;update();};
    render();
  }
  one("#osArt").onclick=clock.onclick=openTimer;
  return {
    show:openTimer, ripples:()=>enabled,
    setRipples(value){localStorage.setItem("vivekos.ripples",value?"on":"off");enabled=value;},
    start(){active=true;update();},
    stop(){
      if(started!==null){accumulated=elapsed();started=null;}
      active=false;clearTimeout(tick);
    }
  };
}
