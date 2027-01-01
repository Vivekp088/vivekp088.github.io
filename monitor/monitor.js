"use strict";
const $=id=>document.getElementById(id);
function make(tag,text){const node=document.createElement(tag);node.textContent=text;return node}
function external(url,label){
  const link=new URL(url);
  if(link.origin!=="https://github.com" || !link.pathname.startsWith("/Vivekp088/"))throw Error("Unexpected run link");
  const a=make("a",label);a.href=link.href;a.target="_blank";a.rel="noopener noreferrer";return a
}
function stat(label,value){
  const card=make("article","");card.append(make("small",label),make("h3",value));$("numbers").append(card);
}
async function refresh(){
  const repo=encodeURIComponent($("project").value);
  const base="https://github.com/Vivekp088/"+repo+"/actions";
  $("history").replaceChildren();$("numbers").replaceChildren();$("runs").replaceChildren();$("source").textContent="Checking public workflows…";
  $("check").disabled=$("project").disabled=true;
  try{
    const response=await fetch("https://api.github.com/repos/Vivekp088/"+repo+"/actions/runs?branch=main&per_page=30",{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error();
    const {workflow_runs:runs}=await response.json();
    if(!Array.isArray(runs))throw Error();
    const passed=runs.filter(r=>r.conclusion==="success").length;
    const failed=runs.filter(r=>["failure","timed_out"].includes(r.conclusion)).length;
    const latest=runs.find(r=>r.name==="pages build and deployment"&&r.conclusion==="success");
    $("source").textContent=runs.length+" public runs · Checked "+new Date().toLocaleString();
    stat("Pass rate",passed+failed?Math.round(100*passed/(passed+failed))+"%":"No results");
    stat("Failures",String(failed));
    stat("Last Pages success in sample",latest?new Date(latest.updated_at).toLocaleDateString():"None in sample");
    for(const r of runs){
      const result=r.conclusion||r.status;
      const cell=external(base+"/runs/"+Number(r.id),result==="success"?"✓":["failure","timed_out"].includes(result)?"×":"·");
      cell.title=r.name+" · "+result+" · "+new Date(r.created_at).toLocaleString();
      cell.setAttribute("aria-label",cell.title);
      const color=cell.textContent==="✓"?"#096859":cell.textContent==="×"?"#ab3428":"#505c70";
      cell.style.cssText="flex:1 0 24px;max-width:40px;text-align:center;border-radius:6px;line-height:34px;color:white;background:"+color;
      $("history").append(cell);
    }
    for(const r of runs.slice(0,10)){
      const row=make("p",""),result=r.conclusion||r.status;
      row.append(external(base+"/runs/"+Number(r.id),r.name+" ↗"),document.createTextNode(" · "+result+" · "+new Date(r.created_at).toLocaleString()));
      $("runs").append(row);
    }
  }catch{
    $("history").replaceChildren();$("numbers").replaceChildren();$("runs").replaceChildren();
    $("source").textContent="Public readings unavailable. GitHub may be offline or rate-limited.";
  }finally{
    $("runs").append(external(base,"All workflows on GitHub ↗"));
    $("check").disabled=$("project").disabled=false;
  }
}
$("project").onchange=$("check").onclick=refresh;refresh();
[...$("choices").children].forEach((b,i)=>b.onclick=()=>{
  $("result").textContent=i?"The simulated viewport check passes with clearance. Rerun the full browser suite and verify the deployed page before closing the incident.":"A successful build already exists. It cannot show whether the dock covers an icon.";
});
