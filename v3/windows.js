"use strict";
// Only local apps registered by the portfolio can become windows.
function windowManager({onShow, onEmpty, onLink, switcher, track, record, palette}) {
  const layer=one("#osWindow"), tasks=one("#tasks"), menu=one("#desktopMenu");
  const windows=new Map(), compact=matchMedia("(max-width: 760px), (max-height: 480px)");
  let serial=1, current=null;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const top=()=>[...windows.values()].filter(w=>!w.win.hidden).sort((a,b)=>b.z-a.z)[0];
  function layout(w) {
    const width=layer.clientWidth,height=layer.clientHeight;
    if(!width || !height)return;
    const mode=compact.matches?"full":w.mode;
    const split=mode==="left"||mode==="right";
    const wide=mode==="free"?clamp(w.width,340,width):split?width/2:width;
    const high=mode==="free"?clamp(w.height,260,height):height;
    const x=mode==="free"?clamp(w.x,0,width-wide):mode==="right"?width/2:0;
    const y=mode==="free"?clamp(w.y,0,height-high):0;
    Object.assign(w.win.style,{left:x+"px",top:y+"px",width:wide+"px",height:high+"px"});
    w.win.dataset.mode=mode;
    w.zoom.title=w.zoom.ariaLabel=mode==="free"?"Maximize":"Restore size";
  }
  function refreshCount(){
    switcher.hidden=!windows.size;
    const number=switcher.querySelector("span");
    number.textContent=windows.size;
    switcher.setAttribute("aria-label","Switch windows ("+windows.size+" open)");
    if(windows.size && animate && !reduced.matches)
      number.animate([{transform:"translateY(4px)",opacity:.2},{transform:"none",opacity:1}],{duration:180});
  }
  function foreground(w) {
    if(!w)return;
    onShow();
    layer.hidden=false;
    if(compact.matches)for(const other of windows.values())other.win.hidden=other!==w;
    current=w;
    w.win.hidden=false;
    w.win.style.zIndex=w.z=++serial;
    for(const a of windows.values()){
      a.task.setAttribute("aria-pressed",String(a===w));
      a.win.classList.toggle("front",a===w);
    }
    layout(w);
  }
  function minimize(w) {
    record((windows.has(w.item.key)?"Minimized · ":"Closed · ")+w.item.name);
    w.win.hidden=true;
    w.task.setAttribute("aria-pressed","false");
    if(current!==w)return;
    current=top();
    if(current) foreground(current);
    else onEmpty();
  }
  function close(w) {
    windows.delete(w.item.key);
    w.task.remove();
    refreshCount();
    w.win.remove();
    minimize(w);
  }
  function snap(w,mode) {
    w.mode=mode;
    foreground(w);
  }
  function context(x,y,items) {
    menu.replaceChildren(...items.map(([name,action])=>btn(name,()=>{menu.hidden=true;action();})));
    menu.hidden=false;
    menu.style.left=clamp(x,0,innerWidth-menu.offsetWidth)+"px";
    menu.style.top=clamp(y,0,innerHeight-menu.offsetHeight)+"px";
    menu.firstChild.focus();
  }
  document.addEventListener("pointerdown",e=>{if(!menu.contains(e.target))menu.hidden=true;},true);
  function options(w,e) {
    e.preventDefault();
    e.stopPropagation();
    context(e.clientX,e.clientY,[["Minimize",()=>minimize(w)],["Restore size",()=>snap(w,"free")],
      ["Snap left",()=>snap(w,"left")],["Snap right",()=>snap(w,"right")],["Close",()=>close(w)]]);
  }
  function drag(w,node,resize) {
    node.onpointerdown=e=>{
      if(e.button!==0||compact.matches||e.target.closest("button,a"))return;
      e.preventDefault();
      foreground(w);
      const rect=w.win.getBoundingClientRect(),base=layer.getBoundingClientRect();
      const dx=e.clientX-rect.left,dy=e.clientY-rect.top;
      const x=e.clientX,y=e.clientY;
      node.setPointerCapture(e.pointerId);
      node.onpointermove=event=>{
        if(!node.hasPointerCapture(e.pointerId))return;
        if(Math.abs(event.clientX-x)+Math.abs(event.clientY-y)<3)return;
        w.mode="free";
        if(resize) {
          w.width=clamp(rect.width+event.clientX-x,340,base.right-rect.left);
          w.height=clamp(rect.height+event.clientY-y,260,base.bottom-rect.top);
        }else{
          w.x=event.clientX-base.left-Math.min(dx,w.width-65);
          w.y=event.clientY-base.top-dy;
        }
        layout(w);
      };
      node.onpointerup=event=>{
        if(!resize && event.clientX<20)snap(w,"left");
        else if(!resize && event.clientX>base.right-20)snap(w,"right");
        else if(!resize && event.clientY<base.top+6)snap(w,"full");
      };
      node.onlostpointercapture=()=>{node.onpointermove=node.onpointerup=null;};
    };
  }
  function open(item,mode="free") {
    if(windows.has(item.key)){foreground(windows.get(item.key));return;}
    if(!/^\/(?!\/)/.test(item.action))return;
    const win=el("div"),bar=el("div"),frame=el("iframe"),grip=el("span");
    const task=btn(item.name,()=>foreground(w));
    const w={win,frame,item,task,mode,width:Math.min(1080,innerWidth*.8),height:Math.max(420,innerHeight*.74),
      x:40+(windows.size%5)*32,y:18+(windows.size%5)*23};
    task.setAttribute("aria-label","Switch to "+item.name);
    task.title=item.name;
    windows.set(item.key,w);
    record("Opened · "+item.name);
    refreshCount();
    win.className="window";
    win.setAttribute("role","region");
    win.setAttribute("aria-label",item.name);
    win.dataset.app=item.key;
    bar.className="windowBar";
    function control(title,icon,action){
      const button=btn(icon,action);
      button.title=title;
      button.setAttribute("aria-label",title);
      return button;
    }
    const separate=linkTo("↗",item.action);
    separate.target="_blank";separate.rel="noopener noreferrer";
    separate.title=separate.ariaLabel="Open separately";
    const zoom=()=>snap(w,w.mode==="free"?"full":"free");
    w.zoom=control("Maximize","□",zoom);
    bar.append(el("strong",item.name),separate,control("Minimize","−",()=>minimize(w)),w.zoom,
      control("Close "+item.name,"×",()=>close(w)));
    bar.ondblclick=e=>{if(!e.target.closest("button,a"))zoom();};
    bar.oncontextmenu=task.oncontextmenu=e=>options(w,e);
    win.onpointerdown=()=>foreground(w);
    grip.className="resizeGrip";
    drag(w,bar,false);drag(w,grip,true);
    frame.name="vivekos-"+item.key;
    frame.title=item.name;
    frame.referrerPolicy="no-referrer";
    frame.onload=()=>{
      try{
        const child=frame.contentWindow;
        if(!child||!windows.has(item.key))return;
        if(child.location.pathname==="/"){onLink(child.location.hash);return;}
        track(child);
        child.addEventListener("pointerdown",()=>foreground(w),true);
        child.addEventListener("focus",()=>{if(!layer.hidden && !win.hidden)foreground(w);});
        child.addEventListener("keydown",e=>{
          if(e.defaultPrevented || child.document.querySelector("dialog[open]"))return;
          if(e.key==="Escape")minimize(w);
          else shortcuts(e);
        });
      }catch{ /* Cross-origin pages retain their own keyboard controls. */ }
    };
    frame.src=item.action;
    win.append(bar,frame,grip);
    layer.append(win);tasks.append(task);
    foreground(w);
    task.scrollIntoView({block:"nearest",inline:"nearest"});
    bar.firstChild.tabIndex=-1;
    bar.firstChild.focus({preventScroll:true});
  }
  function pair(primary,notes) {
    open(notes);
    snap(windows.get(notes.key),"right");
    open(primary);
    snap(windows.get(primary.key),"left");
  }
  function shortcuts(e) {
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
      e.preventDefault();e.stopImmediatePropagation();palette();return;
    }
    if(e.altKey && e.shiftKey && e.code==="KeyW" && windows.size){
      e.preventDefault();
      switcher.click();
      return;
    }
    if(!current || layer.hidden || !e.altKey || !e.shiftKey)return;
    const mode={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"full",ArrowDown:"free"}[e.key];
    if(mode){e.preventDefault();snap(current,mode);}
  }
  window.addEventListener("resize",()=>{
    if(layer.hidden)return;
    if(compact.matches && current)foreground(current);
    windows.forEach(layout);
  });
  return {open,pair,context,shortcuts,windows,
    resume(){foreground(current||top()||[...windows.values()].at(-1));},
    hide(){layer.hidden=true;},
    reset(){for(const w of windows.values()){w.win.remove();w.task.remove();}windows.clear();switcher.hidden=true;current=null;layer.hidden=menu.hidden=true;}
  };
}
