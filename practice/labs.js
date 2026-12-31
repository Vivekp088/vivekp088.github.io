"use strict";
(()=>{
  const $=id=>document.getElementById(id),id=document.body.dataset.lab;
  const key="vivekos.practice.v1",done=new Set();
  let storage=true;
  try{for(const n of JSON.parse(localStorage.getItem(key)||"[]"))done.add(n)}catch{storage=false}
  function measure(action){
    try{
      const host=window.parent;
      if(localStorage.getItem("vp-analytics-consent-portfolio-v3")!=="yes" || !host.__vpAnalyticsStarted || host["ga-disable-G-NNEPWDRP66"])return;
      host.gtag?.("event",action,{send_to:"G-NNEPWDRP66",lab:id});
      if(typeof host.clarity==="function")host.clarity("event",action);
    }catch{}
  }
  if(window===window.top){
    const script=document.createElement("script");script.src="/privacy.js?v=e8c462fe0687";document.head.append(script);
  }
  if(!id){
    function savedCases(){
      try{
        const rows=JSON.parse(localStorage.getItem("vivekos.cases.v1"));
        const count=new Set((Array.isArray(rows)?rows:[]).filter(r=>Array.isArray(r)&&["security","outage","support","data","pace"].includes(r[0])&&typeof r[1]==="boolean").map(r=>r[0])).size;
        $("shortCases").textContent="Quick cases"+(count?" · "+count+"/5 saved":"");
      }catch{}
    }
    window.addEventListener("pageshow",savedCases);
    window.addEventListener("storage",savedCases);
    savedCases();
    const links=[...document.querySelectorAll(".tile")];
    const t=new Date(),day=Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000);
    const today=links[day%links.length];
    $("daily").href=today.href;$("daily").textContent="Today’s lab · "+today.querySelector("small").textContent;
    function paint(){
      let n=0;
      for(const link of links){
        const ok=done.has(link.dataset.key);if(ok)n++;
        link.classList.toggle("done",ok);
        link.querySelector("span").textContent=ok?"Completed · Replay":"Start lab →";
      }
      $("score").textContent=n+" / 6 complete"+(n===6?" · Full shift":n>=3?" · Half shift":"");
      $("forget").hidden=!n;
      if(!storage)$("storage").textContent="Saving progress is unavailable in this browser.";
    }
    $("forget").onclick=()=>{try{localStorage.removeItem(key)}catch{storage=false}done.clear();paint()};
    window.addEventListener("pageshow",()=>{try{done.clear();for(const n of JSON.parse(localStorage.getItem(key)||"[]"))done.add(n)}catch{storage=false}paint()});
    paint();return;
  }
  const scenarios={
    security:{
      q:"Does this event fall inside the approved window?",
      log:"Approved change  CHG-17 · 09:00–09:20 UTC\nParent           Signed deployment agent\nProcess          PowerShell · encoded arguments",
      control:"Event minute after 09:00 UTC",range:[1,59,36],
      read:n=>["09:"+String(n).padStart(2,"0")+" UTC · "+(n<=20?"inside window":(n-20)+" min after window"),n<=20?1:0,[20,n]],
      options:["Escalate the time mismatch with the event record","Verify the job ID and script against CHG-17","Close solely because the parent is signed"],
      lesson:"A signature identifies a publisher. It cannot tell me who authorized this run. I preserve the event and compare the time, job ID and script with the change record.",
      hint:"Check the event time against 09:20. A signature alone cannot establish authorization."
    },
    support:{
      q:"Who should own the next step?",
      log:"09:04 · Staff sign-ins failing\n09:06 · Web service responds normally\n09:09 · No planned identity changes",
      control:"Independent affected users across teams",range:[1,12,5],
      read:n=>[n+" of 12 users report the same error",n===1?0:2,Array.from({length:12},(_,i)=>i<n?8:1)],
      options:["Check the affected user’s sign-in record and device","Reset every password","Open a shared incident and check the identity service"],
      lesson:"I confirm scope first. One report warrants individual checks. Multiple independent failures justify a shared investigation, a status update and a single incident owner.",
      hint:"Separate a single account issue from a pattern across teams. A broad reset would disrupt unaffected users."
    },
    network:{
      q:"Will the laptop reach the printer directly?",
      log:"Laptop     192.0.2.22\nPrinter    192.0.2.170 /24\nSame VLAN · No router · Both links up",
      control:"Laptop prefix length",range:[24,28,25],
      read:n=>{
        const size=2**(32-n),base=Math.floor(22/size)*size;
        return ["/"+n+" · 255.255.255."+(256-size)+" · local range ."+base+"–."+(base+size-1),170<base+size?1:0,[size,170]];
      },
      options:["No. The laptop needs a route or corrected mask","Yes. The printer is on the laptop’s local subnet","No. The printer needs a DNS entry"],
      lesson:"The mask determines which addresses are on-link. Here the intended network is /24. Once both hosts agree, I test by IP before checking names or print drivers.",
      hint:"Compare .170 with the laptop’s upper address. Try /24, then /25."
    },
    automation:{
      q:"How many alerts should this rule send?",
      log:"Six backup runs · 1, 2, 4, 0, 3, 1 failed attempts\nRule · send once per run when failures reach the threshold",
      control:"Failures before alerting",range:[1,4,3],
      read:n=>["Alert when failures ≥ "+n,[3,2,0,1][n-1],[1,2,4,0,3,1]],
      options:["2 alerts","1 alert","3 alerts","5 alerts"],
      lesson:"I test exact boundaries and repeated failures. Using a run ID as the alert key lets retries update one incident without paging the team twice.",
      hint:"Count runs at or above the threshold. Each qualifying run contributes one alert."
    },
    pace:{
      q:"Would you stop for fresh tyres?",
      log:"Pit loss       20.0 s\nFresh tyre gain 1.2 s per lap\nAssume clear air, constant pace and no extra stops.",
      control:"Laps remaining",range:[5,35,14],
      read:n=>[n+" laps · gain "+(n*1.2).toFixed(1)+" s vs. 20.0 s lost",n*1.2>20?0:1,[n*1.2,20]],
      options:["Pit now","Stay out"],
      lesson:"At 17 laps the projected gain is 20.4 seconds. That leaves only four tenths for traffic or a slow stop. I would check the rejoin gap before committing.",
      hint:"Multiply the laps by 1.2. The gain must exceed the 20 seconds lost in the pit lane."
    },
    systems:{
      q:"Can you safely start the restore?",
      log:"Free disk       120 GiB\nRollback copy    35 GiB\nRequired reserve 15 GiB\nNo compression or temporary files.",
      control:"Restored data in GiB",range:[30,100,80],
      read:n=>[n+" GiB restore · "+(120-35-n)+" GiB left after rollback",n<=70?2:0,[n,35,15]],
      options:["Stage the restore on a larger volume","Delete the rollback copy first","Proceed and verify the restored files"],
      lesson:"I reserve the rollback copy and operating headroom before starting. A successful restore also needs a validation step, such as testing that a sample of files opens correctly.",
      hint:"Subtract the rollback copy and the restored size from 120. You must keep at least 15 GiB free."
    }
  };
  const s=scenarios[id],slider=$("setting");
  $("question").textContent=s.q;$("log").textContent=s.log;$("control").textContent=s.control;
  [slider.min,slider.max,slider.value]=s.range;
  let correct,started=false,completed=false;
  function start(){if(!started){started=true;measure("practice_start")}}
  function refresh(){
    const [reading,index,bars]=s.read(+slider.value);
    correct=index;$("reading").textContent=reading;$("wrap").hidden=true;$("result").textContent="";
    $("chart").replaceChildren(...bars.map((v,i)=>{
      const b=document.createElement("i");b.style.height=Math.max(3,v/Math.max(...bars)*100)+"%";
      if(i%2)b.style.background="#ffac74";return b;
    }));
    for(const option of $("choices").children)option.setAttribute("aria-pressed","false");
  }
  slider.oninput=()=>{start();refresh()};
  s.options.forEach((answer,i)=>{
    const button=document.createElement("button");button.textContent=answer;
    button.onclick=()=>{
      start();
      for(const option of $("choices").children)option.setAttribute("aria-pressed",String(option===button));
      $("wrap").hidden=i!==correct;
      if(i!==correct){$("result").textContent=s.hint;return}
      $("lesson").textContent=s.lesson;
      if(!completed){measure("practice_complete");completed=true}
      try{
        const saved=new Set(JSON.parse(localStorage.getItem(key)||"[]"));saved.add(id);
        localStorage.setItem(key,JSON.stringify([...saved]));
      }catch{storage=false}
      $("result").textContent="Correct. "+(storage?"Progress saved on this device.":"Storage unavailable.")+" Try changing the setting.";
    };
    $("choices").append(button);
  });
  $("reset").onclick=()=>{slider.value=s.range[2];refresh();slider.focus()};
  $("share").onclick=async()=>{
    const url=new URL(location.pathname,location.origin);url.searchParams.set("value",slider.value);
    try{await navigator.clipboard.writeText(url.href);$("copied").textContent="Challenge link copied."}
    catch{$("copied").textContent=url.href}
  };
  const value=new URLSearchParams(location.search).get("value");
  if(value&&Number.isInteger(+value)&&+value>=s.range[0]&&+value<=s.range[1])slider.value=value;
  refresh();
})();
