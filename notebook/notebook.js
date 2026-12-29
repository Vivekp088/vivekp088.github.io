"use strict";
const investigations={
  restore:["Can a restore pass a file count and still fail?","Compare paths and file contents. Record which check catches a renamed or changed file.","/apps/assurance/","/journal/restore/"],
  evidence:["What should a missing field mean?","Compare complete and incomplete events before assigning a verdict.","/work/soc/case.html","/journal/evidence/"],
  pace:["Which laps belong in a pace comparison?","Choose a consistent rule for traffic and yellow flags before comparing drivers.","/work/race/","/journal/pace/"],
  route:["Why did the packet take this path?","Predict the matching route and identify the last successful hop.","/work/network/wire.html","/journal/route/"],
  queues:["Which tickets count toward the target?","Compare a rate based on all tickets with one that uses resolved tickets only.","/work/bi/pipeline.html","/journal/queues/"],
  stock:["Can the order be fulfilled?","Subtract stock on hold and compare the result with the order quantity.","/apps/inventory/","/journal/stock/"]
};
const get=id=>document.getElementById(id);
const notes=get("notes"),topic=get("topic"),drafts=new Map();
function displayTopic(){
  const key=Object.hasOwn(investigations,topic.value)?topic.value:"restore";
  if(topic.value!==key)topic.value=key;
  const [title,task,url,article]=investigations[key];
  get("question").textContent=title;get("prompt").textContent=task;
  for(const [id,href] of [["lab",url],["article",article]]){
    get(id).href=href;get(id).target="_blank";get(id).rel="noopener";
  }
  notes.value=drafts.get(topic.value)||"";
  get("save").disabled=!notes.value.trim();
}
topic.onchange=displayTopic;
notes.oninput=()=>{drafts.set(topic.value,notes.value);get("save").disabled=!notes.value.trim();};
get("template").onclick=()=>{
  notes.setRangeText("Prediction\n\nObservation\n\nEvidence\n\nNext experiment\n",notes.selectionStart,notes.selectionStart,"end");
  notes.oninput();notes.focus();
};
get("save").onclick=()=>{
  const link=document.createElement("a");
  link.download=topic.value+"-notes.txt";
  link.href=URL.createObjectURL(new Blob([get("question").textContent,"\n\n",notes.value],{type:"text/plain"}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
};
displayTopic();
