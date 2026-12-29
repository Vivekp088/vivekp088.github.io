"use strict";
function afterHours(timer,night){
  const wrap=el("div"), games=el("div"), stories=el("div");
  wrap.className="offDuty";
  const feature=btn("",pitLink);
  feature.append(el("small","NETWORK CHALLENGE"),el("strong","Pit Link"),el("span","A relay is down. Get the car’s data to the pit wall in the fewest milliseconds."));
  wrap.append(feature,games,stories);
  const choices=[
    ["Lights out","Test your reaction time",lightsOut],
    ...Object.entries(gamesList).map(([id,[name,detail]])=>[name,detail,()=>launchGame(id)]),
    ["Lap timer","Record splits and personal bests",timer]
  ];
  if(night)choices.unshift(["The Night Shift","Investigate a 2:13 AM outage",night]);
  for(const [name,detail,play] of choices){
    const b=btn("",play);
    b.append(el("strong",name),el("span",detail));
    games.append(b);
  }
  for(const entry of document.querySelectorAll("#after-hours .dispatch > div")){
    const part=el("details");
    part.append(el("summary",entry.querySelector("h3").textContent),entry.querySelector("p").cloneNode(true));
    if(entry.querySelector("#photoStrip") && one("#photoStrip button"))
      part.append(btn("View photos",()=>one("#photoStrip button").click()));
    stories.append(part);
  }
  show("After Hours",wrap);
}

// Positive weights allow a settled node to be removed permanently.
function quickestPath(edges){
  const pending=new Set(edges.flatMap(([a,b])=>[a,b]));
  const dist={Car:0}, prev={};
  while(pending.size){
    const u=[...pending].sort((a,b)=>(dist[a]??Infinity)-(dist[b]??Infinity))[0];
    if(!Number.isFinite(dist[u]))break;
    pending.delete(u);
    if(u==="Pit")break;
    for(const [a,b,cost] of edges){
      const v=a===u?b:b===u?a:null;
      if(pending.has(v) && dist[u]+cost<(dist[v]??Infinity)){
        dist[v]=dist[u]+cost;
        prev[v]=u;
      }
    }
  }
  const path=[];
  for(let n="Pit";n;n=prev[n])path.unshift(n);
  return {time:dist.Pit,path};
}

function pitLink(){
  const box=el("div"), board=el("div"), readout=el("p"), hint=el("p"), actions=el("div");
  box.className="telemetryGame";
  readout.setAttribute("role","status");
  const points={Car:[30,104],A:[106,36],B:[106,172],C:[214,36],D:[214,172],Pit:[290,104]};
  const links=["Car A","Car B","A C","B D","A B","C D","C Pit","D Pit"];
  let outage,edges,best,path,score,solved;
  function next(){
    const old=outage;
    do{outage=[0,1,2,3,6,7][Math.floor(Math.random()*6)];}while(old===outage);
    edges=links.map(pair=>[...pair.split(" "),1+Math.floor(Math.random()*9)]);
    best=quickestPath(edges.filter((_,i)=>i!==outage));
    reset();
  }
  function reset(){path=["Car"];score=0;solved=false;draw();}
  function draw(){
    board.replaceChildren();
    const here=path.at(-1), end=here==="Pit", moves=new Map();
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 320 208");
    svg.setAttribute("aria-hidden","true");
    board.append(svg);
    edges.forEach(([a,b,cost],i)=>{
      const [x,y]=points[a],[u,v]=points[b],off=i===outage;
      const active=path.includes(a)&&Math.abs(path.indexOf(a)-path.indexOf(b))===1&&path.includes(b);
      const line=document.createElementNS(svg.namespaceURI,"path");
      line.setAttribute("d","M"+x+" "+y+"L"+u+" "+v);
      line.setAttribute("stroke",off?"#ff9a86":active?"#72f2d6":"#7088aa");
      line.setAttribute("stroke-width",active?4:2);
      if(off)line.setAttribute("stroke-dasharray","4 4");
      const label=document.createElementNS(svg.namespaceURI,"text");
      label.setAttribute("x",(x+u)/2);label.setAttribute("y",(y+v)/2+5);
      label.setAttribute("fill",off?"#ffad91":"white");
      label.textContent=off?"×":cost;
      svg.append(line,label);
      const dest=here===a?b:here===b?a:null;
      if(!off&&!end&&dest&&!path.includes(dest))moves.set(dest,cost);
    });
    for(const [id,[x,y]] of Object.entries(points)){
      const b=btn(id,()=>{
        path.push(id);score+=moves.get(id);draw();
        (board.querySelector("button:enabled")||retry).focus({preventScroll:true});
      });
      b.disabled=!moves.has(id);
      b.classList.toggle("visited",path.includes(id));
      b.style.left=x/3.2+"%";b.style.top=y/2.08+"%";
      if(!b.disabled)b.setAttribute("aria-label",id+", "+moves.get(id)+" ms");
      board.append(b);
    }
    solved=end&&score===best.time;
    readout.textContent=path.join(" → ")+" · "+score+" ms";
    hint.textContent=end?(solved?"Fastest route. The pit wall has the data.":("Delivered "+(score-best.time)+" ms late. Best route is "+best.path.join(" → ")+" ("+best.time+" ms).")):
      moves.size?"Tap a lit relay. Each link adds milliseconds. × marks the outage.":"Dead end. Try a different relay.";
    retry.disabled=path.length===1;
  }
  const retry=btn("Retry",reset);
  actions.append(retry,btn("New circuit",next),btn("After Hours",()=>afterHours(()=>one("#clock").click())));

  const help=el("details");
  help.append(el("summary","How is the fastest route calculated?"),el("p","I model the network as a graph. I remove the failed link and use Dijkstra’s algorithm to find the lowest total delay from Car to Pit. A short first hop can lead to a slow finish. All delays are simulated."));
  box.append(el("strong","Car to pit wall · simulated telemetry"),board,readout,hint,actions,help);
  next();show("Pit Link",box);
}
