"use strict";
const $=id=>document.getElementById(id);
const here=Intl.DateTimeFormat().resolvedOptions().timeZone;
$("here").textContent=here.replaceAll("_"," ");
try{$("hours").checked=localStorage.getItem("vp.24h")==="yes"}catch{}
const zones=["America/New_York","Europe/London","Asia/Kolkata","Asia/Tokyo","America/Los_Angeles","Asia/Bahrain"];
const clocks=zones.map((zone,i)=>{
  const el=document.createElement("article"),select=document.createElement("select"),time=document.createElement("h3"),date=document.createElement("small");
  select.ariaLabel="City "+(i+1);
  const all=new Set([...zones,...(Intl.supportedValuesOf?.("timeZone")||[]),"UTC"]);
  for(const z of all) select.add(new Option(z.split("/").pop().replaceAll("_"," "),z));
  select.value=zone;
  try{const old=localStorage.getItem("vp.zone."+i);if(all.has(old))select.value=old}catch{}
  select.onchange=()=>{try{localStorage.setItem("vp.zone."+i,select.value)}catch{} tick()};
  el.append(select,time,date);$("clocks").append(el);
  return {select,time,date};
});
function tick(){
  const now=new Date(),hour12=!$("hours").checked;
  $("time").textContent=now.toLocaleTimeString("en-US",{hour12,hour:"numeric",minute:"2-digit",second:"2-digit"});
  $("day").textContent=now.toLocaleDateString("en-US",{dateStyle:"full"});
  for(const {select,time,date} of clocks){
    const timeZone=select.value;
    time.textContent=now.toLocaleTimeString("en-US",{timeZone,hour12,hour:"numeric",minute:"2-digit"});
    date.textContent=now.toLocaleDateString("en-US",{timeZone,weekday:"short",month:"short",day:"numeric"});
  }
}
$("hours").onchange=()=>{try{localStorage.setItem("vp.24h",$("hours").checked?"yes":"no")}catch{}tick()};
tick();setInterval(()=>{if(!document.hidden)tick()},1000);
async function json(url){
  const res=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9000)});
  if(!res.ok)throw Error();return res.json();
}
$("forecast").onsubmit=async e=>{
  e.preventDefault();
  const city=$("city").value.trim(),unit=$("unit").value,button=e.target.querySelector("button");
  if(!city)return;
  button.disabled=true;$("weather").textContent="Checking…";
  try{
    const result=await json("https://geocoding-api.open-meteo.com/v1/search?count=1&name="+encodeURIComponent(city));
    const place=result.results?.[0];
    if(!place){$("weather").textContent="City not found. Try the nearest larger city.";return}
    const {current:w,current_units:u}=await json("https://api.open-meteo.com/v1/forecast?latitude="+place.latitude+"&longitude="+place.longitude+"&current=temperature_2m,relative_humidity_2m,wind_speed_10m&temperature_unit="+unit+"&wind_speed_unit=mph&timezone=auto");
    if(window.frameElement?.name==="vivekos-widgets"){
      parent.postMessage({desktopWeather:place.name+" · "+w.temperature_2m+" "+u.temperature_2m+" · "+w.time.split("T").pop()},location.origin);
    }
    $("weather").textContent=[place.name,place.admin1,place.country].filter(Boolean).join(", ")+" · "+w.temperature_2m+" "+u.temperature_2m+" · "+w.relative_humidity_2m+"% humidity · "+w.wind_speed_10m+" mph wind · "+w.time.replace("T"," ")+" local";
  }catch{$("weather").textContent="Weather unavailable. Please retry."}finally{button.disabled=false}
};
const market=[["AMEX:SPY","SPY · S&P 500 ETF"],["SP:SPX","S&P 500"],["NASDAQ:IXIC","Nasdaq Composite"]];
for(const [symbol,title] of market){
  const card=document.createElement("article"),link=document.createElement("a");
  link.href="https://www.tradingview.com/symbols/"+symbol.replace(":","-")+"/";
  link.textContent=title+" ↗";link.target="_blank";link.rel="noopener noreferrer";
  card.append(link);$("quotes").append(card);
}
$("load").onclick=()=>{
  const hide=$("quotes").querySelector("iframe");
  [...$("quotes").children].forEach((card,i)=>{
    if(hide){card.querySelector("iframe")?.remove();return}
    const [symbol,title]=market[i],frame=document.createElement("iframe");
    frame.title=title;frame.referrerPolicy="no-referrer";
    frame.sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox";
    frame.src="https://www.tradingview-widget.com/embed-widget/single-quote/?locale=en#"+encodeURIComponent(JSON.stringify({symbol,width:"100%",height:101,colorTheme:"dark",isTransparent:true,locale:"en"}));
    card.append(frame);
  });
  $("load").textContent=hide?"Load quotes":"Hide quotes";
};
