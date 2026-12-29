"use strict";
const get=id=>document.getElementById(id);
const node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text||"";return e;};
const button=(text,fn)=>{const b=node("button",text);b.onclick=fn;return b;};
const folders=new Map(),stars=new Set();
const file=(name,url,kind,detail)=>({name,url,kind,detail});
const projects=window.portfolioApps.map(app=>{
  const repo="https://github.com/Vivekp088/"+app.repo;
  const files=[
    file("Open app",app.url,"APP",app.name+" · "+app.stack),
    file("Case study","/work/"+app.slug+"/","DOC",app.name),
    file("Source files",repo,"GIT",app.name+" · GitHub"),
    file("Documentation",repo+"#readme","MD",app.name+" · GitHub")
  ];
  return {name:app.name,detail:app.stack,files};
});
folders.set("Projects",projects);
folders.set("Career",[
  file("Vivek Patel · Resume","/Vivek-Patel.pdf","PDF","Download Resume"),
  file("Experience","/profile/#career","DOC","Professional timeline"),
  file("Skills","/profile/#skills","DOC","Tools and practical examples"),
  file("Education","/profile/#education","DOC","Academic background"),
  file("Contact card","/v3/Vivek-Patel.vcf","VCF","Download contact")
]);
folders.set("Journal",[
  ["evidence","An empty field is a decision"],["pace","The quickest lap I left out"],
  ["queues","What belongs in the denominator?"],["restore","Two files in, two files out. What went missing?"],
  ["route","When a matching route is the wrong route"],["stock","Why a shelf count can promise too much"]
].map(([key,name])=>file(name,"/journal/"+key+"/","DOC","Engineering journal")));
folders.set("Starred",[]);
folders.set("Text editor",[]);
const all=[...folders.values()].flat().flatMap(item=>[item,...(item.files||[])]);
let place="Projects",project=null;
function navigate(name,item=null){
  place=name;project=item;get("filter").value="";
  render();
  (get("path").hidden?get("folders").querySelector("[aria-current]"):get("path")).focus({preventScroll:true});
}
get("path").tabIndex=-1;
for(const name of folders.keys())get("folders").append(button(name,()=>navigate(name)));
function row(item){
  const wrap=node("div");wrap.className="row";
  const entry=item.files?button("",()=>navigate("Projects",item)):node("a");
  entry.className="entry";
  if(item.url){
    entry.href=item.url;
    if(["PDF","VCF"].includes(item.kind))entry.download=item.url.split("/").pop();
    else {entry.target="_blank";entry.rel="noopener noreferrer";}
  }
  const icon=node("i",item.kind);
  if(item.files)icon.className="folder";
  icon.setAttribute("aria-hidden","true");
  entry.append(icon,node("span",item.name+(entry.target?" ↗":"")),node("small",item.detail));
  const star=button(stars.has(item)?"★":"☆",()=>{
    if(stars.has(item))stars.delete(item);else stars.add(item);
    if(place==="Starred"&&!get("filter").value){render();(get("items").querySelector(".star")||get("folders").querySelector("[aria-current]")).focus();}
    else {star.textContent=stars.has(item)?"★":"☆";star.setAttribute("aria-pressed",String(stars.has(item)));}
  });
  star.className="star";star.setAttribute("aria-label","Star "+item.name);star.setAttribute("aria-pressed",String(stars.has(item)));
  wrap.append(entry,star);return wrap;
}
function render(){
  const q=get("filter").value.trim().toLowerCase(),path=get("path");
  for(const b of get("folders").children){
    if(!q&&b.textContent===place)b.setAttribute("aria-current","page");
    else b.removeAttribute("aria-current");
  }
  path.replaceChildren();
  path.hidden=!q&&!project;
  if(q)path.append(button("Clear search",()=>navigate(place,project))," / All folders");
  else if(project)path.append(button("Projects",()=>navigate("Projects"))," / ",node("strong",project.name));
  else path.append(node("strong",place));
  const editing=!q&&place==="Text editor";
  get("editor").hidden=!editing;get("sort").disabled=editing;
  const matches=q?all.filter(item=>(item.name+" "+item.detail+" "+(item.kind||"")).toLowerCase().includes(q)):
    project?project.files:place==="Starred"?[...stars]:folders.get(place);
  const list=[...matches],sort=get("sort").value;
  if(sort!=="default")list.sort((a,b)=>a.name.localeCompare(b.name)*(sort==="az"?1:-1));
  get("count").textContent=editing?"Local workspace":list.length?list.length+(list.length===1?" item":" items"):
    q?"No matches. Try PowerShell or Resume.":"Choose a star to keep items here until Explorer closes.";
  get("items").replaceChildren(...list.map(row));
}
get("filter").oninput=get("sort").onchange=render;
const area=get("contents"),nameField=get("filename"),message=get("message");
get("import").onclick=()=>get("local").click();
get("local").onchange=async e=>{
  const f=e.target.files[0];e.target.value="";
  if(!f)return;
  if(f.size>200000||!/[.](txt|md)$/i.test(f.name)){message.textContent="Choose a .txt or .md file up to 200 KB.";return;}
  try{
    const contents=await f.text();
    if(area.value&&!confirm("Replace the current text? Download a copy first to keep it."))return;
    area.value=contents;nameField.value=f.name;message.textContent="Opened locally.";
  }catch{message.textContent="This file could not be read.";}
};
get("download").onclick=()=>{
  const link=node("a"),name=nameField.value.trim().replace(/[^a-z0-9_. -]/gi,"_")||"notes";
  link.download=/[.](txt|md)$/i.test(name)?name:name+".txt";
  link.href=URL.createObjectURL(new Blob([area.value],{type:"text/plain;charset=utf-8"}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  message.textContent="Download requested. Your original file is unchanged.";
};
render();
