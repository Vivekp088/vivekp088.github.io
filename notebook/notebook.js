"use strict";
const investigations={
  scratch:["Quick note",""],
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
  document.querySelector("nav").hidden=!url;
  get("prompt").hidden=!task;
  for(const [id,href] of [["lab",url],["article",article]]){
    if(!href){get(id).removeAttribute("href");continue}
    get(id).href=href;get(id).target="_blank";get(id).rel="noopener";
  }
  notes.value=drafts.get(topic.value)||"";
  refresh();
}
topic.onchange=displayTopic;
notes.oninput=()=>{drafts.set(topic.value,notes.value);refresh();};
get("template").onclick=()=>{
  if(notes.value.length>notes.maxLength-60)return;
  notes.setRangeText("Prediction\n\nObservation\n\nEvidence\n\nNext experiment\n",notes.selectionStart,notes.selectionStart,"end");
  notes.oninput();notes.focus();
};
get("save").onclick=()=>{
  const link=document.createElement("a");
  link.download=topic.value+"-notes.txt";
  link.href=URL.createObjectURL(new Blob([get("question").textContent,"\n\n",notes.value],{type:"text/plain"}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
};
const items=[...topic.options].map(option=>{
  const row=document.createElement("button");
  const title=document.createElement("strong"),preview=document.createElement("span");
  title.textContent=option.text;
  row.append(title,preview);
  row.onclick=()=>{topic.value=option.value;displayTopic();notes.focus()};
  get("topics").append(row);
  return {row,preview,option};
});
function filterNotes(){
  const q=get("search").value.trim().toLowerCase();
  for(const {row,option} of items){
    const key=option.value;
    row.hidden=!!q&&![option.text,investigations[key][0],drafts.get(key)||""].some(text=>text.toLowerCase().includes(q));
  }
  get("noNotes").hidden=items.some(item=>!item.row.hidden);
}
function refresh(){
  document.documentElement.toggleAttribute("data-drafts",[...drafts.values()].some(text=>text.trim()));
  for(const {row,option,preview} of items){
    row.setAttribute("aria-pressed",String(option.value===topic.value));
    preview.textContent=drafts.get(option.value)?.trim().slice(0,90)||investigations[option.value][0].replace(/^Quick note$/,"Empty note");
  }
  get("save").disabled=!notes.value.trim();
  get("template").disabled=notes.value.length>notes.maxLength-60;
  const words=notes.value.trim().match(/\S+/g)?.length||0;
  get("count").textContent=words+(words===1?" word":" words");
  filterNotes();
}
get("search").oninput=filterNotes;
// Preserve typing that arrived while the deferred editor script was downloading.
if(notes.value)drafts.set(topic.value,notes.value);
displayTopic();
