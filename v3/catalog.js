/* Order matches the captured demos. Each row owns the public routes for one project. */
(() => {
  const rows = [
    ["IT Automation Toolkit","Operations","Beginner","PowerShell · Python","Which endpoint actually needs attention?","Compare a disk reading against two policies. The same 15% free space can pass one threshold and fail the other.","/work/tools/queue.html","tools","it-automation-toolkit"],
    ["SOC Detection Lab","Security","Intermediate","Wazuh · Sysmon · SQLite","Should this PowerShell event be escalated?","Trace a process through synthetic events. Missing evidence gets its own verdict so an incomplete log never silently counts as clear.","/work/soc/shift.html","soc","soc-detection-lab"],
    ["IT Onboarding","Operations","Beginner","Python · SQLite","Is the new hire ready to start?","Follow six checks and keep a failed device assignment visible until a technician records the correction.","/apps/onboarding/","onboarding","it-onboarding-simulator"],
    ["Shift Desk","Operations","Beginner","Flask · SQLite","Who owns the laptop when an account closes?","Trace a ticket and assigned device through offboarding. A handoff stays blocked while either dependency is open.","/apps/desk/","desk","service-desk-operations"],
    ["Restore Check","Infrastructure","Intermediate","Python · PowerShell","Can a backup lose data and still look complete?","Compare paths and file digests. Two inventories of three files can conceal three separate discrepancies.","/apps/assurance/","assurance","infrastructure-assurance"],
    ["Network Infrastructure","Infrastructure","Intermediate","VLAN · DHCP · DNS","Where does a connection stop working?","Follow a packet from an address lease to a remote service. Inspect the last successful hop before changing the route.","/work/network/wire.html","network","network-infrastructure-lab"],
    ["Latency Watch","Infrastructure","Beginner","Python · Monitoring","Is this a spike or an incident?","Replay a trace and compare alert timing with the first breach. Observe what a missing sample does to the counter.","/apps/monitor/","monitor","network-monitoring-replay"],
    ["Service Desk Data Lab","Data","Advanced","Power BI · DAX · SQL","Why did one report show two service levels?","Reconcile 600 synthetic tickets. The 421 on-time resolutions give 77.2% when divided by 545 resolved tickets.","/work/bi/pipeline.html","bi","power-bi-service-desk"],
    ["Sample Validation","Data","Intermediate","Python · SQLite","Can a bad row slip into a batch?","Test duplicates, rejected imports and review holds using fictional sample records.","/apps/samples/","samples","laboratory-sample-validation"],
    ["F1 Race Intelligence","Engineering","Advanced","OpenF1 · Python · Canvas","Where did a driver gain time?","Match timing, tyre and position data by session. Replay a lap and check whether traffic explains the gap.","https://vivekp088.github.io/f1-race-intelligence/","race","f1-race-intelligence"],
    ["Consent Studio","Security","Beginner","JavaScript · WordPress","What happens after consent is withdrawn?","Change a visitor preference and compare the expected policy with simulated cookie activity.","/apps/consent/","consent","cookie-consent-lab"],
    ["Lot Ledger","Data","Intermediate","Python · SQLite","Why did an order for 45 fail with 60 in stock?","Follow a held lot and verify the order rolls back. The exercise uses synthetic warehouse records.","/apps/inventory/","inventory","pharma-inventory-intelligence"]
  ];
  window.portfolioApps = rows.map(([name, , , stack, , , url, slug, repo]) => ({name, stack, url, slug, repo}));
  const marks = {"Vivekp088": ["VP", "#347890"], "vivekp088.github.io": ["OS", "#415ac7"], "soc-detection-lab": ["SOC", "#147269"], "it-automation-toolkit": ["IT", "#3167cb"], "network-infrastructure-lab": ["IP", "#9d5e10"], "network-monitoring-replay": ["ms", "#007086"], "it-onboarding-simulator": ["ID", "#7645b2"], "service-desk-operations": ["SD", "#805d47"], "power-bi-service-desk": ["BI", "#aa6516"], "laboratory-sample-validation": ["QC", "#3f55b9"], "pharma-inventory-intelligence": ["Rx", "#11696a"], "infrastructure-assurance": ["BA", "#7b4879"], "cookie-consent-lab": ["CC", "#ae405f"], "f1-race-intelligence": ["F1", "#df2634"]};
  function decorate(node){
    for(const i of node.querySelectorAll(".repoIcon")){
      const mark=i.textContent.trim();
      if(mark)i.replaceChildren(appArtwork(mark));
    }
  }
  decorate(document);
  const root = document.querySelector('[data-library]');
  const colors = {Operations:'#ffb47f', Security:'#6fdfcf', Infrastructure:'#93bdff', Data:'#c4acff', Engineering:'#ff9688'};
  function card(i, feature=false) {
    const [title,domain,level,stack,q,detail,demo,slug,repo]=rows[i];
    const node=document.createElement('div');
    node.className='vp-project';
    node.style.setProperty('--tint',colors[domain]);
    const github='https://github.com/Vivekp088/'+repo;
    const evidence=i===9?'https://github.com/Vivekp088/Vivekp088/blob/main/docs/race-study/README.md':github+'/blob/main/'+(i<10?'docs/case-study/README.md':'CONTRIBUTING.md');
    const visual=i<10?'<img width="1348" height="926" loading="lazy" decoding="async" src="/v3/shots/'+i+'.jpg" alt="'+title+' demo screenshot">':'<canvas aria-hidden="true" width="420" height="200"></canvas>';
    node.innerHTML=`<a class="vp-shot" href="${demo}" aria-label="Launch ${title}">${visual}</a>
      <small>${domain} &nbsp; / &nbsp; ${stack}</small><h3><i class="repoIcon" style="--accent4:${marks[repo][1]}" aria-hidden="true">${marks[repo][0]}</i>${title}</h3>
      <p>${feature?detail:q}</p><div class="vp-links"><a href="${demo}">Try demo ↗</a><a href="/work/${slug}/">Case study</a>
      ${feature?'':'<a href="'+evidence+'">Evidence</a>'}<a href="${github}" target="_blank" rel="noopener">Code ↗</a></div>`;
    if(slug==="race"){
      const calendar=document.createElement("a");calendar.href="/calendar/";calendar.textContent="Race calendar";
      node.querySelector(".vp-links").prepend(calendar);
    }
    if(i>=10 && typeof paint==='function')paint(node.querySelector('canvas'),i===10?'consent':'samples',colors[domain]);
    decorate(node);return node;
  }
  const front=document.querySelector('#selected .selectedWork');
  if(front){
    window.loadTrial=()=>{
      if(document.querySelector("#vp-trial")&&!document.querySelector('script[src^="/v3/desk.js"]')){
        const trial=document.createElement("script");
        trial.src="/v3/desk.js";
        document.head.append(trial);
      }
    };
    const load=()=>{
      window.loadTrial();
      if(!document.querySelector('link[href^="/v3/projects.css"]')){
        const style=document.createElement("link");
        style.rel="stylesheet";
        style.href="/v3/projects.css";
        style.onerror=()=>style.remove();
        document.head.append(style);
      }
      front.replaceChildren(...[0,1,9].map(i=>card(i,true)));
    };
    if(window===window.top&&!location.hash&&!location.search){
      const shell=document.querySelector(".shell");
      const observe=new MutationObserver(()=>{
        if(!shell.classList.contains("os")){observe.disconnect();load()}
      });
      observe.observe(shell,{attributes:true,attributeFilter:["class"]});
      document.addEventListener("DOMContentLoaded",()=>{
        if(!shell.classList.contains("os")){observe.disconnect();load()}
      },{once:true});
    }else load();
  }
  if(!root)return;
  const form=root.querySelector('form'), output=root.querySelector('[role=status]'), results=root.querySelector('.vp-grid');
  function render(){
    const {searchText,domain,difficulty}=form.elements;
    const query=searchText.value.toLowerCase().trim().split(/\s+/);
    const matches=rows.flatMap((r,i)=> (!domain.value||r[1]===domain.value)&&(!difficulty.value||r[2]===difficulty.value)&&query.every(w=>r.join(' ').toLowerCase().includes(w))?[i]:[]);
    const order=[1,9,0,5,2,3,4,6,7,8,10,11];
    matches.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
    output.textContent=matches.length?matches.length+' of '+rows.length+' projects':'No results. Try a broader term or clear the filters.';
    results.replaceChildren(...matches.map(i=>card(i)));
    matches.forEach((id,i)=>results.children[i].querySelector('small').prepend(rows[id][2]+' · '));
  }
  form.oninput=render;
  form.onsubmit=e=>{e.preventDefault();render()};
  // Read the controls after the browser finishes its native reset.
  form.onreset=()=>setTimeout(render,0);
  render();
})();
