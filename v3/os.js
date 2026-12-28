"use strict";
(() => {
  const nested = window.frameElement?.id === "osApp";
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
  page("Contact", "Email, LinkedIn and contact card", () => {exit(); go("contact");}, "contact");
  page("Download Resume", "PDF", "/Vivek-Patel.pdf", "resume");
  for (const app of window.portfolioApps) add("Projects",app.name,app.stack,app.url,app.slug);
  add("Labs","Operations shift","Run a simulated shift","/shift/","shift");
  add("Labs","Enterprise IT","Accounts, access and audits","/shift/company.html","enterprise");
  add("Labs","Trace a packet","Diagnose a simulated network fault",()=>openExperiment("packet"),"packet");
  add("Labs","Pit strategy","Compare tire wear with a pit stop",()=>openExperiment("pitwall"),"pitwall");
  add("Labs","Network Diagnostics","Speed, latency, jitter and comparisons","/network/","speed");
  add("Labs","Practice cases","Choose the next troubleshooting step",()=>{exit();go("vp-trial");},"practice");
  for (const [key, title] of Object.entries({json:"JSON formatter",diff:"Text comparison",qr:"QR generator",base64:"Base64",timestamp:"Timestamp converter",hash:"File integrity"}))
    add("Tools", title, "Local utility", () => utility(key, ""), key);
  add("Tools","Display settings","Motion, contrast and type",display,"display");
  add("Tools","Saved items","Your portfolio bookmarks",shelfFromButton,"saved");
  function shelfFromButton(){one("#shelf").click();}
  add("Arcade","Lights out","Reaction test",lightsOut,"lights");
  for(const [key,[title,detail]] of Object.entries(gamesList)) add("Arcade",title,detail,()=>launchGame(key),key);
  for(const [key,title] of Object.entries(worldNames)) add("Scenes",title,key==="classic"?"Restore original artwork":"Preview scene",()=>{
    setWorld(key);
    if(key!=="classic" && !one("#osArt").clientWidth) focusSky(true);
  },key);

  const favorites = ["profile","shift","soc","packet","pitwall","journal","lights","paddock"];
  let category = "Home", activeFrame, previousFocus;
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
    one(".osHead h2").textContent = q ? "Search" : category;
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
  }
  function open(item) {
    if(typeof item.action==="function") return item.action();
    if(!item.action.startsWith("/") || item.action.startsWith("//"))return;
    unmount();
    browser.hidden=true;
    viewer.hidden=false;
    one("#osWindow strong").textContent=item.name;
    one("#osWindow a").href=item.action;
    activeFrame=document.createElement("iframe");
    activeFrame.id="osApp";
    activeFrame.title=item.name;
    activeFrame.src=item.action;
    activeFrame.referrerPolicy="no-referrer";
    activeFrame.onload=()=>{
      try {
        const child=activeFrame?.contentWindow;
        if(!child)return;
        if(child.location.pathname==="/"){
          const hash=child.location.hash;
          exit();
          if(hash) location.hash=hash;
          return;
        }
        child.addEventListener("keydown",event=>{
          if(event.key==="Escape" && !event.defaultPrevented && !child.document.querySelector("dialog[open]")) browse(category,true);
        });
      } catch { /* External navigation stays isolated by the browser. */ }
    };
    viewer.append(activeFrame);
    one("#osBack").focus();
  }
  function unmount() {
    one("#osResume").hidden=true;
    activeFrame?.remove();
    activeFrame=null;
    viewer.hidden=true;
  }
  function browse(name, preserve=false) {
    unmount();
    shell.classList.remove("osConsole");
    browser.hidden=false;
    category=name;
    if(!preserve) search.value="";
    render();
    shell.scrollTop=0;
    if(preserve) search.focus();
  }
  function consoleView() {
    if (activeFrame) {
      viewer.hidden=true;
      one("#osResume").hidden=false;
    }
    browser.hidden=true;
    shell.classList.add("osConsole");
    input.focus();
  }
  function enter(name="Home") {
    if(!isOS()){
      previousFocus=document.activeElement;
      expand(true);
      shell.classList.add("os");
      desktop.hidden=false;
      placeScene();
    }
    browse(name);
    one("#osHome").focus();
  }
  function exit(){expand(false);}
  window.leaveDesktop=()=>{
    unmount();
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
  one("#osResume").onclick=()=>{
    shell.classList.remove("osConsole");
    viewer.hidden=false;
    one("#osResume").hidden=true;
    one("#osBack").focus();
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
    if(cmd==="os"){
      if(nested){write("Open the portfolio separately to use Terminal OS.");return true;}
      const name=categories.find(n=>n.toLowerCase()===args[0]);
      enter(name);
      if(args.length&&!name){search.value=args.join(" ");render();search.focus();}
      return true;
    }
    if(!isOS())return false;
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
    if(e.key==="Escape"){
      e.stopImmediatePropagation();
      if(activeFrame && shell.classList.contains("osConsole"))one("#osResume").click();
      else if(activeFrame || shell.classList.contains("osConsole"))browse(category,true);
      else if(search.value){search.value="";render();}
      else exit();
    }else if(e.key==="/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input,select,textarea,[contenteditable]")){
      e.preventDefault();e.stopImmediatePropagation();
      if(browser.hidden)browse(category);
      search.focus();
    }
  },true);
})();
