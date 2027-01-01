"use strict";
(()=>{
  const get=s=>document.querySelector(s), list=get("nav"), view=get("section"), query=get("input"), notes=get("pre");
  const repo=new Map(window.portfolioApps.map(a=>[a.repo,{name:a.repo,title:a.name,language:a.stack}]));
  let current,source="Portfolio selection",request;
  function select(item){
    request?.abort();
    current=item.name;
    for(const row of list.children)row.setAttribute("aria-pressed",row.dataset.repo===current);
    get("h2").textContent=item.title||item.name;
    get("article p").textContent=[item.description,item.language,item.pushed_at&&"Updated "+new Date(item.pushed_at).toLocaleDateString()].filter(Boolean).join(" · ");
    get("#source").href="https://github.com/Vivekp088/"+encodeURIComponent(current);
    get("#read").disabled=false; notes.textContent="";
  }
  function render(){
    const term=query.value.trim().toLowerCase();
    const found=[...repo.values()].filter(r=>[r.title,r.name,r.language,r.description].join(" ").toLowerCase().includes(term));
    list.replaceChildren();
    get("#status").textContent=source+" · "+found.length+" projects";
    get("article").hidden=!found.length;
    if(!found.length){list.textContent="No matches. Try a shorter search.";return}
    for(const item of found){
      const row=document.createElement("button"),hint=document.createElement("small");
      row.textContent=item.title||item.name;row.dataset.repo=item.name;
      hint.textContent=item.language||"Repository";row.append(hint);
      row.onclick=()=>{select(item);view.classList.add("reading");get("#read").focus({preventScroll:true})};
      list.append(row);
    }
    if(!found.some(r=>r.name===current))select(found[0]);
    else for(const row of list.children)row.setAttribute("aria-pressed",row.dataset.repo===current);
  }
  get("#back").onclick=()=>{view.classList.remove("reading");list.querySelector('[aria-pressed=true]')?.focus()};
  query.oninput=()=>{view.classList.remove("reading");render()};
  // Build a text-only reading view. Repository HTML never enters the DOM.
  function showNotes(markdown){
    const body=document.createDocumentFragment();
    let code=false;
    for(const raw of markdown.split(/\r?\n/)){
      if(/^\s*(```|~~~)/.test(raw)){code=!code;continue}
      if(code){body.append(raw+"\n");continue}
      // Display untrusted README content as text only.
      const line=raw.replace(/!\[[^\]]*\]\([^)]*\)/g,"")
        .replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\*\*|`/g,"")
        .replace(/^\s*[-*+] /,"• ").replace(/&amp;/g,"&").trim();
      if(!line||/^[-|: ]+$/.test(line))continue;
      const row=document.createElement(/^#+ /.test(line)?"strong":"span");
      row.textContent=line.replace(/^#+ /,"");
      body.append(row);
    }
    notes.replaceChildren(body);
    if(!notes.textContent.trim())notes.textContent="Open Source code to see the full project notes.";
  }
  get("#read").onclick=async()=>{
    request?.abort();const controller=request=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),9000);
    notes.textContent="Loading README…";
    try{
      const r=await fetch("https://api.github.com/repos/Vivekp088/"+encodeURIComponent(current)+"/readme",{headers:{Accept:"application/vnd.github.raw+json"},credentials:"omit",referrerPolicy:"no-referrer",signal:controller.signal});
      if(!r.ok)throw Error();
      const text=await r.text();
      if(request===controller){showNotes(text);notes.scrollTop=0;notes.focus()}
    }catch{if(request===controller)notes.textContent="Couldn’t load this README. Try again or open Source code."}
    finally{clearTimeout(timeout)}
  };
  render();
  fetch("https://api.github.com/users/Vivekp088/repos?per_page=100&sort=pushed",{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(8000)})
    .then(r=>r.ok?r.json():Promise.reject()).then(rows=>{
      const visible=rows.filter(r=>r.private===false&&r.owner?.login?.toLowerCase()==="vivekp088"&&/^[\w.-]+$/.test(r.name));
      if(!visible.length)throw Error();
      const existing=new Map(repo);repo.clear();
      for(const r of visible)repo.set(r.name,{...existing.get(r.name),...r});
      source="Public GitHub repositories";render();
      if(repo.has(current)&&!notes.textContent)select(repo.get(current));
    }).catch(()=>{get("#status").textContent="GitHub unavailable · Showing portfolio projects"});
})();
