"use strict";
// Draw only layout silhouettes. Never copy text, form contents or page images.
function windowSketch(w){
  const c=el("canvas"),g=c.getContext("2d");
  c.width=320;c.height=148;c.setAttribute("aria-hidden","true");
  g.fillStyle="#162940";g.fillRect(0,0,320,148);
  g.fillStyle="#76e6d1";g.fillRect(10,9,36,4);
  const doc=w.frame.contentDocument;
  const width=doc?.documentElement.clientWidth,height=doc?.documentElement.clientHeight;
  if(width&&height){
    g.beginPath();g.rect(0,20,320,128);g.clip();
    for(const n of Array.from(doc.querySelectorAll("header,nav,h1,h2,h3,article,button,p,textarea,section,table,canvas")).slice(0,100)){
      const r=n.getBoundingClientRect();
      g.fillStyle=n.matches("h1,h2,h3")?"#95e6db":n.matches("button,textarea")?"#92adff88":"#bddaf421";
      g.fillRect(r.x*320/width,20+r.y*128/height,r.width*320/width,r.height*128/height);
    }
  }else{
    g.strokeStyle="#89b7d9";g.strokeRect(w.mode==="right"?164:9,24,["left","right"].includes(w.mode)?146:301,112);
  }
  return c;
}
function missionControl(manager,find){
  const box=el("div"),launch=el("div"),grid=el("div");
  box.className="controlRoom";launch.className="launchRow";grid.className="taskOverview";
  function run(key){
    const item=find(key);
    if(key==="pair-soc")panel.close();
    if(typeof item.action==="function")item.action();
    else{panel.close();manager.open(item);}
  }
  for(const [key,name] of [["monitor-os","System Monitor"],["night","The Night Shift"],["pair-soc","SOC + Notebook"]])
    launch.append(btn(name,()=>run(key)));
  box.append(launch,el("h4","Open windows"),grid);
  const windows=[...manager.windows.values()].sort((a,b)=>b.z-a.z);
  if(!windows.length)grid.append(el("p","Open an app to see it here. Your windows stay open when you return Home."));
  let dragged=null;
  function activate(w,mode){
    panel.close();
    manager.snap(w,mode||w.mode);
    w.win.querySelector("strong").focus({preventScroll:true});
  }
  for(const w of windows){
    const tile=el("div"),choose=btn("",()=>activate(w));
    choose.append(windowSketch(w),el("strong",w.item.name),el("small",w.minimized?"Minimized":w.win.hidden?"In background":w.win.dataset.mode));
    choose.draggable=true;
    choose.ondragstart=e=>{dragged=w;e.dataTransfer.setData("text/plain",w.item.name);};
    choose.ondragend=()=>{dragged=null;};
    tile.append(choose);grid.append(tile);
  }
  if(windows.length&&!manager.compact.matches){
    const select=el("select"),zones=el("div");
    select.setAttribute("aria-label","Window to arrange");
    for(const w of windows)select.append(el("option",w.item.name));
    zones.className="launchRow";
    for(const [mode,label] of [["left","Left half"],["full","Full screen"],["right","Right half"]]){
      const b=btn(label,()=>activate(windows[select.selectedIndex],mode));
      b.ondragover=e=>{if(dragged){e.preventDefault();b.classList.add("target");}};
      b.ondragleave=()=>b.classList.remove("target");
      b.ondrop=e=>{e.preventDefault();if(dragged)activate(dragged,mode);};
      zones.append(b);
    }
    box.append(el("h4","Arrange a window"),el("p","Drag a preview onto a position or select a window below."),select,zones);
  }
  show("Mission Control",box);
}

function systemMonitor(manager){
  const box=el("div"),rows=el("div"),actions=el("div");
  box.className="controlRoom";actions.className="launchRow";
  function graph(title,unit,color){
    const line=el("div"),value=el("strong","Measuring…"),c=el("canvas"),data=[];
    line.className="scopeLine";line.append(el("span",title),value,c);rows.append(line);
    c.width=640;c.height=90;c.setAttribute("aria-hidden","true");
    const ctx=c.getContext("2d");
    return n=>{
      value.textContent=typeof n==="number"?n+" "+unit:n;
      if(typeof n!=="number"){c.hidden=true;return;}
      c.hidden=false;data.push(n);if(data.length>45)data.shift();
      ctx.clearRect(0,0,640,90);ctx.strokeStyle=color;ctx.lineWidth=3;
      ctx.beginPath();
      const max=Math.max(1,...data);
      data.forEach((v,i)=>ctx.lineTo(635-(data.length-i-1)*14,82-v/max*72));
      ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(635,82-n/max*72,5,0,Math.PI*2);ctx.fill();
    };
  }
  const fps=graph("Animation frames","fps","#87ead6"),heap=graph("JavaScript heap","MiB","#b4adff"),latency=graph("Site response","ms","#ffbc82");
  latency("On demand");
  const abort=new AbortController();
  let frame,start,frames=0,paused=false;
  function tick(t){
    if(start===undefined)start=t;
    else frames++;
    if(t-start>=1000){
      fps(Math.round(frames*1000/(t-start)));
      const bytes=performance.memory?.usedJSHeapSize;
      heap(Number.isFinite(bytes)?Math.round(bytes/104857.6)/10:"Unavailable in this browser");
      start=t;frames=0;
    }
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);frames=0;start=undefined;
    if(!paused&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  const pause=btn("Pause sampling",()=>{paused=!paused;pause.textContent=paused?"Resume sampling":"Pause sampling";update();});
  const probe=btn("Test response",async()=>{
    probe.disabled=true;const t=performance.now();
    const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000);
    abort.signal.addEventListener("abort",()=>ctrl.abort(),{once:true,signal:ctrl.signal});
    try{
      const res=await fetch("/mark.svg",{method:"HEAD",cache:"no-store",redirect:"error",signal:ctrl.signal});
      latency(res.ok?Math.round(performance.now()-t):"Unavailable");
    }catch{latency("Unavailable");}
    finally{clearTimeout(timeout);ctrl.abort();probe.disabled=false;}
  });
  actions.append(pause,probe,btn("Mission Control",()=>one("#switchApps").click()));
  const count=manager.windows.size;
  box.append(el("p","VivekOS · "+count+" open window"+(count===1?"":"s")),rows,actions,
    el("p","Graphs show up to 45 readings each. Frame rate follows this tab. Heap is a browser estimate. Test response measures one request to this site, including server processing."));
  show("System Monitor",box);
  document.addEventListener("visibilitychange",update,{signal:abort.signal});update();
  release=()=>{abort.abort();cancelAnimationFrame(frame);};
}
