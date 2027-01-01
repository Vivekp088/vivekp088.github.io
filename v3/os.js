"use strict";
(() => {
  const nested = window.frameElement?.name?.startsWith("vivekos-");
  const desktop = one("#desktop"), launch = one("#osLaunch"), search = one("#osSearch");
  const browser = one("#osBrowser"), viewer = one("#osWindow"), list = one("#osList");
  const categories = ["Home", "Portfolio", "Projects", "Labs", "Tools", "Arcade", "Scenes"];
  const entries = [];
  const add = (group, name, detail, action, key) => entries.push({group,name,detail,action,key});
  const page = (name, detail, path, key) => add("Portfolio", name, detail, path, key);
  add("Tools","F1 calendar","Race countdown and weekend times","/calendar/","calendar");
  add("Tools","Widgets","World clocks, weather and markets","/widgets/","widgets");
  add("Labs","Labs","Six interactive engineering simulations","/practice/","practice");
  page("Feedback","Compose feedback by email","/feedback/","feedback");
  page("Build status","Public builds and deployments","/monitor/","builds");
  page("Professional profile", "Experience, education and Resume", "/profile/", "profile");
  page("Skills in practice", "Explore five disciplines", "/profile/#skills", "skills");
  page("Engineering journal", "Experiments and decisions", "/journal/", "journal");
  page("GitHub","Browse my public code and project notes","/github/","github");
  page("Projects", "Demos, evidence and upcoming work", "/apps/", "apps");
  function showSection(title, selector) {
    if(selector==="#vp-trial")window.loadTrial();
    const section = one(selector);
    const marker = document.createComment(title);
    section.before(marker);
    show(title, section);
    release = () => marker.replaceWith(section);
  }
  page("Contact", "Email, LinkedIn and contact card", () => showSection("Contact", ".calling"), "contact");
  page("Download Resume", "PDF", "/Vivek-Patel.pdf", "resume");
  for (const app of window.portfolioApps) add("Projects",app.name,app.stack,app.url,app.slug);
  add("Labs","Case console","Try five cases in IT, security, data and motorsport","/triage/","triage");
  page("Overview","Experience, skills and selected projects","/brief/","brief");
  page("Project pulse","Public engineering activity","/brief/#activity","pulse");
  add("Labs","Race pace","Compare clean laps and pit laps","/triage/#pace","race");
  add("Labs","DNS incident","Trace a failed lookup","/triage/#outage","dns");
  add("Labs","Operations shift","Run a simulated shift","/shift/","shift");
  add("Labs","Enterprise IT","Accounts, access and audits","/shift/company.html","enterprise");
  add("Labs","Trace a packet","Diagnose a simulated network fault",()=>openExperiment("packet"),"packet");
  add("Labs","Pit strategy","Compare tire wear with a pit stop",()=>openExperiment("pitwall"),"pitwall");
  add("Labs","Network Diagnostics","Speed, latency, jitter and comparisons","/network/","speed");
  add("Labs","Practice cases","Choose the next troubleshooting step",()=>showSection("Practice cases","#vp-trial"),"quickcases");
  for (const [key, title] of Object.entries({json:"JSON formatter",diff:"Text comparison",qr:"QR generator",base64:"Base64",timestamp:"Timestamp converter",hash:"File integrity"}))
    add("Tools", title, "Local utility", () => utility(key, ""), key);
  add("Tools","Display settings","Motion, contrast and type",display,"display");
  add("Tools","Saved items","Your portfolio bookmarks",shelfFromButton,"saved");
  function shelfFromButton(){one("#shelf").click();}
  add("Arcade","Lights out","Reaction test",lightsOut,"lights");
  for(const [key,[title,detail]] of Object.entries(gamesList)) add("Arcade",title,detail,()=>launchGame(key),key);
  const photos={monaco:"Monaco blue hour",apex:"Silver Apex",decoded:"The Race Decoded"};
  function setPhoto(key){
    desktop.dataset.photo=key;
    setWorld("classic");window.syncDesktopScene?.();
    try{localStorage.setItem("vivekos.wall",key)}catch{}
  }
  for(const [key,title] of Object.entries(photos))add("Scenes",title,"Motorsport · Wallpaper",()=>{
    stopSlides();setPhoto(key);activity.record("Wallpaper · "+title);browse("Home");
  },"wall-"+key);
  for(const [key,title] of Object.entries(worldNames)) add("Scenes",title,key==="classic"?"Restore original artwork":"Preview scene",()=>{
    stopSlides();delete desktop.dataset.photo;
    setWorld(key);window.syncDesktopScene?.();
    activity.record("Wallpaper · "+title);
    try{localStorage.setItem("vivekos.wall",key);}catch{}
    browse("Home");
  },key);

  page("Explorer","File manager, projects, text editor and documents","/explorer/","explorer");
  page("Notebook","Engineering notes and scratchpad","/notebook/","notebook");
  add("Tools","Desktop settings","Restore apps, wallpaper and keyboard shortcuts",settings,"settings");
  const timing = pitBoard(desktop);
  const switcher = one("#switchApps");
  add("Tools","Mission Control","Switch windows and arrange workspaces",()=>switcher.click(),"mission");
  add("Tools","System Monitor","Frame rate, heap and network timing",()=>systemMonitor(manager),"monitor-os");
  add("Labs","The Night Shift","Investigate a simulated overnight outage","/night/","night");
  add("Tools","Lap timer","Stopwatch, splits and personal best",timing.show,"timer");
  const pairs=[["Network","speed"],["SOC","soc"],["Service desk","tools"]];
  const pairActions=one("#pairActions");
  pairActions.append(el("small","Open with Notebook"));
  for(const [label,key] of pairs){
    const launchPair=()=>manager.pair(findApp(key),findApp("notebook"));
    pairActions.append(btn(label,launchPair));
    add("Tools",label+" + Notebook","Paired workspace",launchPair,"pair-"+key);
  }
  const lounge=()=>afterHours(timing.show,()=>{panel.close();open(findApp("night"));});
  add("Arcade","Pit Link","Route telemetry around a network outage",()=>pitLink(lounge),"pitlink");
  add("Arcade","After Hours","Games, photography and community",lounge,"after");
  const pins = [
    ["profile","Profile","#4487e0","M4 21v-1a8 6 0 0 1 16 0v1M12 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8"],
    ["apps","Projects","#e28145","M3 6h7l2 3h9v11H3ZM3 11h18"],
    ["skills","Skills","#18a891","M4 19V12h4v7zm6 0V8h4v11zm6 0V4h4v15z"],
    ["resume","Resume","#677deb","M5 3h10l4 4v14H5ZM9 12h6m-6 4h4M14 3v5h5"],
    ["contact","Contact","#d36083","M3 5h18v14H3Zm0 1 9 7 9-7"],
    ["journal","Journal","#9066db","M4 4h16v16H4ZM8 4v16m3-11h6m-6 4h4"],
    ["notebook","Notes","#d69042","M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4"],
    ["speed","Network","#209abb","M2 12h5l3-8 4 16 3-8h5"],
    ["shift","IT lab","#475383","M3 4h18v13H3ZM8 21h8m-4-4v4M7 8l3 3-3 3m6-1h4"],
    ["soc","Security","#1fa98e","M12 2l8 4v6q0 6-8 10-8-4-8-10V6ZM8 12l3 3 5-6"],
    ["pitlink","Pit Link","#0989a8","M8 6h8M6 8v8m2 2h8M18 8v8M8 8l8 8M8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0"],
    ["after","After Hours","#ad59ce","M7 6h10q3 0 4 6l1 5q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-5q1-6 4-6M6 11h4m-2-2v4m7-1h.3m2-2h.3"]
  ];
  const dockIcons={
    osBack:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    exploreFiles:"M3 6h7l2 3h9v11H3ZM3 11h18",

    notesApp:"M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4",
    phoneConsole:"M4 6l6 6-6 6m9-1h7",
    consoleHome:"M3 10l9-7 9 7v10H15v-7H9v7H3Z"
  };
  for(const [id,d] of Object.entries(dockIcons)){
    const b=one("#"+id),name=b.getAttribute("aria-label")||b.textContent;
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
    const path=document.createElementNS(ns,"path");
    path.setAttribute("d",d);svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("aria-hidden","true");svg.append(path);
    b.replaceChildren(svg,el("span",name));
  }
  for(const button of one("#dock").querySelectorAll(":scope > button")){
    button.title=button.textContent;button.setAttribute("aria-label",button.textContent);
  }
  const activity=activityCenter(one("#activityButton"));
  const layout=iconLayout(pins,list,render,activity.record);
  add("Tools","Arrange apps","Customize desktop icon order",layout.edit,"arrange");
  add("Tools","Notifications","Review recent activity",activity.view,"notifications");
  add("Tools","Wallpapers","Change desktop scene",()=>browse("Scenes"),"wallpapers");
  add("Tools","Console","Open the terminal",consoleView,"console");
  add("Tools","Desktop","Show home screen",()=>browse("Home"),"desktop");
  add("Tools","Classic View","Open the portfolio as a standard website",website,"website");
  function palette(){
    commandPalette(entries,item=>{
      if(item.key==="resume"||String(item.action).startsWith("https:")){
        const a=linkTo(item.name,item.action);
        if(item.key==="resume")a.download="Vivek-Patel.pdf";
        else {a.target="_blank";a.rel="noopener noreferrer";}
        a.click();
      }else open(item);
    });
  }
  one("#arrangeApps").onclick=layout.edit;
  one("#commandsButton").onclick=palette;
  function desktopIcon(row,key){
    const [,label]=pins.find(pin=>pin[0]===key);
    const icon=appArtwork(key);
    row.dataset.pin=key;row.draggable=true;
    row.append(icon,el("strong",label),el("small",entries.find(x=>x.key===key)?.detail||""));
  }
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
      : category === "Home" ? layout.items().map(k=>entries.find(a=>a.key===k)) : entries.filter(a=>a.group===category);
    for (const b of sidebar.children) b.setAttribute("aria-pressed",String(!q && category===b.dataset.category));
    one(".osHead h2").textContent = q ? "Search" : category==="Home" ? "Desktop" : category;
    const home=!q && category==="Home";
    browser.classList.toggle("desktopHome",home);
    if(!home)browser.classList.remove("library5");
    const tools=!q && category==="Tools";
    pairActions.hidden=!tools;
    one("#osDisplay").classList.toggle("hideCompact",!tools);
    one("#osCount").textContent = items.length ? (q ? items.length+(items.length===1?" result":" results") : category==="Home" ? "Quick launch" : items.length+" items") : "No matches. Try SQL, QR or SOC.";
    const order=home?items.map(i=>i.key).join(","):"";
    if(home&&list.dataset.order===order){one("#osCount").textContent="Favorites";return}
    list.dataset.order=order;
    list.replaceChildren();
    for (const item of items) {
      const external = typeof item.action==="string" && item.action.startsWith("https:");
      const pdf = item.key==="resume";
      const row = external || pdf ? linkTo("",item.action) : btn("",()=>open(item));
      if(external){row.target="_blank";row.rel="noopener noreferrer";}
      if(pdf)row.download="Vivek-Patel.pdf";
      if(home){desktopIcon(row,item.key);list.append(row);continue;}
      const description=el("span");
      description.append(el("strong",item.name),el("small",item.detail));
      const icon=el("i");icon.append(appArtwork(item.key));
      icon.setAttribute("aria-hidden","true");
      if(item.key.startsWith("wall-")){
        const image=el("img");image.src="/v3/"+item.key.slice(5)+".webp";image.alt="";
        image.width=65;image.height=43;image.style.cssText="object-fit:cover;border-radius:10px;max-width:100%";
        icon.replaceChildren(image);icon.style.cssText="width:65px;height:43px;background:none";
      }
      row.append(icon,description,el("span",external?"↗":pdf?"↓":"›"));
      list.append(row);
    }
    if(home)one("#osCount").textContent="Favorites";
    list.scrollTop=0;
  }
  page("Education","Rutgers and certifications","/profile/#education","education");
  const registry=new Map();
  for(const item of entries)if(!registry.has(item.key))registry.set(item.key,item);
  const findApp = key => registry.get(key);
  switcher.onclick=()=>missionControl(manager,findApp);
  let resumeSky=false;
  const power=desktopPower({website,isOS,reboot(){
    timing.start();if(resumeSky&&frozen&&!reduced.matches&&animate)pauseSky();
  },shutdown(){
    activity.clear();saveSession();manager.reset();browse("Home");timing.stop();power.stop();
    resumeSky=world!=="classic"&&!frozen;
    if(resumeSky)pauseSky();
  }});
  // One history entry per desktop visit to an app, independent of iframe navigation.
  let replaying=false;
  function rememberSurface(key){
    if(nested || replaying || !isOS())return;
    const state={...history.state,vivekSurface:key};
    if(history.state?.vivekSurface)history.replaceState(state,"");
    else history.pushState(state,"");
  }
  window.addEventListener("popstate",event=>{
    if(nested || !isOS() || location.hash && location.hash!=="#terminal-os")return;
    replaying=true;
    try{
      const key=event.state?.vivekSurface;
      if(key==="windows" && event.state?.appKey && findApp(event.state.appKey))launchDesk(event.state.appKey);
      else if(key==="console")consoleView();
      else if(key==="library")library();
      else if(key==="windows" && manager.windows.size)manager.resume();
      else returnHome();
    }finally{replaying=false;}
  });
  // Use the visible height while a soft keyboard covers the lower desktop.
  if(window.visualViewport && !nested){
    const viewport=window.visualViewport;
    function fitKeyboard(){
      const editing=viewport.scale===1 && innerHeight-viewport.height>120;
      if(editing)shell.style.setProperty("--usable-height",Math.floor(viewport.height)+"px");
      else shell.style.removeProperty("--usable-height");
      shell.classList.toggle("keyboardOpen",editing);
    }
    viewport.addEventListener("resize",fitKeyboard);
    fitKeyboard();
  }
  const manager=windowManager({
    track:power.track,record:activity.record,palette,
    switcher,
    onActive:reflectApp,
    onShow(){
      rememberSurface("windows");
      showWindowLayer();
      setConsole(false);
      one("#osResume").hidden=true;
    },
    onEmpty(){browse(category,true);},
    onLink(hash){if(!hash)returnHome();else{exit();location.hash=hash;}}
  });
  function reflectApp(key){
    if(nested || replaying || !isOS())return;
    const url=new URL(location.href);
    if(url.searchParams.has("case") && key==="triage")return;
    url.searchParams.delete("case");
    url.searchParams.delete("view");url.searchParams.set("open",key);
    history.replaceState({...history.state,appKey:key},"",url);
  }
  function open(item) {
    if(typeof item.action==="function")return item.action();
    manager.open(item);
  }
  function browse(name,preserve=false) {
    manager.hide();
    if(!replaying && (history.state?.appKey || history.state?.vivekSurface==="console")){
      const url=new URL(location.href);
      url.searchParams.delete("case");url.searchParams.delete("open");
      if(url.searchParams.get("view")==="terminal")url.searchParams.delete("view");
      history.replaceState({...history.state,appKey:null},"",url);
    }
    setConsole(false);
    browser.hidden=false;
    if(plane.contains(glance))one("#launchpad").before(glance);
    category=name;
    one("#osResume").hidden=!manager.windows.size;
    if(!preserve) search.value="";
    render();
    shell.scrollTop=0;browser.scrollTop=0;
    if(name==="Home"){positionWidgets();updateGlance();}
    if(preserve)(browser.classList.contains("desktopHome")?one("#osHome"):search).focus({preventScroll:true});
  }
  function setConsole(active){
    one("#launchTerminal").toggleAttribute("data-current",active);
    shell.classList.toggle("osConsole",active);
    if(!active)guide.hidden=true;
    else one("#launchTerminal").classList.remove("parked");
    one("#phoneConsole").hidden=active;
    one("#consoleHome").hidden=!active;
    const home=one("#osHome");
    home.querySelector("span").textContent=active?"Home":"VivekOS";
    home.setAttribute("aria-label",active?"Back to desktop":"VivekOS");
  }
  one("a.skip")?.addEventListener("click",event=>{
    if(!shell.classList.contains("os"))return;
    event.preventDefault();
    returnHome();
    one("#projectLinks a")?.focus();
  });
  function returnHome(){
    restoreWelcome();browser.classList.remove("library5");browse("Home");
    for(const panel of document.querySelectorAll("#launchpad, #launchpad .canvas6"))panel.scrollTo({top:0,behavior:"instant"});
    one("#osHome").focus({preventScroll:true});
  }
  function startWalkthrough(){
    const steps=[
      ["A website moved. Your laptop can’t open it. Can it reach the new address directly?", "Test the new address", "ping 198.51.100.17"],
      ["The server replied. Let’s see where the website name takes us.", "Try the website name", "ping portal.test"],
      ["Your laptop tried an address ending in .8. Which address does the directory list?", "Look up the current address", "nslookup portal.test"],
      ["The directory says .17. The laptop remembered the old address.", "Forget the old address", "ipconfig /flushdns"],
      ["The saved address is gone. Will the name work now?", "Try the website again", "ping portal.test"]
    ];
    run("netlab reset");
    output.replaceChildren();
    write("Practice only. Nothing changes on your device.");
    function next(i){
      const box=el("div");
      box.className="firstTasks";
      if(i===steps.length){
        write("You fixed it! The laptop found the new server once you cleared the old address.");
        box.append(btn("Try another task",commandDirectory));
      }else{
        const [hint,label,command]=steps[i];
        write((i+1)+" of "+steps.length+" · "+hint);
        box.append(btn(label,()=>{box.remove();run(command);next(i+1)}));
      }
      output.append(box);
      output.scrollTop=output.scrollHeight;
      box.firstChild.focus({preventScroll:true});
    }
    next(0);
  }
  let previousApp=false;
  function leaveConsole(){
    if(previousApp && manager.windows.size)manager.resume();
    else returnHome();
    previousApp=false;
  }
  function consoleView(destination) {
    if(!shell.classList.contains("osConsole"))previousApp=!viewer.hidden;
    rememberSurface("console");
    if(!replaying){
      const url=new URL(location.href);
      url.searchParams.delete("case");url.searchParams.delete("open");
      if(destination==="netlab"){
        url.searchParams.delete("view");
        url.searchParams.set("open","netlab");
      }else url.searchParams.set("view","terminal");
      history.replaceState({...history.state,appKey:null},"",url);
    }
    manager.hide();
    one("#osResume").hidden=!manager.windows.size;
    showWindowLayer();
    setConsole(true);
    if(!output.childElementCount){
      write("What would you like to try?");
      const start=el("div");
      start.className="firstTasks";
      for(const [label,action] of [
        ["Fix a website that won’t load",startWalkthrough],
        ["Test your reaction time",()=>run("lights")],
        ["Browse all commands",commandDirectory]
      ])start.append(btn(label,action));
      output.append(start);
    }
    input.focus({preventScroll:true});
  }
  const saveKey="vivekos.layout.v1";
  let restore=false, intro=preference("startup")!=="off", initialized=false;
  try {
    restore=localStorage.getItem(saveKey)!==null;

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
    if(!desktop.dataset.photo&&Object.hasOwn(worldNames,data.world))setWorld(data.world);
    for(const pair of data.apps.slice(0,8)){
      if(!Array.isArray(pair))continue;
      const [key,mode]=pair,item=findApp(key);
      if(item && typeof item.action==="string" && item.action.startsWith("/") && item.key!=="resume")
        manager.open(item,["left","right","free","full"].includes(mode)?mode:"free");
    }
  }
  const glance=one("#glance"), slide=one("#slide");
  function pref(key,fallback){
    try{return localStorage.getItem("vivekos."+key)??fallback}catch{return fallback}
  }
  function save(key,value){try{localStorage.setItem("vivekos."+key,String(value))}catch{}}
  const plane=one("#widgetPlane");
  function showWindowLayer(){
    browser.hidden=true;
    if(!plane.contains(glance))plane.append(glance);
  }
  const widgetBounds=()=> (browser.hidden?plane:browser).getBoundingClientRect();
  const touchLayout=matchMedia("(max-width:760px), (max-height:480px)");
  const refreshVisibility=()=>{
    glance.hidden=pref("glance",touchLayout.matches&&!["worldNow","next8","utcClock","markets8"].some(id=>pref("tile."+id)==="on")?"off":"on")==="off";
  };
  refreshVisibility();
  touchLayout.addEventListener("change",()=>{refreshVisibility();updateGlance();positionWidgets()});
  const cities=["London","Tokyo","New York","Kolkata"];
  const zones=["Europe/London","Asia/Tokyo","America/New_York","Asia/Kolkata"];
  let city=pref("city","London");
  function updateGlance(){
    if((browser.hidden && manager.compact.matches)||glance.hidden||document.hidden||!shell.classList.contains("os")||(!browser.hidden&&browser.classList.contains("library5")))return;
    const now=new Date(),format=timeZone=>now.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone});
    const key=city+Math.floor(now.getTime()/60000);
    if(glance.dataset.minute!==key){
    glance.dataset.minute=key;
    one("#today8").textContent=now.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
    one("#local8").textContent=format();
    one("#utcClock strong").textContent=format("UTC");
    one("#utcClock small").textContent=now.toLocaleDateString("en-US",{timeZone:"UTC",weekday:"short",day:"numeric",month:"short"});
    one("#abroad8").textContent=city+" · "+format(zones[cities.indexOf(city)]);
    }
    if(one("#next8").hidden)return;
    const race=raceClock();
    if(one("#next8 strong").textContent!==race.label)one("#next8 strong").textContent=race.label;
    one("#next8 small").textContent=race.timer;
  }
  one("#markets8").onclick=()=>one("#showTape").click();
  // Each widget retains its relative location in the usable desktop.
  const widgets=[...glance.children];
  const widgetNames={worldNow:"World clock and weather",next8:"Next race",markets8:"Markets",utcClock:"UTC clock"};
  for(const tile of widgets)tile.hidden=pref("tile."+tile.id,tile.hidden?"off":"on")==="off";
  function sizeGrid(){
    const count=widgets.filter(t=>!t.hidden).length;
    glance.style.setProperty("--tiles",Math.max(1,count));
    glance.classList.toggle("empty",!count);
  }
  sizeGrid();
  const smallWidgetLayout=matchMedia("(max-width:1040px)");
  const positionKey=()=>smallWidgetLayout.matches?"positions.mobile":"positions";
  function loadPositions(){
    try{return JSON.parse(pref(positionKey(),"{}"))||{}}catch{return {}}
  }
  let places=loadPositions();
  smallWidgetLayout.addEventListener("change",()=>{places=loadPositions();positionWidgets()});
  const keep=n=>Math.max(0,Math.min(1,n));
  // Project a drop onto the desktop grid, favoring nearby edges and equal gutters.
  function snapBox(x,y,width,height,base,occupied){
    const gap=12, step=16, maxX=Math.max(0,base.width-width), maxY=Math.max(0,base.height-height);
    function choices(v,max,starts,ends){
      const anchors=[Math.min(gap,max),Math.max(0,max-gap),...starts,...ends].filter(n=>n>=0&&n<=max);
      const nearest=anchors.reduce((a,b)=>Math.abs(v-b)<Math.abs(v-a)?b:a);
      const grid=Math.max(0,Math.min(max,gap+step*Math.round((v-gap)/step)));
      const preferred=Math.abs(v-nearest)<=gap?nearest:grid;
      return [preferred,...anchors,grid];
    }
    const xs=choices(x,maxX,occupied.flatMap(r=>[r.x,r.x+r.width-width]),occupied.flatMap(r=>[r.x-width-gap,r.x+r.width+gap]));
    const ys=choices(y,maxY,occupied.flatMap(r=>[r.y,r.y+r.height-height]),occupied.flatMap(r=>[r.y-height-gap,r.y+r.height+gap]));
    let best,score=Infinity;
    for(const left of xs)for(const top of ys){
      const distance=(left-xs[0])**2+(top-ys[0])**2;
      if(distance>=score)continue;
      if(occupied.some(r=>left<r.x+r.width+gap-.5&&left+width+gap>r.x+.5&&top<r.y+r.height+gap-.5&&top+height+gap>r.y+.5))continue;
      best={x:left,y:top,width,height};score=distance;
    }
    return best;
  }
  function positionWidgets(dropped){
    if(!dropped && !Object.keys(places).length && !widgets.some(tile=>tile.style.translate))return;
    if(!glance.offsetWidth||(!dropped&&glance.querySelector(".moving")))return;
    const base=widgetBounds(),occupied=[],pending=[];
    // Read all geometry before committing translations. Unmoved widgets keep their slots.
    for(const tile of widgets){
      if(tile.hidden)continue;
      const r=tile.getBoundingClientRect(),[dx,dy]=tile.style.translate.split(" ").map(parseFloat);
      const box={x:r.x-base.x-(dx||0),y:r.y-base.y-(dy||0),width:r.width,height:r.height};
      const place=places[tile.id];
      if(!Array.isArray(place)||place.length!==2||!place.every(Number.isFinite)){
        occupied.push(box);tile.style.translate="";continue;
      }
      pending.push({tile,box,place});
    }
    pending.sort((a,b)=>Number(a.tile===dropped)-Number(b.tile===dropped));
    for(const {tile,box,place} of pending){
      const w=base.width-box.width,h=base.height-box.height;
      const to=snapBox(keep(place[0])*w,keep(place[1])*h,box.width,box.height,base,occupied);
      // If the remaining space is fragmented, use the non-overlapping CSS grid.
      // Retain saved coordinates so a larger desktop can restore the layout.
      if(!to){
        for(const t of widgets)t.style.translate="";
        return;
      }
      occupied.push(to);
      tile.style.translate=(to.x-box.x)+"px "+(to.y-box.y)+"px";
      if(dropped)places[tile.id]=[to.x/Math.max(1,w),to.y/Math.max(1,h)];
    }
    if(dropped)save(positionKey(),JSON.stringify(places));
  }
  function resetWidgets(){
    places={};save(positionKey(),"{}");widgets.forEach(t=>t.style.translate="");
  }
  const observer9=new ResizeObserver(()=>positionWidgets());
  observer9.observe(plane);observer9.observe(browser);observer9.observe(glance);
  for(const tile of widgets){
    observer9.observe(tile);
    tile.oncontextmenu=e=>{
      e.preventDefault();e.stopPropagation();
      manager.context(e.clientX,e.clientY,[["Remove widget",()=>setTile(tile,false)],["Edit widgets",()=>settings(true)]]);
    };
    tile.draggable=false;
    tile.title=(tile.title?tile.title+" · ":"")+"Drag to snap into place. Use Alt + arrows or double-click the grip to reset.";
    const grip=el("span","⠿");grip.className="handle9";grip.ariaHidden="true";tile.append(grip);
    let moved=false;
    tile.addEventListener("click",e=>{
      if((moved&&e.detail)||e.target===grip){e.preventDefault();e.stopImmediatePropagation()}
      moved=false;
    },true);
    grip.ondblclick=()=>{delete places[tile.id];save(positionKey(),JSON.stringify(places));positionWidgets()};
    function move(rect,base,x,y){
      const w=Math.max(1,base.width-rect.width),h=Math.max(1,base.height-rect.height);
      const px=keep((rect.x+x-base.x)/w),py=keep((rect.y+y-base.y)/h);
      places[tile.id]=[px,py];
      tile.style.translate=Math.round(px*w+base.x-rect.x+rect.tx)+"px "+Math.round(py*h+base.y-rect.y+rect.ty)+"px";
    }
    function start(){
      const r=tile.getBoundingClientRect(),[x,y]=tile.style.translate.split(" ").map(parseFloat);
      return {x:r.x,y:r.y,width:r.width,height:r.height,tx:x||0,ty:y||0};
    }
    tile.onpointerdown=e=>{
      if(movingSurfaces||e.button!==0||!e.isPrimary)return;
      moved=false;
      const r=start(),base=widgetBounds();
      const handle=e.target===grip?grip:tile;
      handle.setPointerCapture(e.pointerId);
      smoothMove(e.pointerId,handle,tile,ev=>{
        const dx=ev.clientX-e.clientX,dy=ev.clientY-e.clientY;
        if(!moved&&Math.hypot(dx,dy)<5)return;
        moved=true;move(r,base,dx,dy);
      },()=>{if(moved)positionWidgets(tile)});
    };
    tile.onkeydown=e=>{
      if(!e.altKey||!e.key.startsWith("Arrow"))return;
      e.preventDefault();
      move(start(),widgetBounds(),e.key==="ArrowLeft"?-20:e.key==="ArrowRight"?20:0,e.key==="ArrowUp"?-20:e.key==="ArrowDown"?20:0);
      positionWidgets(tile);
    };
  }
  let rotating=pref("rotate","off")==="on", photoIndex=0,revision=0;
  function stopSlides(){
    revision++;slide.classList.remove("visible");rotating=false;save("rotate","off");
  }
  async function rotate(){
    if(!rotating||document.querySelector(".moving")||document.hidden||!animate||reduced.matches||!isOS()||desktop.hasAttribute("data-custom")||document.querySelector("dialog[open]"))return;
    const keys=Object.keys(photos);
    let key=keys[photoIndex++%keys.length];
    if(key===desktop.dataset.photo)key=keys[photoIndex++%keys.length];
    const token=++revision, image=new Image();
    image.src="/v3/"+key+".webp";
    try{await image.decode()}catch{return}
    if(token!==revision||!rotating||!isOS())return;
    slide.style.backgroundImage="url("+image.src+")";slide.classList.add("visible");
    setTimeout(()=>{
      if(token!==revision)return;
      desktop.dataset.photo=key;
      if(world!=="classic")setWorld("classic");
      slide.classList.remove("visible");
    },750);
  }
  setInterval(rotate,10000);
  function setTile(tile,on){
    tile.hidden=!on;
    save("tile."+tile.id,on?"on":"off");
    if(on){glance.hidden=false;save("glance","on")}
    sizeGrid();updateGlance();positionWidgets();
  }

  function settings(widgetsOnly=false){
    widgetsOnly=widgetsOnly===true;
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
    options.append(el("h3","Desktop"));
    const styleLabel=el("label","Appearance ");
    styleLabel.append(window.appearancePicker());options.append(styleLabel);
    if(widgetsOnly)options.replaceChildren(el("p","Turn a widget on to add it, or off to remove it. Drag widgets to move them."));
    else options.append(el("h3","Desktop widgets"));
    toggle("Show desktop widgets",!glance.hidden,on=>{glance.hidden=!on;save("glance",on?"on":"off");updateGlance();positionWidgets()});
    const master=options.lastChild.querySelector("input");
    for(const tile of widgets)toggle(widgetNames[tile.id],!tile.hidden,on=>{
      setTile(tile,on);master.checked=!glance.hidden;
    });
    options.append(btn("Reset widget positions",resetWidgets));
    if(widgetsOnly){
      options.append(btn("Done",()=>panel.close()),feedback);
      show("Edit widgets",options);
      return;
    }
    const zone=el("label","World clock"),pick=el("select");
    cities.forEach(c=>pick.add(new Option(c,c,false,c===city)));
    pick.onchange=()=>{city=pick.value;save("city",city);updateGlance()};
    zone.append(pick);options.append(zone);
    toggle("Rotate wallpapers every 10 seconds",rotating,on=>{if(on){rotating=true;save("rotate","on");rotate()}else stopSlides()});
    if(reduced.matches||!animate)options.append(el("small","Wallpaper rotation pauses with reduced motion."));
    options.append(btn("Choose wallpaper",()=>{panel.close();browse("Scenes")}),btn(one("#marketBar").hidden?"Show market ticker":"Hide market ticker",()=>{panel.close();one("#showTape").click()}),el("h3","Startup and effects"));
    toggle("Reopen my apps next time",restore,value=>{
      restore=value;
      if(!saveSession()){restore=!value;throw Error();}
    });
    toggle("Click ripples on desktop controls",timing.ripples(),timing.setRipples);

    toggle("Show startup once per tab",intro,value=>{
      preference("startup",value?"on":"off");intro=value;
    });
    const replay=btn("Replay race start",()=>{panel.close();power.start(true)});
    replay.disabled=reduced.matches||!animate;
    if(replay.disabled)replay.textContent="Race start disabled by motion settings";
    const more=el("details");
    more.append(el("summary","Keyboard shortcuts and privacy"),el("p","Press Esc to go back, Ctrl or ⌘ + K to search, or Alt + Shift + W to switch windows. Double-click a title bar to maximize."),el("p","App names and layouts stay on this device. Form entries and terminal history are excluded. Opening the market ticker connects to TradingView. Quotes may be delayed."));
    options.append(replay,btn("Arrange apps",layout.edit),btn("Display preferences",display),more,feedback);
    const label=el("label","Style"),select=el("select");
    select.id="saverStyle";
    for(const [value,name] of [["rain","Code rain"],["clock","Clock"]])
      select.add(new Option(name,value,false,power.style()===value));
    select.onchange=()=>power.setStyle(select.value);
    label.append(select);
    const preview=btn("Preview screensaver",()=>{panel.close();power.preview()});
    preview.id="previewSaver";
    options.append(el("h3","Screensaver"),label);
    toggle("Start after 3 minutes of inactivity",power.idle(),power.setIdle);
    options.append(preview,feedback);
    show("VivekOS settings",options);
  }
  function clock(){
    const now=new Date();
    const hour=now.getHours();
    const month=now.getMonth();
    desktop.dataset.season=["winter","spring","summer","autumn"][Math.floor(((month+1)%12)/3)];
    desktop.dataset.period=hour<6||hour>=21?"night":hour<17?"day":"dusk";
    const format={hour:"numeric",minute:"2-digit"};
    one("#clock").textContent=one("#deskTime").textContent=now.toLocaleTimeString([],format);
    one("#deskDate").textContent=now.toLocaleDateString([], {weekday:"long",month:"long",day:"numeric"});
    one("#shortDate").textContent=now.toLocaleDateString([], {weekday:"short",month:"short",day:"numeric"});
    one("#deskDate").dateTime=one("#deskTime").dateTime=now.toISOString();
  }
  window.addEventListener("pagehide",()=>{if(isOS())saveSession();});
  function startDesktop(){
    timing.start();clock();timer=setInterval(clock,15000);
    if(!initialized){
      initialized=true;
      let initial="classic";
      try{initial=localStorage.getItem("vivekos.wall")||initial;}catch{}
      if(world==="classic"){
        if(Object.hasOwn(photos,initial))setPhoto(initial);
        else setWorld(Object.hasOwn(worldNames,initial)?initial:"classic");
      }
      if(restore)restoreSession();
    }
    window.syncDesktopScene();
    power.start();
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
    if(!one("#bootScreen").open)desktop.focus({preventScroll:true});
  }
  function exit(){expand(false);}
  window.leaveDesktop=()=>{
    loadExercises();
    power.stop();timing.stop();saveSession();clearInterval(timer);manager.hide();
    const url = new URL(location.href);
    if(history.state?.vivekSurface)history.replaceState(null,"");
    if (url.hash === "#terminal-os") url.hash = "";
    if (url.searchParams.get("view") === "terminal") url.searchParams.delete("view");
    if (url.href !== location.href) history.replaceState(null, "", url);
    desktop.hidden=true;
    setConsole(false);
    shell.classList.remove("os");
    route(false);
    placeScene();
    (previousFocus?.closest(".shell") ? previousFocus : launch).focus({preventScroll:true});
  };
  window.syncDesktopScene=()=>{
    one("#backDesk").textContent=isOS()?"← Desktop":"← Portfolio";
    desktop.toggleAttribute("data-custom",world!=="classic");
    if(world!=="classic")delete desktop.dataset.photo;
    one("#wallMenu").title="Wallpaper · "+(photos[desktop.dataset.photo]||worldNames[world]);
    one("#osView").hidden=one("#osPause").hidden=world==="classic";
    const playback=one("#osPause");
    playback.title=playback.ariaLabel=playback.querySelector("span").textContent=frozen?"Play":"Pause";
    playback.querySelector("path").setAttribute("d",frozen?"M6 4v16l13-8Z":"M8 5v14M16 5v14");
  };
  launch.hidden=nested;

  function website(){
    const target=new URL(location.href);target.searchParams.delete("open");target.searchParams.delete("case");target.hash="";target.searchParams.set("view","site");history.replaceState(null,"",target);
    exit();
    if(!location.hash)window.scrollTo(0,0);
  }
  launch.onclick=()=>{

    const url=new URL(location.href);
    if(url.searchParams.get("view")==="site"){url.searchParams.delete("view");history.replaceState(null,"",url);}
    enter();
  };
  try{desktop.toggleAttribute("data-dusk",localStorage.getItem("vivekos.dusk")==="on");}catch{}
  function launchDesk(key){
    const item=findApp(key);
    if(!item || nested)return;
    if(!isOS())enter();
    open(item);
  }
  const routes=new Map([...registry.values()].filter(a=>typeof a.action==="string"&&a.action.startsWith("/")&&!a.action.includes("#")).map(a=>[a.action,a.key]));
  one("#clock").onclick=()=>launchDesk("calendar");
  one("[data-case-launch]").onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();openCase("pace");
  };
  for(const a of document.querySelectorAll("#projectLinks a")){
    const icon=appArtwork(a.dataset.desk||"race");
    icon.setAttribute("aria-hidden","true");a.prepend(icon);
  }
  one("#launchpad .way").addEventListener("click",e=>{
    const a=e.target.closest("a");
    if(!a||a.origin!==location.origin||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
    if(a.pathname==="/"){e.preventDefault();returnHome()}
    else if(!a.dataset.desk && routes.has(a.pathname)){e.preventDefault();launchDesk(routes.get(a.pathname))}
  });
  for(const link of document.querySelectorAll("[data-desk]")){
    link.addEventListener("click",e=>{
      if(nested || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
      e.preventDefault();
      launchDesk(link.dataset.desk);
    });
  }
  const dispatch=["support","security","outage","data","pace","finish"];
  function openCase(id){
    launchDesk("triage");
    const w=manager.windows.get("triage");
    if(!w)return;
    const route="/triage/#"+id;
    const url=new URL(location.href);
    url.searchParams.delete("open");url.searchParams.set("case",id);
    history.replaceState({...history.state,appKey:"triage"},"",url);
    w.frame.src=route;
    w.win.querySelector(".windowBar a").href=route;
  }
  const previews = [
    ["security","Security","Would you close this alert?","PowerShell ran an encoded command. The parent process is missing.","Investigate"],
    ["outage","Network","The site is up. Why can’t you reach it?","The IP address works, but the name fails. Compare two DNS resolvers.","Find the cause"],
    ["support","IT support","Is the disk really full?","15% free. A 10% alert threshold. Change the policy to reproduce the warning.","Check the rule"],
    ["data","Data","Can you trust a 95% score?","Twenty tickets have no deadline. See how the missing data changes the result.","Check the score"],
    ["pace","Race Intelligence","Where did the driver lose 0.8 seconds?","The faster driver took the pit entry. Compare both routes before calling it.","Compare laps"]
  ];
  // Calendar snapshot from Race Intelligence. Use local calendar days, including across DST.
  const weekends=season27.map(r=>[r.start_date,r.end_date]);
  const visit=new Date();
  const day=Date.UTC(visit.getFullYear(),visit.getMonth(),visit.getDate());
  const dateKey=new Date(day).toISOString().slice(0,10);
  const race=weekends.some(([start,end])=>start<=dateKey && dateKey<=end);
  const offset=(day-Date.UTC(2027,0,1))/86400000;
  const featured=race?4:((offset%5)+5)%5;
  let selected=featured;
  desktop.toggleAttribute("data-race",race);
  function raceTick(){
    if(document.hidden||desktop.hidden||browser.hidden||!browser.classList.contains("library5"))return;
    const {label,timer}=raceClock();
    one("#gpName").textContent=label;
    one("#gpTime").textContent=timer;
  }
  function updateRaceTime(){
    if(browser.classList.contains("library5"))raceTick();
    else updateGlance();
  }
  updateRaceTime();
  setInterval(updateRaceTime,1000);
  document.addEventListener("visibilitychange",updateRaceTime);

  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    ["id -un","echo $USER","whoami"].forEach((command,i)=>{
      setTimeout(()=>{
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches && !document.hidden)
          one("#promptText").textContent=command;
      },(i+1)*1500);
    });
  }
  function preview(step){
    selected=(selected+step+previews.length)%previews.length;
    const [id,area,title,description,action]=previews[selected];
    one("#casePicker").dataset.topic=id;
    one("#caseLabel").textContent=area;
    one("#caseQuestion").textContent=title;
    one("#caseSignal").textContent=description;
    one(".caseLaunch").textContent=action+" →";
    one(".caseLaunch").href="/triage/#"+id;
    one("#caseDots").replaceChildren(...previews.map((_,i)=>{
      const dot=el("i");
      if(i===selected)dot.className="selected";
      return dot;
    }));
  }
  one("#prevCase").onclick=()=>preview(-1);
  one("#nextCase").onclick=()=>preview(1);
  one(".caseLaunch").onclick=e=>{
    if(nested || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    e.preventDefault();
    openCase(previews[selected][0]);
  };
  preview(0);
  const groups=one("#groups9"), categoryPicker=one("#filters9"), find=one("#find9");
  let scope="All";
  const results=one("#results9"),views=one("#viewChoices"),moreViews=one("#moreViews");
  function toggleViews(open){
    views.hidden=!open;moreViews.setAttribute("aria-expanded",String(open));
  }
  moreViews.onclick=()=>toggleViews(views.hidden);
  document.addEventListener("pointerdown",e=>{
    if(!views.hidden&&!e.target.closest("#viewChoices,#moreViews"))toggleViews(false);
  });
  function setAppView(mode){
    const rows=mode==="list";
    results.classList.toggle("appRows",rows);
    one("#appGrid").setAttribute("aria-pressed",String(!rows));
    one("#appList").setAttribute("aria-pressed",String(rows));
  }
  for(const mode of ["grid","list"]){
    one(mode==="grid"?"#appGrid":"#appList").onclick=()=>{
      save("launcherLayout",mode);setAppView(mode);toggleViews(false);filterApps();moreViews.focus();
    };
  }
  function filterApps(){
    const words=find.value.toLowerCase().trim().split(/\s+/);
    const favorites=scope==="All"&&!find.value.trim()&&!results.classList.contains("appRows");
    const pinned=new Set([...list.children].map(row=>row.dataset.pin));
    // Exact names win over descriptions and paired workspaces.
    const query=find.value.trim().toLowerCase();
    const rank=icon=>!query?0:icon.dataset.key===query||icon.textContent.toLowerCase()===query?0:
      icon.textContent.toLowerCase().startsWith(query)?1:2;
    const ordered=[...groups.children].sort((a,b)=>rank(a)-rank(b)||Number(a.dataset.index)-Number(b.dataset.index));
    groups.replaceChildren(...ordered);
    let total=0;
    for(const icon of groups.children){
      const show=!(scope==="All"&&(icon.dataset.group==="Wallpapers"||(!query&&icon.dataset.shortcut)))&&!(favorites&&pinned.has(icon.dataset.key))&&
        (scope==="All"||scope===icon.dataset.group)&&words.every(w=>icon.dataset.match.includes(w));
      icon.hidden=!show;
      if(show)total++;
    }
    for(const button of categoryPicker.children)
      button.setAttribute("aria-pressed",String(button.textContent===scope));
    results.scrollTop=0;
    list.parentNode.classList.toggle("filtered",!favorites);
    one("#empty9").hidden=!!total||favorites;
    const count=total+(favorites?pinned.size:0);
    one("#matchCount").textContent=count+(count===1?" app":" apps");
    browser.scrollTop=0;
  }
  function buildApps(){
    setAppView(pref("launcherLayout","grid"));
    if(groups.children.length)return;
    const favorites=new Map(pins.map(([key,name])=>[key,name]));
    const labels={Portfolio:"Portfolio",Projects:"Projects",Labs:"Labs",Tools:"Tools",Arcade:"Games",Scenes:"Wallpapers"};
    for(const label of ["All",...Object.values(labels)]){
      const choice=btn(label,()=>{
        scope=label;filterApps();
        choice.scrollIntoView({inline:"nearest",block:"nearest"});
      });
      categoryPicker.append(choice);
    }
    const seen=new Set(),rows=[];
    for(const item of entries){
      const title=labels[item.group];
      if(!title||seen.has(item.key))continue;
      seen.add(item.key);
      const label=favorites.get(item.key)||item.name;
      const pdf=item.key==="resume",external=String(item.action).startsWith("https:");
      const row=pdf||external?linkTo("",item.action):btn("",()=>open(item));
      if(pdf)row.download="Vivek-Patel.pdf";
      if(external){row.target="_blank";row.rel="noopener noreferrer"}
      row.dataset.key=item.key;row.dataset.group=title;
      if(item.key.startsWith("pair-")||["desktop","arrange","website","wallpapers","mission"].includes(item.key))row.dataset.shortcut="true";
      row.dataset.match=[item.key,label,item.name,item.detail,title].join(" ").toLowerCase();
      row.setAttribute("aria-description",item.detail);
      row.append(appArtwork(item.key),el("strong",label));
      rows.push({label,row});
    }
    rows.sort((a,b)=>a.label.localeCompare(b.label,"en",{numeric:true}));
    rows.forEach(({row},index)=>{row.dataset.index=index;groups.append(row)});
  }
  find.oninput=filterApps;
  function visibleApps(){
    return [...results.querySelectorAll("[data-pin],[data-key]")].filter(n=>n.offsetWidth);
  }
  find.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==="Enter"){e.preventDefault();e.stopPropagation();visibleApps()[0]?.click();}
    if(e.key==="ArrowDown"){e.preventDefault();visibleApps()[0]?.focus()}
  };
  results.addEventListener("keydown",e=>{
    if(!e.key.startsWith("Arrow")||e.altKey||e.metaKey||e.ctrlKey)return;
    const apps=visibleApps(),index=apps.indexOf(e.target);
    if(index<0)return;
    const cols=results.classList.contains("appRows")?1:Number(getComputedStyle(browser).getPropertyValue("--cols"));
    e.preventDefault();
    const next=index+({ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols})[e.key];
    if(next<0)find.focus();else apps[next]?.focus();
  });
  browser.addEventListener("click",e=>{
    if(e.target===browser&&browser.classList.contains("library5"))returnHome();
  });
  one("#close9").onclick=returnHome;
  function library(){
    rememberSurface("library");
    browse("Home");
    browser.classList.add("library5");
    raceTick();buildApps();toggleViews(false);categoryPicker.scrollLeft=0;scope="All";find.value="";filterApps();
    one("#osCount").textContent="Favorites";
    if(matchMedia("(pointer:fine)").matches)find.focus({preventScroll:true});
    else one("#close9").focus({preventScroll:true});
  }
  one("#preferences5").onclick=settings;
  one("#browseAll").onclick=()=>{browse("Portfolio");search.focus()};
  for(const [key,label] of [["apps","Projects"],["console","Terminal"],["notebook","Notes"],["settings","Settings"],["website","Standard"],["more","All apps"]]){
    const shortcut=btn("",key==="more"?library:key==="website"?website:()=>launchDesk(key));
    if(key==="more")shortcut.id="homeApps";
    if(key==="console")shortcut.id="launchTerminal";
    shortcut.dataset.quick=key;
    shortcut.title=label;
    if(key==="website")shortcut.title=shortcut.ariaLabel="Standard portfolio";
    shortcut.append(appArtwork(key),el("span",label));
    one("#shelf5").append(shortcut);
  }
  const welcome=one("#launchpad"),bar=one("#titleStrip"),restoreButton=one("#restoreWelcome");
  function centerWelcome(){welcome.style.translate=""}
  one("#shelf5").prepend(restoreButton);
  restoreButton.replaceChildren(appArtwork("desktop"),el("span","Home"));restoreButton.hidden=false;restoreButton.title="Return to portfolio";
  function restoreWelcome(){
    welcome.classList.remove("tucked");restoreButton.hidden=false;
  }
  function tuck(close){
    if(close){centerWelcome();welcome.classList.remove("zoomed")}
    welcome.classList.add("tucked");restoreButton.hidden=false;
    restoreButton.title=close?"Open portfolio":"Restore portfolio";
    restoreButton.focus();positionWidgets();
  }
  function zoomWelcome(){
    centerWelcome();welcome.classList.toggle("zoomed");
  }
  one("#closeWelcome").onclick=()=>tuck(true);
  function labelMinimize(){
    const button=one("#minWelcome");
    button.textContent=touchLayout.matches?"Hide":"−";
    button.title=button.ariaLabel=touchLayout.matches?"Hide portfolio":"Minimize portfolio";
  }
  labelMinimize();touchLayout.addEventListener("change",labelMinimize);
  one("#minWelcome").onclick=()=>tuck(false);
  one("#zoomWelcome").onclick=zoomWelcome;
  restoreButton.onclick=returnHome;
  bar.ondblclick=e=>{if(!e.target.closest("button"))zoomWelcome()};
  bar.onpointerdown=e=>{
    if(!e.isPrimary||movingSurfaces||e.button!==0||e.target.closest("button")||welcome.classList.contains("zoomed")||innerWidth<850)return;
    const frame=welcome.getBoundingClientRect(),bounds=browser.getBoundingClientRect();
    if(frame.height>bounds.height)return;
    const [x,y]=welcome.style.translate.split(" ").map(parseFloat);
    const clamp=(delta,min,max)=>Math.max(min,Math.min(max,delta));
    bar.setPointerCapture(e.pointerId);
    smoothMove(e.pointerId,bar,welcome,ev=>{
      const dx=clamp(ev.clientX-e.clientX,bounds.left-frame.left,bounds.right-frame.right);
      const dy=clamp(ev.clientY-e.clientY,bounds.top-frame.top,bounds.bottom-frame.bottom);
      welcome.style.translate=((x||0)+dx)+"px "+((y||0)+dy)+"px";
    });
  };
  window.addEventListener("resize",centerWelcome);
  const menu=one("#menuStrip");
  function dismiss(except){
    for(const d of menu.querySelectorAll("details[open]"))if(d!==except)d.open=false;
  }
  document.addEventListener("click",e=>dismiss(e.target.closest("#menuStrip summary")?.parentElement),true);
  menu.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();e.target.closest("details").querySelector("summary").focus();dismiss()}
  });
  one("#chooseScene").onclick=()=>browse("Scenes");
  one("#themeToggle").onclick=()=>applyLook(document.documentElement.dataset.look==="light"?"dark":"light");
  one("#replayStart").onclick=()=>reduced.matches||!animate?settings():power.start(true);
  one("#classicView").onclick=website;
  one("#showWelcome").onclick=returnHome;
  one("#manageWindows").onclick=()=>switcher.click();


  window.addEventListener("message",e=>{
    if(e.origin!==location.origin||!isOS()||!Array.from(manager.windows.values()).some(w=>w.frame.contentWindow===e.source))return;
    if(typeof e.data?.desktopWeather==="string"&&manager.windows.get("widgets")?.frame.contentWindow===e.source){
      one("#weather8").textContent=e.data.desktopWeather.slice(0,70)+" local";
      return;
    }
    const dest=e.data?.portfolioRoute;
    if(dest==="/")returnHome();
    const key=routes.get(dest);
    if(key)launchDesk(key);
  });
  const term=one("#consolePane"),handle=one("#termBar");
  function resetTerm(){term.style.removeProperty("left");term.style.removeProperty("top")}
  function enlarge(){
    const large=term.classList.toggle("maxTerm");
    one("#termZoom").title=one("#termZoom").ariaLabel=large?"Restore Terminal size":"Maximize Terminal";
    resetTerm();
  }
  one("#termZoom").onclick=enlarge;
  one("#termClose").onclick=()=>{
    term.classList.remove("maxTerm");resetTerm();
    term.style.removeProperty("width");term.style.removeProperty("height");
    one("#termZoom").title=one("#termZoom").ariaLabel="Maximize Terminal";
    leaveConsole();
  };
  one("#termMin").onclick=()=>{
    leaveConsole();one("#launchTerminal").classList.add("parked");
    if(viewer.hidden)one("#launchTerminal").focus();
  };
  handle.ondblclick=e=>{if(!e.target.closest("button"))enlarge()};
  handle.onpointerdown=e=>{
    if(!e.isPrimary||movingSurfaces||e.button!==0||e.target.closest("button")||term.classList.contains("maxTerm")||innerWidth<=720)return;
    const r=term.getBoundingClientRect();
    const bottom=one("#shelf5").getBoundingClientRect().top-6;
    handle.setPointerCapture(e.pointerId);
    smoothMove(e.pointerId,handle,term,ev=>{
      const clamp=(n,max)=>Math.max(0,Math.min(n,max));
      const w=r.width,h=r.height;
      term.style.translate=(clamp(r.x+ev.clientX-e.clientX,innerWidth-w)-r.x)+"px "+(54+clamp(r.y-54+ev.clientY-e.clientY,bottom-h-54)-r.y)+"px";
    },()=>{
      const end=term.getBoundingClientRect();term.style.translate="";
      term.style.left=end.x+end.width/2+"px";term.style.top=end.y+end.height/2+"px";
    });
  };
  window.addEventListener("resize",resetTerm);
  const resizeTerm=new ResizeObserver(()=>{
    if(!shell.classList.contains("osConsole")||term.classList.contains("maxTerm"))return;
    const r=term.getBoundingClientRect();
    if(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight)resetTerm();
  });
  resizeTerm.observe(term);
  matchCommands();
  function openRequestedDesktop(){
    if(nested)return;
    const params=new URLSearchParams(location.search);
    const direct=location.hash==="#terminal-os" || (!location.hash && params.get("view")==="terminal");

    const landing=!location.hash && !params.has("view") && !params.has("role") && !params.has("build");
    if(!isOS() && (direct || landing))enter();
    else if(isOS() && location.hash && !direct)exit();
  }
  window.addEventListener("hashchange",openRequestedDesktop);
  window.addEventListener("pageshow",e=>{if(e.persisted)openRequestedDesktop();});
  const initialQuery=new URLSearchParams(location.search);
  openRequestedDesktop();
  // A collapsed case may not intersect until its demo is initialized.
  function loadExercises(){
    window.loadPortfolioExercises();
  }
  if(!isOS())loadExercises();
  raceTick();
  const request=initialQuery.get("open");
  if(!nested && (request==="netlab" || (typeof findApp(request)?.action==="string" && findApp(request).action.startsWith("/")))){
    if(!isOS())enter();
    if(request==="netlab"){consoleView("netlab");run("netlab")}
    else launchDesk(request);
  }
  const target=initialQuery.get("case");
  if(!nested && dispatch.includes(target))openCase(target);
  if(!nested && !request && !target && initialQuery.get("view")==="terminal" && isOS())consoleView();
  delete document.documentElement.dataset.starting;
  one("#consoleHome").onclick=one("#osHome").onclick=returnHome;
  one("#osBack").onclick=()=>browse(category==="Home"?"Portfolio":category);
  one("#wallMenu").onclick=()=>browse("Scenes");
  one("#osExit").onclick=website;
  one("#phoneConsole").onclick=one("#osShell").onclick=consoleView;
  one("#osResume").onclick=manager.resume;
  one("#exploreFiles").onclick=()=>open(findApp("explorer"));
  one("#netApp").onclick=()=>open(findApp("speed"));
  one("#notesApp").onclick=()=>open(findApp("notebook"));
  one("#osOptions").onclick=settings;
  desktop.oncontextmenu=e=>{
    if(e.target.closest("input,a,button,iframe,.window"))return;
    e.preventDefault();
    manager.context(e.clientX,e.clientY,[["Applications",library],["Edit widgets",()=>settings(true)],["Console",consoleView],["Arrange apps",layout.edit],
      ["Wallpapers",()=>browse("Scenes")],["Settings",settings]]);
  };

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
    if(["practice","calendar","widgets","f1","markets","clocks","builds","feedback"].includes(cmd)){
      const key=cmd==="f1"?"calendar":["markets","clocks"].includes(cmd)?"widgets":cmd;
      if(nested)return false;
      if(!isOS())enter();
      browse("Home");launchDesk(key);return true;
    }
    if(!isOS())return false;
    if(cmd==="cases" || cmd==="case" || cmd==="triage"){
      if(!args.length){launchDesk("triage");return true;}
      const id=dispatch.slice(0,5)[Number(args[0])-1] || (args[0]==="dns"?"outage":args[0]);
      if(dispatch.includes(id))openCase(id);
      else write("Try case 1–5, case dns, case security, case data or case pace.");
      return true;
    }
    if(cmd==="progress"){openCase("finish");return true;}
    if(cmd==="dusk"){
      const active=desktop.toggleAttribute("data-dusk");
      try{localStorage.setItem("vivekos.dusk",active?"on":"off");}catch{}
      returnHome();
      return true;
    }
    if(cmd==="appearance" || cmd==="light" || cmd==="dark"){
      const mode=cmd==="appearance"?args[0]:cmd;
      if(["light","dark","system"].includes(mode)){window.applyLook(mode);write("Appearance · "+mode)}
      else write("Try appearance light, appearance dark or appearance system.");
      return true;
    }
    if(cmd==="pitstop"){
      write("Box, box! Two seconds to change your mind. Try case pace.");
      return true;
    }
    if(cmd==="help")write("VivekOS · case 1–5, progress, brief, pulse. Type guide for more.");
    if(cmd==="guide"){
      write("netlab · ipconfig /all · calendar · widgets · practice · case 1–5 · progress · brief · pulse · journal · mission · home · dusk");
      return true;
    }
    if(cmd==="mission"){switcher.click();return true;}
    if(cmd==="sysmon"){systemMonitor(manager);return true;}
    if(cmd==="home"||cmd==="desktop"){returnHome();return true;}
    if(cmd==="website"){website();return true;}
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
    if(!isOS() || document.querySelector(".osCurtain:not(#bootScreen)[open]") || panel.open || document.body.classList.contains("immersive"))return;
    if(e.key==="Escape" && one("#bootScreen").open){e.preventDefault();one("#skipBoot").click();return;}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
      e.preventDefault();e.stopImmediatePropagation();palette();return;
    }
    manager.shortcuts(e);
    if(e.key==="Escape"){
      if(e.target.closest("#vp-privacy-host"))return;
      e.stopImmediatePropagation();
      if(e.repeat)return;
      if(!views.hidden){toggleViews(false);moreViews.focus()}
      else if(!one("#desktopMenu").hidden)one("#desktopMenu").hidden=true;
      else if(shell.classList.contains("osConsole")&&!guide.hidden){e.preventDefault();one("#dismiss").click();}
      else if(shell.classList.contains("osConsole")){e.preventDefault();leaveConsole();}
      else if(!viewer.hidden){e.preventDefault();manager.minimizeCurrent();}
      else if(browser.classList.contains("library5")&&(find.value||scope!=="All")){find.value="";scope="All";filterApps();find.focus()}
      else if(search.value){search.value="";render();}
      else if(menu.querySelector("details[open]"))dismiss();
      else if(welcome.classList.contains("tucked")||category!=="Home"||browser.classList.contains("library5"))returnHome();
      else e.preventDefault();
    }else if(e.key==="/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input,select,textarea,[contenteditable]")){
      e.preventDefault();e.stopImmediatePropagation();
      palette();
    }
  },true);
})();
