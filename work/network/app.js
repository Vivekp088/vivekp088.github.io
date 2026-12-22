"use strict";
const $=id=>document.getElementById(id), N=NetStudio;
let baselineAudit=null, baselineLabel="";
let plan=null,custom=null;
function active(){return $("scenario").value==="custom"?custom:N.scenario($("scenario").value);}
function editor(){const p=active();$("edit-trunk").value=p.trunk.join(",");$("edit-routes").value=p.routes.join("\n");$("edit-policy").value=p.policy.map(x=>x.join(",")).join("\n");}
function workspace(name){for(const v of document.querySelectorAll("[data-view]"))v.hidden=v.dataset.view!==name;for(const b of document.querySelectorAll("[data-workspace]"))b.setAttribute("aria-pressed",String(b.dataset.workspace===name));}
function useCustom(p){custom=p;$("scenario").value="custom";editor();render();}
function invalidate(){plan=null;$("download").disabled=true;$("apply-plan").disabled=true;$("plan").replaceChildren();$("plan-status").textContent="Inputs changed. Recalculate before exporting or applying.";}

function el(tag,text,cls){const n=document.createElement(tag);n.textContent=text??"";if(cls)n.className=cls;return n;}
function row(values){const r=el("tr");for(const v of values)r.append(el("td",v));return r;}
const notes={reference:"All reference VLANs, connected routes and intended permits are present.","missing-vlan":"VLAN 30 has been removed from the trunk.","missing-route":"The connected Services route is absent; a default route remains.","guest-leak":"An unintended Guest → Services permit has been inserted.","source-vlan":"VLAN 10 has been removed from the trunk."};
function scenarioId() {
  return "OFFICE-01 / " + $("scenario").value;
}
function explain(trace, intent) {
  const next = {
    "source VLAN missing": "Check the source tag on the switch uplink.",
    "destination VLAN missing": "Check the destination tag on the trunk.",
    "unexpected route": "Compare the connected prefix with the selected route before changing any permits.",
    "policy denied": intent?.pass
      ? "Isolation is working. Confirm Staff can still reach Services."
      : "Review the directional permit after verifying the route.",
    permitted: intent && !intent.expected
      ? "Unexpected access. Remove the extra directional permit and repeat the test."
      : "Verify the return direction separately."
  };
  const expected = intent ? (intent.expected ? "Expected a permit" : "Expected a policy block") : "Outside the six reference checks";
  const last = trace.steps.at(-1);
  return expected + " · Observed " + trace.outcome + ". " + last.detail + " " + next[trace.outcome];
}
function render(){const p=active(),audit=N.audit(p);comparePaths(audit);
$("scenario-label").textContent = scenarioId() + " · " + $("scenario").selectedOptions[0].textContent +
  " · Forward path only. This office assigns Guest to VLAN 20 and Services to VLAN 30.";
$("segments").replaceChildren();for(const s of p.segments){const b=el("div","",p.trunk.includes(s.vlan)?"segment":"segment missing");b.append(el("strong",s.name),el("small","VLAN "+s.vlan),el("small",s.network),el("small",p.trunk.includes(s.vlan)?"Tag present":"Missing trunk tag"));$("segments").append(b);}
$("scenario-note").textContent=notes[$("scenario").value]||"Custom configuration applied to the model.";$("vlans").textContent=p.trunk.length+"/4";$("routes").textContent=p.routes.length;$("passed").textContent=audit.filter(a=>a.pass).length+"/"+audit.length;
$("config").replaceChildren(el("h3","Routes"),el("p",p.routes.join(" · ")),el("h3","Explicit permits"),el("p",p.policy.map(x=>x.join(" → ")).join(" · ")));
$("audit").replaceChildren();for(const a of audit){const r=row([a.source,a.target,a.expected?"Permit":"Deny",a.outcome,a.pass?"PASS":!a.expected&&a.outcome!=="permitted"?"NOT VERIFIED":"FAIL"]);r.lastChild.className=a.pass?"pass":"fail";$("audit").append(r);}
$("steps").replaceChildren();
$("explanation").textContent = "";
try {
  const from = $("source").value, to = $("target").value;
  const t = N.trace(p, from, to);
  const intent = audit.find(a => a.source === from && a.target === to);
  $("outcome").textContent = t.outcome;
  $("outcome").className = intent ? (intent.pass ? "pass" : "fail") : "muted";
  $("explanation").textContent = explain(t, intent);
  for(const s of t.steps){const li=el("li");li.append(el("strong",s.stage+" / "+s.status.toUpperCase(),s.status),el("div",s.detail));$("steps").append(li);}}catch(e){$("outcome").textContent=e.message;$("outcome").className="fail";}}
