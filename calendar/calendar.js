"use strict";
const get=id=>document.getElementById(id);
const zone=get("zone");
const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
function when(r,t){
  const timeZone=zone.value==="local"?local:zone.value==="venue"?r.venue_timezone:"UTC";
  return new Date(t).toLocaleString("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZone,timeZoneName:"short"});
}
function make(tag,str){
  const n=document.createElement(tag);n.textContent=str;return n;
}
function save(r){
  const date=d=>d.toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//VivekOS//Race Starts//EN","BEGIN:VEVENT",
   "UID:race-2027-"+r.round+"@vivekp088.github.io","DTSTAMP:"+date(new Date()),
   "DTSTART:"+date(new Date(r.race_start_utc)),"DURATION:PT2H","SUMMARY:F1 · "+r.name+" GP","LOCATION:"+r.venue,
   "END:VEVENT","END:VCALENDAR",""];
  const a=make("a","");a.download="GP-2027-"+r.round+".ics";
  a.href=URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function render(){
  const list=get("rounds");
  const expanded=[...list.querySelectorAll("details[open]")].map(n=>n.id);
  list.replaceChildren();
  for(const r of season27){
    const box=make("details","");box.id="gp-"+r.round;box.open=expanded.includes(box.id);
    const title=make("summary","");
    title.append(make("b",String(r.round).padStart(2,"0")+" · "+r.name),make("span",when(r,r.race_start_utc)));
    box.append(title,make("p",r.venue+" · "+r.venue_timezone));
    for(const [name,t] of [["Sprint",r.sprint_start_utc],["Qualifying",r.qualifying_start_utc],["Race",r.race_start_utc]]){
      if(t)box.append(make("p",name+" · "+when(r,t)));
    }
    const button=make("button","Save race to calendar");button.onclick=()=>save(r);
    const link=make("a","Circuit guide ↗");link.href="/f1-race-intelligence/?round="+r.round;link.target="_blank";link.rel="noopener";
    const actions=make("div","");actions.className="row";actions.append(button,link);box.append(actions);list.append(box);
  }
  tick();
}
function tick(){
  const {race,label,timer}=raceClock();
  get("raceName").textContent=label;get("raceTimer").textContent=timer;
  get("start").textContent=race?race.venue+" · "+when(race,race.race_start_utc):"All 24 scheduled starts have passed.";
  const next=race&&get("gp-"+race.round);
  if(next!==document.querySelector(".next")){
    document.querySelector(".next")?.classList.remove("next");next?.classList.add("next");
  }
}
if (window.season27 && window.raceClock) {
  zone.onchange=render;render();setInterval(()=>{if(!document.hidden)tick()},1000);
  document.addEventListener("visibilitychange",tick);
} else {
  zone.disabled = true;
  get("raceName").textContent = "Calendar unavailable";
  get("raceTimer").textContent = "";
  const retry = make("button", "Retry");
  retry.onclick = () => location.reload();
  get("start").replaceChildren("Could not load the schedule. ", retry);
}
