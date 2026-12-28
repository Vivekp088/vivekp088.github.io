"use strict";
(() => {
  const nested = window.frameElement?.name?.startsWith("vivekos-");
  const desktop = one("#desktop"), launch = one("#osLaunch"), search = one("#osSearch");
  const browser = one("#osBrowser"), viewer = one("#osWindow"), list = one("#osList");
  const categories = ["Home", "Portfolio", "Projects", "Labs", "Tools", "Arcade", "Scenes"];
  const entries = [];
  const add = (group, name, detail, action, key) => entries.push({group,name,detail,action,key});
  const page = (name, detail, path, key) => add("Portfolio", name, detail, path, key);
  page("Professional profile", "Experience, education and Resume", "/profile/", "profile");
  page("Skills in practice", "Explore five disciplines", "/profile/#skills", "skills");
  page("Engineering journal", "Experiments and decisions", "/journal/", "journal");
  page("Project library", "Demos, evidence and upcoming work", "/apps/", "apps");
  function showSection(title, selector) {
    const section = one(selector);
    const marker = document.createComment(title);
    section.before(marker);
    show(title, section);
    release = () => marker.replaceWith(section);
  }
  page("Contact", "Email, LinkedIn and contact card", () => showSection("Contact", ".calling"), "contact");
  page("Download Resume", "PDF", "/Vivek-Patel.pdf", "resume");
  for (const app of window.portfolioApps) add("Projects",app.name,app.stack,app.url,app.slug);
  add("Labs","Operations shift","Run a simulated shift","/shift/","shift");
  add("Labs","Enterprise IT","Accounts, access and audits","/shift/company.html","enterprise");
  add("Labs","Trace a packet","Diagnose a simulated network fault",()=>openExperiment("packet"),"packet");
  add("Labs","Pit strategy","Compare tire wear with a pit stop",()=>openExperiment("pitwall"),"pitwall");
  add("Labs","Network Diagnostics","Speed, latency, jitter and comparisons","/network/","speed");
  add("Labs","Practice cases","Choose the next troubleshooting step",()=>showSection("Practice cases","#vp-trial"),"practice");
  for (const [key, title] of Object.entries({json:"JSON formatter",diff:"Text comparison",qr:"QR generator",base64:"Base64",timestamp:"Timestamp converter",hash:"File integrity"}))
    add("Tools", title, "Local utility", () => utility(key, ""), key);
  add("Tools","Display settings","Motion, contrast and type",display,"display");
  add("Tools","Saved items","Your portfolio bookmarks",shelfFromButton,"saved");
  function shelfFromButton(){one("#shelf").click();}
  add("Arcade","Lights out","Reaction test",lightsOut,"lights");
  for(const [key,[title,detail]] of Object.entries(gamesList)) add("Arcade",title,detail,()=>launchGame(key),key);
  for(const [key,title] of Object.entries(worldNames)) add("Scenes",title,key==="classic"?"Restore original artwork":"Preview scene",()=>{
    setWorld(key);
    if(key!=="classic") focusSky(true);
  },key);

  page("Explorer","Project files, case studies and source code","/explorer/","explorer");
  page("Notebook","Engineering notes and scratchpad","/notebook/","notebook");
  add("Tools","Desktop settings","Restore apps, wallpaper and keyboard shortcuts",settings,"settings");
  const timing = pitBoard(desktop);
  const switcher = one("#switchApps");
  add("Tools","Lap timer","Stopwatch, splits and personal best",timing.show,"timer");
  const pairs=[["Network","speed"],["SOC","soc"],["Service desk","tools"]];
  const pairActions=one("#pairActions");
  pairActions.append(el("small","OPEN WITH NOTEBOOK"));
  for(const [label,key] of pairs){
    const launchPair=()=>manager.pair(findApp(key),findApp("notebook"));
    pairActions.append(btn(label,launchPair));
    add("Tools",label+" + Notebook","Paired workspace",launchPair,"pair-"+key);
  }
  const favorites = ["profile","explorer","speed","notebook","shift","packet","soc","pitwall"];
  let category = "Home", previousFocus, timer;
  const isOS = () => shell.classList.contains("os");
  const sidebar = one(".osSidebar");
  for (const [i,name] of categories.entries()) {
    const button = btn(name,()=>browse(name));
    button.setAttribute("aria-label",name);
    button.dataset.category = name;
    button.dataset.symbol = ["⌂","◎","▤","◇","⌘","✦","◒"][i];
    sidebar.append(button);
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    const items = q ? entries.filter(a=>[a.name,a.group,a.detail,a.key].join(" ").toLowerCase().includes(q))
      : category === "Home" ? favorites.map(k=>entries.find(a=>a.key===k)) : entries.filter(a=>a.group===category);
    for (const b of sidebar.children) b.setAttribute("aria-pressed",String(!q && category===b.dataset.category));
    one(".osHead h2").textContent = q ? "Search" : category==="Home" ? "Vivek’s desk" : category;
    list.scrollTop=0;
    pairActions.hidden=Boolean(q)||category!=="Home";
    one("#osDisplay").classList.toggle("hideCompact",pairActions.hidden);
    one("#osCount").textContent = items.length ? (q ? items.length+(items.length===1?" result":" results") : category==="Home" ? "Quick launch" : items.length+" items") : "No matches. Try SQL, QR or SOC.";
    list.replaceChildren();
    for (const item of items) {
      const external = typeof item.action==="string" && item.action.startsWith("https:");
      const pdf = item.key==="resume";
      const row = external || pdf ? linkTo("",item.action) : btn("",()=>open(item));
      if(external){row.target="_blank";row.rel="noopener noreferrer";}
      if(pdf)row.download="Vivek-Patel.pdf";
      const description=el("span");
      description.append(el("strong",item.name),el("small",item.detail));
      const icon=el("i",sidebar.children[categories.indexOf(item.group)].dataset.symbol);
      icon.setAttribute("aria-hidden","true");
      row.append(icon,description,el("span",external?"↗":pdf?"↓":"›"));
      list.append(row);
    }
    list.scrollTop=0;
    pairActions.hidden=Boolean(q)||category!=="Home";
    one("#osDisplay").classList.toggle("hideCompact",pairActions.hidden);
  }
  const findApp = key => entries.find(a=>a.key===key);
  switcher.onclick=()=>{
    const box=el("div");
    box.className="taskOverview";
    for(const w of [...manager.windows.values()].sort((a,b)=>b.z-a.z)){
      const choose=btn(w.item.name,()=>{
        panel.close();
        manager.open(w.item);
        w.win.querySelector("strong").focus({preventScroll:true});
      });
      choose.append(el("small",w.win.hidden?"Minimized":w.win.dataset.mode));
      box.append(choose);
    }
    show("Open windows",box);
  };
  const manager=windowManager({
    switcher,
    onShow(){
      browser.hidden=true;
      shell.classList.remove("osConsole");
      one("#osResume").hidden=true;
    },
    onEmpty(){browse(category,true);},
    onLink(hash){exit();if(hash)location.hash=hash;}
  });
  function open(item) {
    if(typeof item.action==="function")return item.action();
    manager.open(item);
  }
  function browse(name,preserve=false) {
    manager.hide();
    shell.classList.remove("osConsole");
    browser.hidden=false;
    category=name;
    one("#osResume").hidden=!manager.windows.size;
    if(!preserve) search.value="";
    render();
    shell.scrollTop=0;
    if(preserve) search.focus({preventScroll:true});
  }
  function consoleView() {
    manager.hide();
    one("#osResume").hidden=!manager.windows.size;
    browser.hidden=true;
    shell.classList.add("osConsole");
    input.focus();
  }
  const saveKey="vivekos.layout.v1";
  let restore=false, intro=false;
  try {
    restore=localStorage.getItem(saveKey)!==null;
    intro=localStorage.getItem("vivekos.animation")==="on";
  }catch{}
  function saveSession(){
    try{
      if(!restore)localStorage.removeItem(saveKey);
      else localStorage.setItem(saveKey,JSON.stringify({
        world,apps:[...manager.windows.values()].map(w=>[w.item.key,w.mode])
      }));
      return true;
    }catch{return false;}
  }
  function restoreSession(){
    let data;
    try{data=JSON.parse(localStorage.getItem(saveKey));}catch{return;}
    if(!Array.isArray(data?.apps))return;
    if(Object.hasOwn(worldNames,data.world))setWorld(data.world);
    for(const pair of data.apps.slice(0,8)){
      if(!Array.isArray(pair))continue;
      const [key,mode]=pair,item=findApp(key);
      if(item && typeof item.action==="string" && item.action.startsWith("/") && item.key!=="resume")
        manager.open(item,["left","right","free","full"].includes(mode)?mode:"free");
    }
  }
  function settings(){
    const options=el("div");
    options.className="desktopOptions";
    const feedback=el("p");
    feedback.setAttribute("role","status");
    function toggle(text,value,change){
      const label=el("label"),check=el("input");
      check.type="checkbox";check.checked=value;
      check.onchange=()=>{try{change(check.checked);feedback.textContent="Preference updated.";}
        catch{feedback.textContent="This browser blocked local storage.";check.checked=!check.checked;}};
      label.append(check,document.createTextNode(text));
      options.append(label);
    }
    toggle("Restore wallpaper and up to eight open apps next time",restore,value=>{
      restore=value;
      if(!saveSession()){restore=!value;throw Error();}
    });
    toggle("Click ripples on desktop controls",timing.ripples(),timing.setRipples);
    toggle("Animate desktop startup",intro,value=>{
      localStorage.setItem("vivekos.animation",value?"on":"off");intro=value;
    });
    options.append(el("p","Restoration saves app names and layout modes on this device. Form contents and console history are excluded. Individual labs have their own storage settings."),
      el("p","Press / to search, Alt + Shift + W to switch windows or Esc to return. Alt + Shift + arrow keys snap, maximize or restore an app. Double-click a title bar to maximize. Right-click it for window options."),
      btn("Display preferences",display),btn("Change wallpaper",()=>{panel.close();browse("Scenes");}),feedback);
    show("VivekOS settings",options);
  }
  function clock(){
    one("#clock").textContent=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
  }
  window.addEventListener("pagehide",()=>{if(isOS())saveSession();});
  function startDesktop(){
    timing.start();clock();timer=setInterval(clock,15000);
    desktop.classList.toggle("welcome",intro && !reduced.matches);
    if(restore)restoreSession();
  }
  function enter(name="Home") {
    const fresh=!isOS();
    if(fresh){
      previousFocus=document.activeElement;
      expand(true);
      shell.classList.add("os");
      desktop.hidden=false;
      placeScene();
    }
    browse(name);
    if(fresh)startDesktop();
    one("#osHome").focus();
  }
  function exit(){expand(false);}
  window.leaveDesktop=()=>{
    timing.stop();saveSession();clearInterval(timer);manager.reset();desktop.classList.remove("welcome");
    const url = new URL(location.href);
    if (url.hash === "#terminal-os") url.hash = "";
    if (url.searchParams.get("view") === "terminal") url.searchParams.delete("view");
    if (url.href !== location.href) history.replaceState(null, "", url);
    desktop.hidden=true;
    shell.classList.remove("os","osConsole");
    placeScene();
    (previousFocus?.closest(".shell") ? previousFocus : launch).focus({preventScroll:true});
  };
  window.syncDesktopScene=()=>{
    one("#osCaption").textContent=world==="classic"?"Vivek Patel":worldNames[world];
    one("#osView").hidden=one("#osPause").hidden=world==="classic";
    one("#osPause").textContent=frozen?"Play":"Pause";
  };
  launch.hidden=nested;
  launch.onclick=()=>enter();
  function openRequestedDesktop() {
    const requested = location.hash === "#terminal-os" ||
      (!location.hash && new URLSearchParams(location.search).get("view") === "terminal");
    if (!nested && requested && !isOS()) enter();
  }
  window.addEventListener("hashchange", openRequestedDesktop);
  window.addEventListener("pageshow", openRequestedDesktop);
  openRequestedDesktop();
  one("#osHome").onclick=()=>browse("Home");
  one("#osBack").onclick=()=>browse(category,true);
  one("#osExit").onclick=exit;
  one("#osShell").onclick=consoleView;
  one("#osResume").onclick=manager.resume;
  one("#exploreFiles").onclick=()=>open(findApp("explorer"));
  one("#netApp").onclick=()=>open(findApp("speed"));
  one("#notesApp").onclick=()=>open(findApp("notebook"));
  one("#osOptions").onclick=settings;
  desktop.oncontextmenu=e=>{
    if(e.target.closest("input,a,button,iframe,.window"))return;
    e.preventDefault();
    manager.context(e.clientX,e.clientY,[["Applications",()=>browse("Home")],["Console",consoleView],
      ["Wallpapers",()=>browse("Scenes")],["Settings",settings]]);
  };
  one("#osScenes").onclick=()=>browse("Scenes");
  one("#osPause").onclick=pauseSky;
  one("#osView").onclick=()=>focusSky(true);
  search.oninput=render;
  search.onkeydown=e=>{
    if(e.key==="Enter" && !e.isComposing) {
      e.preventDefault();
      list.firstElementChild?.click();
    }
  };
  window.desktopCommand=(cmd,args)=>{
    if(cmd==="os" || cmd==="vivekos"){
      if(nested){write("Open the portfolio separately to use Terminal OS.");return true;}
      const name=categories.find(n=>n.toLowerCase()===args[0]);
      enter(name);
      if(args.length&&!name){search.value=args.join(" ");render();search.focus();}
      return true;
    }
    if(!isOS())return false;
    if(cmd==="timer"){timing.show();return true;}
    if(cmd==="exit"){exit();return true;}
    const item=entries.find(a=>a.key===cmd);
    if(item && !args.length && typeof item.action==="string" && item.action.startsWith("/") && cmd!=="resume"){
      browse("Home");open(item);return true;
    }
    if(cmd==="scene" || Object.hasOwn(worldNames,cmd))browse("Scenes");
    return false;
  };
  document.addEventListener("keydown",e=>{
    if(!isOS() || panel.open || document.body.classList.contains("immersive"))return;
    manager.shortcuts(e);
    if(e.key==="Escape"){
      e.stopImmediatePropagation();
      if(!one("#desktopMenu").hidden)one("#desktopMenu").hidden=true;
      else if(manager.windows.size && shell.classList.contains("osConsole"))manager.resume();
      else if(!viewer.hidden || shell.classList.contains("osConsole"))browse(category,true);
      else if(search.value){search.value="";render();}
      else exit();
    }else if(e.key==="/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input,select,textarea,[contenteditable]")){
      e.preventDefault();e.stopImmediatePropagation();
      if(browser.hidden)browse(category);
      search.focus();
    }
  },true);
})();