function calculate(){plan=null;$("download").disabled=true;$("plan").replaceChildren();try{const req=$("requests").value.trim().split(/\r?\n/).filter(x=>x.trim()).map(line=>{const p=line.split(",").map(x=>x.trim());if(p.length!==3||!/^\d+$/.test(p[1])||!/^\d+$/.test(p[2]))throw Error("Each line must contain name, VLAN and integer endpoints.");return {name:p[0],vlan:Number(p[1]),hosts:Number(p[2])};});plan=N.allocate($("block").value.trim(),req);for(const r of plan.rows)$("plan").append(row([r.name,r.vlan,r.network,r.gateway,r.first+" – "+r.last,r.broadcast,r.spare]));$("plan-status").textContent=plan.used+" addresses reserved; "+plan.remaining+" remain in parent block.";$("plan-status").className="pass";$("download").disabled=false;$("apply-plan").disabled=false;}catch(e){$("plan-status").textContent=e.message;$("plan-status").className="fail";}}
function csv(v){let s=String(v);if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
$("download").addEventListener("click",()=>{if(!plan)return;const data=[["Segment","VLAN","Network","Gateway","First endpoint","Last endpoint","Broadcast","Spare"],...plan.rows.map(r=>[r.name,r.vlan,r.network,r.gateway,r.first,r.last,r.broadcast,r.spare])].map(r=>r.map(csv).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([data],{type:"text/csv;charset=utf-8"}));const a=el("a");a.href=url;a.download="network-address-plan.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 $("scenario").addEventListener("change",()=>{editor();$("config-status").textContent="";render();});$("source").addEventListener("change",render);$("target").addEventListener("change",render);$("run").addEventListener("click",render);$("calculate").addEventListener("click",calculate);for(const b of document.querySelectorAll("[data-workspace]"))b.addEventListener("click",()=>workspace(b.dataset.workspace));for(const id of ["block","requests"])$(id).addEventListener("input",invalidate);
$("apply-config").addEventListener("click",()=>{try{const raw=$("edit-trunk").value.trim(),trunk=raw?raw.split(",").map(s=>{if(!/^\s*\d+\s*$/.test(s))throw Error("VLAN IDs must be integers");return Number(s);}):[],routes=$("edit-routes").value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),policy=$("edit-policy").value.split(/\r?\n/).filter(s=>s.trim()).map(s=>s.split(",").map(x=>x.trim()));useCustom(N.edit(active(),trunk,routes,policy));$("config-status").textContent="Configuration applied to the model.";}catch(e){$("config-status").textContent=e.message+"; previous configuration retained.";}});
$("apply-plan").addEventListener("click",()=>{if(!plan)return;try{useCustom(N.officeFromPlan(plan));workspace("office");$("config-status").textContent="Address plan applied; connected routes and reference policy rebuilt.";}catch(e){$("plan-status").textContent=e.message;}});
$("export-config").addEventListener("click",()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({...active(),scenarioId:scenarioId()},null,2)],{type:"application/json"}));const a=el("a");a.href=u;a.download="office-topology.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});editor();render();calculate();


// Export a point-in-time brief from the same values currently displayed.
(() => {
 const trigger = document.createElement('button');
 trigger.type='button';
 trigger.id='brief-download';
 trigger.textContent='Path audit · TXT';
 trigger.className='secondary';
 document.getElementById('run').after(trigger);
 const sections=[["scenario-label","Scenario"],["segments","Segment / VLAN / subnet / trunk"],["explanation","Diagnosis"],["scenario-note", "Configuration"], ["source", "From"], ["target", "To"], ["outcome", "Result"], ["steps", "Forward path"], ["passed", "Checks passed"], ["audit", "From / To / Expected / Observed / Check"]];
 function read(id) {
  const node=document.getElementById(id);
  if (id === "segments") return Array.from(node.children, row =>
    Array.from(row.children, cell => cell.textContent).join(" / ")).join("\n");
  if(node instanceof HTMLSelectElement)return node.selectedOptions[0]?.textContent;
  if(node.matches('textarea,input'))return node.value;
  if(node.matches('ol,ul'))return Array.from(node.children,li=>'- '+li.textContent).join('\n');
  if(node.matches('tbody'))return Array.from(node.rows,row=>Array.from(row.cells,c=>c.textContent).join(' / ')).join('\n');
  return node.textContent;
 }
 trigger.addEventListener('click',()=>{
  const now=new Date().toISOString();
  const lines=['Path audit',now,'This report uses the applied office model. The return path and real network state are outside its scope.'];
  for(const [id,label] of sections)lines.push('',label.toUpperCase(),read(id)?.trim()||'—');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
  link.download='network-'+now.slice(0,10)+'.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
 });
})();

function comparePaths(audit){
 const changes=$("differences")
 changes.replaceChildren()
 $("release").hidden=!baselineAudit
 if(!baselineAudit){
  changes.hidden=true
  $("baseline-label").textContent="Pin the reference checks, then choose a fault below to compare paths."
  return
 }
 for(const path of audit){
  const prior=baselineAudit.find(r=>r.source===path.source&&r.target===path.target)
  if(prior?.outcome===path.outcome)continue
  const button=el("button",path.source+" → "+path.target+" · "+(prior?.outcome||"new")+" → "+path.outcome)
  button.onclick=()=>{
   $("source").value=path.source;$("target").value=path.target;render()
   $("run").focus()
  }
  const li=el("li");li.append(button);changes.append(li)
 }
 const n=changes.children.length
 changes.hidden=!n
 $("baseline-label").textContent=baselineLabel+" · "+n+" of "+audit.length+" paths changed. "+(n?"Choose a change to trace it.":"Choose a different fault scenario below.")
}
$("pin").onclick=()=>{
 baselineAudit=N.audit(active());baselineLabel=$("scenario").selectedOptions[0].textContent
 comparePaths(baselineAudit)
}
$("release").onclick=()=>{baselineAudit=null;comparePaths([])}

function openTrack(){
 const tab=location.hash.slice(1);
 if(["office","addressing","routed","capture"].includes(tab)){
 workspace(tab);
 document.querySelector(".tabs").scrollIntoView();
 }
}
addEventListener("hashchange",openTrack);
openTrack();
