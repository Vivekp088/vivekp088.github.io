"use strict";
const get=id=>document.getElementById(id);
const incidents=[
  {ticket:"Dispatch reports that 14 workstations cannot open orders.internal. Internet access still works.",
    fault:1,change:"02:09 · A zone update removed the orders record.",cause:"The orders DNS record was missing. The gateway and application were reachable independently.",
    prevention:"Validate required names after every zone change and keep a rollback copy."},
  {ticket:"The shipping team can open other tools, but orders.internal times out. A new release went live during handover.",
    fault:2,change:"02:10 · Release 18 failed its readiness check. No healthy workers remain.",cause:"A failed release left the service without a healthy worker. Name resolution still worked.",
    prevention:"Require a healthy canary before replacing the last working instance."},
  {ticket:"A floor supervisor reports that all 12 packing stations are offline. The front office is unaffected.",
    fault:0,change:"02:11 · An access switch template moved packing ports to the guest VLAN.",cause:"The packing stations were on the wrong VLAN. The gateway could no longer be reached from that floor.",
    prevention:"Compare port assignments against inventory and test one station before deploying a switch template."}
];
const checks=["gateway","lookup","health","changes"];
const good=["Gateway responds from packing and dispatch.","Office resolver returns 192.0.2.12 for orders.internal.","Direct service probe from monitoring returns HTTP 200."];
const bad=["No gateway reply from packing. Front office responds.","Office resolver returns NXDOMAIN for orders.internal.","Direct service probe returns HTTP 503. No healthy worker."];
const repairs=["Restore packing VLAN","Restore DNS record","Roll back the release"];
let index=-1,incident,minutes,fixed,verified,closed,attempts,seen,results,history;
function clock(){
  const t=133+minutes;
  return [Math.floor(t/60)%24,t%60].map(n=>String(n).padStart(2,"0")).join(":");
}
function draw(){
  get("clock").textContent=clock();
  get("finish").disabled=!verified;
  get("map").replaceChildren();
  ["Gateway","DNS","Service","User"].forEach((name,i)=>{
    const n=document.createElement("span"),b=document.createElement("b");
    n.className=results[i]||"";
    b.textContent=({pass:"✓",fail:"×"})[n.className]||"?";
    n.append(b,name);get("map").append(n);
  });
}
function log(message){
  const row=document.createElement("li");
  row.textContent=clock()+" · "+message;
  history.push(row.textContent);get("log").prepend(row);get("log").scrollTop=0;
  get("status").textContent=message;draw();
}
function check(i){
  if(closed)return;
  minutes++;seen.add(i);
  if(i===3)return log("Change log · "+incident.change);
  const failing=!fixed&&i===incident.fault;
  results[i]=failing?"fail":"pass";
  log(failing?bad[i]:good[i]);
}
function repair(i){
  if(closed||fixed)return;
  if(seen.size<2)return log("Collect two different checks before changing a service.");
  attempts++;minutes+=i===incident.fault?3:5;
  if(i!==incident.fault)return log(repairs[i]+" had no effect. Change reverted. Five minutes elapsed.");
  fixed=true;results=[];get("fixes").querySelectorAll("button").forEach(b=>b.disabled=true);
  log(repairs[i]+" applied. Verify the complete path before closing.");
}
function verify(){
  if(closed)return;
  minutes+=2;
  if(!fixed){results[3]="fail";return log("The user still cannot open orders.internal. Incident remains open.");}
  verified=true;results=Array(4).fill("pass");
  log("Gateway reachable, DNS correct, HTTP 200. The user confirms the order page loads.");
}
function finish(){
  if(!verified||closed)return;
  closed=true;
  const report=get("report");
  get("lab").hidden=true;report.hidden=false;
  const missed=checks.filter((_,i)=>!seen.has(i));
  const lines=["Recovered in "+minutes+" simulated minutes · "+attempts+" change attempt"+(attempts===1?"":"s"),incident.cause,
    "Evidence reviewed · "+[...seen].map(i=>checks[i]).join(", "),
    missed.length?"Checks skipped · "+missed.join(", "):"All four checks completed.",
    attempts>1?"Unnecessary changes added "+(attempts-1)*5+" minutes. Compare the failing probe with the change log before acting.":"The first change restored service.",
    "Prevention · "+incident.prevention];
  const title=document.createElement("h2");title.textContent="Incident report";report.append(title);
  for(const line of lines){const p=document.createElement("p");p.textContent=line;report.append(p);}
  const download=document.createElement("button");download.textContent="Download handoff";
  download.onclick=()=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([["VivekOS · Simulation",incident.ticket,...lines,...history].join("\n")],{type:"text/plain"}));
    a.download="night-shift.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  report.append(download);report.focus();
}
function buttons(id,names,action){
  get(id).replaceChildren();
  names.forEach((name,i)=>{const b=document.createElement("button");b.textContent=name;b.onclick=()=>action(i);get(id).append(b);});
}
function start(){
  index=(index+1)%incidents.length;incident=incidents[index];
  minutes=attempts=0;fixed=verified=closed=false;seen=new Set();history=[];results=[];
  get("ticket").textContent=incident.ticket;get("log").replaceChildren();get("report").replaceChildren();
  get("command").value="";get("report").hidden=true;get("lab").hidden=false;
  buttons("checks",checks,check);buttons("fixes",repairs,repair);
  log("Ticket opened. Select a check or type help.");
}
document.querySelector("form").onsubmit=e=>{
  e.preventDefault();const input=get("command"),cmd=input.value.trim().toLowerCase();input.value="";
  if(checks.includes(cmd))check(checks.indexOf(cmd));
  else if(cmd==="verify")verify();
  else log("Commands · gateway, lookup, health, changes, verify. Repairs are available at the change desk.");
};
get("verify").onclick=verify;get("finish").onclick=finish;get("next").onclick=start;
if(window!==window.parent)document.querySelector("footer a").hidden=true;
start();
