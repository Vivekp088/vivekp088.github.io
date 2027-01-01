"use strict";
// Coalesce pointer events and move a composited layer, committing geometry on release.
let movingSurfaces=0;
function smoothMove(pointerId,handle,target,paint,finish){
  let frame=0,last,ended=false;
  const draw=()=>{frame=0;if(last)paint(last);last=null};
  target.classList.add("moving");
  movingSurfaces++;
  handle.onpointermove=e=>{if(e.pointerId!==pointerId)return;last=e;if(!frame)frame=requestAnimationFrame(draw)};
  // Cancellation and capture loss may both fire. Release state exactly once.
  function end(e){
    if(ended || (e.type!=="blur" && e.pointerId!==pointerId))return;
    ended=true;
    window.removeEventListener("blur",end);
    cancelAnimationFrame(frame);
    try { draw(); }
    finally {
      try { finish?.(); }
      finally {
        target.classList.remove("moving");
        movingSurfaces--;
        handle.onpointercancel=handle.onpointermove=handle.onpointerup=handle.onlostpointercapture=null;
      }
    }
  }
  handle.onpointercancel=handle.onlostpointercapture=end;
  window.addEventListener("blur",end);
}
// Only local apps registered by the portfolio can become windows.
function windowManager({onActive,onShow, onEmpty, onLink, switcher, track, record, palette}) {
  const layer=one("#osWindow"), tasks=one("#tasks"), menu=one("#desktopMenu");
  const windows=new Map(), compact=matchMedia("(max-width: 760px), (max-height: 480px)");
  let serial=1, current=null;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const top=()=>[...windows.values()].filter(w=>!w.minimized).sort((a,b)=>b.z-a.z)[0];
  function layout(w) {
    const width=layer.clientWidth,height=layer.clientHeight;
    if(!width || !height)return;
    if(!w.custom){w.width=Math.min(1620,width*.94);w.x=(width-w.width)/2;w.height=Math.max(300,height*.935);w.y=(height-w.height)/2}
    const mode=compact.matches?"full":w.mode;
    const split=mode==="left"||mode==="right";
    const wide=mode==="free"?clamp(w.width,340,width):split?width/2:width;
    const high=mode==="free"?clamp(w.height,260,height):height;
    const x=mode==="free"?clamp(w.x,0,width-wide):mode==="right"?width/2:0;
    const y=mode==="free"?clamp(w.y,0,height-high):0;
    Object.assign(w.win.style,{left:x+"px",top:y+"px",width:wide+"px",height:high+"px"});
    w.win.dataset.mode=mode;
    w.zoom.hidden=compact.matches;
    w.zoom.title=w.zoom.ariaLabel=mode==="free"?"Maximize":"Restore size";
  }
  function refreshCount(){
    const number=switcher.querySelector("span");
    number.textContent=windows.size||"";
    switcher.setAttribute("aria-label","Mission Control ("+windows.size+" open)");
    if(windows.size && animate && !reduced.matches)
      number.animate([{transform:"translateY(4px)",opacity:.2},{transform:"none",opacity:1}],{duration:180});
  }
  // Compact mode covers background windows without minimizing them.
  function arrange() {
    for(const w of windows.values()){
      const active=w===current;
      w.win.hidden=w.minimized || (compact.matches && !active);
      w.task.setAttribute("aria-pressed",String(active));
      w.win.classList.toggle("front",active);
      if(!w.win.hidden)layout(w);
    }
    updateDock();
  }
  function updateDock(){
    for(const button of document.querySelectorAll("#shelf5 [data-quick]")){
      const w=windows.get(button.dataset.quick);
      button.toggleAttribute("data-running",!!w);
      button.toggleAttribute("data-current",!!w && w===current && !layer.hidden);
    }
  }
  function focusWindow(w){
    const field=w.lastFocus;
    if(field?.isConnected && field.ownerDocument===w.frame.contentDocument && !field.disabled){
      field.focus({preventScroll:true});
      if(document.activeElement===w.frame)return;
    }
    w.win.querySelector("strong").focus({preventScroll:true});
  }
  function foreground(w,focus=false){
    if(!w)return;
    if(current!==w || layer.hidden || w.minimized){
      const reveal=layer.hidden || w.win.hidden || !w.z;
      if(layer.hidden)onShow();
      layer.hidden=false;
      current=w;
      onActive(w.item.key);
      w.minimized=false;
      w.win.style.zIndex=w.z=++serial;
      arrange();
      if(reveal && animate && !reduced.matches){
        w.win.animate([{opacity:.72},{opacity:1}],{duration:140,easing:"ease-out"});
      }
    }
    if(focus)focusWindow(w);
  }
  function minimize(w){
    const closing=!windows.has(w.item.key);
    record((closing?"Closed · ":"Minimized · ")+w.item.name);
    w.minimized=true;
    w.win.hidden=true;
    w.win.classList.remove("front");
    w.task.setAttribute("aria-pressed","false");
    if(current!==w){updateDock();return;}
    current=null;
    const next=top();
    if(next)foreground(next,true);
    else onEmpty();
  }
  function close(w){
    const doc=w.frame.contentDocument;
    if(w.item.key==="notebook" && (doc?.documentElement.hasAttribute("data-drafts") || doc?.querySelector("#notes")?.value.trim())
      && !confirm("Close Notes and discard your temporary notes? Choose Cancel to keep writing or download them."))return;
    windows.delete(w.item.key);
    w.task.remove();
    refreshCount();
    w.dispose();
    w.win.remove();
    minimize(w);
  }
  function snap(w,mode){
    w.mode=mode;
    if(current===w && !layer.hidden)layout(w);
    else foreground(w,true);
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
    if(compact.matches)return;
    e.preventDefault();
    e.stopPropagation();
    context(e.clientX,e.clientY,[["Minimize",()=>minimize(w)],["Restore size",()=>snap(w,"free")],
      ["Snap left",()=>snap(w,"left")],["Snap right",()=>snap(w,"right")],["Close",()=>close(w)]]);
  }
  function drag(w,node,resize) {
    node.onpointerdown=e=>{
      if(!e.isPrimary||movingSurfaces||e.button!==0||compact.matches||e.target.closest("button,a"))return;
      e.preventDefault();
      foreground(w);
      let rect=w.win.getBoundingClientRect();
      const base=layer.getBoundingClientRect();
      let dx=e.clientX-rect.left;
      const dy=e.clientY-rect.top;
      const x=e.clientX,y=e.clientY;
      node.setPointerCapture(e.pointerId);
      let snapTo=null,moved=false,outline;
      // Resize only the guide during the gesture. Reflow the iframe once on release.
      const limits={width:base.right-rect.left,height:base.bottom-rect.top};
      smoothMove(e.pointerId,node,w.win,event=>{
        if(!moved && Math.abs(event.clientX-x)+Math.abs(event.clientY-y)<3)return;
        moved=true;
        w.custom=true;
        if(w.mode!=="free"){
          w.mode="free";
          if(resize){
            w.x=rect.left-base.left;w.y=rect.top-base.top;
          }else{
            // Restore the previous floating size under the pointer.
            const fraction=dx/rect.width;
            layout(w);
            const restored=w.win.getBoundingClientRect();
            dx=restored.width*fraction;
            rect=restored;
          }
        }
        if(resize){
          if(!outline){
            outline=document.createElement("div");
            outline.className="resizeOutline";
            outline.setAttribute("aria-hidden","true");
            Object.assign(outline.style,{left:(rect.left-base.left)+"px",top:(rect.top-base.top)+"px",zIndex:w.z,width:rect.width+"px",height:rect.height+"px",transformOrigin:"0 0"});
            layer.append(outline);
          }
          w.width=clamp(rect.width+event.clientX-x,340,limits.width);
          w.height=clamp(rect.height+event.clientY-y,260,limits.height);
          outline.style.transform="scale("+w.width/rect.width+","+w.height/rect.height+")";
        }else{
          w.x=clamp(event.clientX-base.left-dx,0,base.width-rect.width);
          w.y=clamp(event.clientY-base.top-dy,0,base.height-rect.height);
          w.win.style.translate=(w.x+base.left-rect.left)+"px "+(w.y+base.top-rect.top)+"px";
        }
      },()=>{
        outline?.remove();
        w.win.style.translate="";
        if(moved){if(snapTo)snap(w,snapTo);else layout(w);}
      });
      node.onpointerup=event=>{
        if(!resize&&event.pointerId===e.pointerId)snapTo=event.clientX<20?"left":event.clientX>base.right-20?"right":event.clientY<base.top+6?"full":null;
      };
    };
  }
  function open(item,mode="free") {
    if(windows.has(item.key)){foreground(windows.get(item.key),true);return;}
    if(!/^\/(?!\/)/.test(item.action))return;
    const win=el("div"),bar=el("div"),frame=el("iframe"),grip=el("span");
    const task=btn(item.name,()=>foreground(w,true));
    const w={win,frame,item,task,mode,width:Math.min(1620,innerWidth*.94),height:Math.max(420,innerHeight*.8),
      x:Math.max(innerWidth*.03,(innerWidth-1620)/2),y:8+(windows.size%3)*10};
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
    const back=btn("‹ Back",()=>minimize(w));
    back.className="mobileBack";
    const separate=linkTo("",item.action);
    separate.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13 13 3M4 3h9v9"/></svg>';
    separate.target="_blank";separate.rel="noopener noreferrer";
    separate.title=separate.ariaLabel="Open separately";
    const zoom=()=>{if(!compact.matches)snap(w,w.mode==="free"?"full":"free");};
    w.zoom=control("Maximize","+",zoom);
    bar.append(el("strong",item.name),separate,control("Minimize","−",()=>minimize(w)),w.zoom,
      control("Close "+item.name,"×",()=>close(w)));
    bar.prepend(back);
    bar.ondblclick=e=>{if(!e.target.closest("button,a"))zoom();};
    bar.oncontextmenu=task.oncontextmenu=e=>options(w,e);
    win.onpointerdown=()=>foreground(w);
    grip.className="resizeGrip";
    drag(w,bar,false);drag(w,grip,true);
    frame.name="vivekos-"+item.key;
    frame.title=item.name;
    frame.referrerPolicy="no-referrer";
    let trackedDocument, subscriptions;
    w.dispose=()=>{
      subscriptions?.abort();
      subscriptions=null;
      trackedDocument=null;
      w.lastFocus=null;
      frame.onload=null;
      frame.remove();
      bar.oncontextmenu=task.oncontextmenu=win.onpointerdown=null;
      bar.ondblclick=bar.onpointerdown=grip.onpointerdown=null;
      task.onclick=null;
      for(const control of bar.querySelectorAll("button"))control.onclick=null;
      win.replaceChildren();
    };
    frame.onload=()=>{
      try{
        const child=frame.contentWindow;
        if(!child||!windows.has(item.key))return;
        if(child.location.pathname==="/"){onLink(child.location.hash);return;}
        if(trackedDocument===child.document)return;
        subscriptions?.abort();
        subscriptions=new AbortController();
        const {signal}=subscriptions;
        trackedDocument=child.document;
        track(child,signal);
        w.lastFocus=null;
        child.document.addEventListener("focusin",event=>{w.lastFocus=event.target;},{signal});
        child.addEventListener("pointerdown",()=>foreground(w),{capture:true,signal});
        child.addEventListener("focus",()=>{if(!layer.hidden && !win.hidden)foreground(w);},{signal});
        child.addEventListener("keydown",e=>{
          if(e.defaultPrevented || child.document.querySelector("dialog[open]"))return;
          if(e.key==="Escape"){e.preventDefault();if(!e.repeat)minimize(w);}
          else shortcuts(e);
        },{signal});
      }catch{ /* Cross-origin pages retain their own keyboard controls. */ }
    };
    frame.src=item.action;
    win.append(bar,frame,grip);
    layer.append(win);tasks.append(task);
    foreground(w);

    bar.querySelector("strong").tabIndex=-1;
    bar.querySelector("strong").focus({preventScroll:true});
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
    if(e.altKey && e.shiftKey && e.code==="KeyW"){
      e.preventDefault();
      switcher.click();
      return;
    }
    if(!current || layer.hidden || !e.altKey || !e.shiftKey)return;
    const mode={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"full",ArrowDown:"free"}[e.key];
    if(mode && !compact.matches){e.preventDefault();snap(current,mode);}
  }
  let pendingLayout=0;
  function requestLayout(){
    if(layer.hidden || pendingLayout)return;
    pendingLayout=requestAnimationFrame(()=>{
      pendingLayout=0;
      if(!layer.hidden)arrange();
    });
  }
  new ResizeObserver(requestLayout).observe(layer);
  compact.addEventListener("change",requestLayout);
  return {open,pair,context,shortcuts,windows,snap,compact,
    minimizeCurrent(){if(current)minimize(current);},
    resume(){foreground(current||top()||[...windows.values()].at(-1),true);},
    hide(){layer.hidden=true;updateDock();},
    reset(){for(const w of windows.values()){w.dispose();w.win.remove();w.task.remove();}windows.clear();refreshCount();current=null;layer.hidden=menu.hidden=true;updateDock();}
  };
}
