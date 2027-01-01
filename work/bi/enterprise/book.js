'use strict';
const Workbook=(()=>{
 const kernel=new URL('kernel.js',document.currentScript.src);
 const examples=[
 ['Check the profit margin',`revenue = sum(row["revenue"] for row in sales)
profit = sum(row["profit"] for row in sales)
print("Revenue", revenue)
print("Profit", profit)
print("Margin", round(100 * profit / revenue, 2), "%")`],
 ['Find the largest budget variance',`for team in teams:
    gap = team["allocated"] - team["budget"]
    print(team["name"], gap)`],
 ['Reconcile the accounts',`for row in sales:
    assert row["revenue"] - row["goods"] - row["freight"] - row["overhead"] == row["profit"]
assert sum(t["allocated"] for t in teams) == sum(r["overhead"] for r in sales)
print("All 12 months and 10 departments reconcile")`]
 ];
 let preamble='',running=null;
 function stop(message){
  if(!running)return;
  const {worker,timer,button,output}=running;
  worker.terminate();clearTimeout(timer);running=null;
  button.textContent='Run cell';output.textContent=message;
 }
 function run(article){
  const button=article.querySelector('button'),output=article.querySelector('pre');
  const cancel=running?.button===button;
  stop('Stopped.');if(cancel)return;
  const worker=new Worker(kernel);
  output.textContent='Running Python…';button.textContent='Stop';
  running={worker,button,output,timer:setTimeout(()=>stop('Time limit reached. Try a smaller calculation.'),8000)};
  worker.onmessage=e=>{if(running?.worker===worker)stop(String(e.data))};
  worker.onerror=()=>{if(running?.worker===worker)stop('Python could not load. Retry or export the notebook.')};
  worker.postMessage(preamble+'\n'+article.querySelector('textarea').value);
 }
 function save(){
  const code=source=>({cell_type:'code',source,metadata:{},execution_count:null,outputs:[]});
  Company.download('Asteron-analysis.ipynb',JSON.stringify({nbformat:4,nbformat_minor:4,
   metadata:{kernelspec:{name:'python3',language:'python',display_name:'Python 3'}},
   cells:[code(preamble),...[...el('cells').querySelectorAll('textarea')].map(t=>code(t.value))]},null,1),'application/x-ipynb+json');
 }
 function open(){
  const y=+el('fy').value,s=Company.snapshot(y,+el('hub').value);
  const fields=['orders','units','revenue','goods','freight','overhead','profit'];
  const sales=s.series.map((r,i)=>({period:historyData.months[y*12+i],...Object.fromEntries(fields.map((k,j)=>[k,r[j]]))}));
  const teams=s.departments.map(([name,allocated,budget])=>({name,allocated,budget}));
  const changed=el('bookScope').textContent!==s.label;
  el('bookScope').textContent=s.label;
  preamble='# Synthetic data · '+s.label+'\nsales = '+JSON.stringify(sales)+'\nteams = '+JSON.stringify(teams);
  if(!el('cells').children.length)examples.forEach(([title,source],i)=>{
   const card=document.createElement('article');
   card.innerHTML=`<div class="between"><h3>${i+1}. ${title}</h3><button class="go">Run cell</button></div><textarea spellcheck="false" aria-label="${title}"></textarea><pre role="status"></pre>`;
   const area=card.querySelector('textarea');
   area.value=source;
   area.oninput=()=>{stop('Stopped.');card.querySelector('pre').textContent='Edited · run again'};
   area.onkeydown=e=>{if(e.key==='Enter'&&e.shiftKey){e.preventDefault();run(card)}};
   card.querySelector('button').onclick=()=>run(card);
   el('cells').append(card);
  });
  if(changed)el('cells').querySelectorAll('pre').forEach(n=>n.textContent='Ready to run');
  el('saveBook').onclick=save;
 }
 return {open,stop};
})();
