"use strict";
const main=document.querySelector("main");
const filter=document.querySelector("input");
function render(){
  const matches=window.portfolioApps.filter(app=>(app.name+" "+app.stack).toLowerCase().includes(filter.value.trim().toLowerCase()));
  main.replaceChildren();
  document.querySelector("#count").textContent=matches.length+" of "+window.portfolioApps.length+" folders";
  for (const {name,stack,url,slug,repo} of matches){
    const folder=document.createElement("details");
    const label=document.createElement("summary");
    const tag=document.createElement("span");
    tag.textContent="./";
    label.append(tag,name);
    const info=document.createElement("p");
    info.textContent=stack;
    const links=document.createElement("nav");
    links.setAttribute("aria-label",name);
    for(const [text,path] of [["Open app",url],["Case study","/work/"+slug+"/"],["Source files","https://github.com/Vivekp088/"+repo],["Documentation","https://github.com/Vivekp088/"+repo+"#readme"]]){
      const a=document.createElement("a");
      a.href=path;a.textContent=text;
      if(path.startsWith("https:")){a.target="_blank";a.rel="noopener noreferrer";a.append(" ↗");}
      links.append(a);
    }
    folder.append(label,info,links);
    main.append(folder);
  }
}
filter.oninput=render;
render();
