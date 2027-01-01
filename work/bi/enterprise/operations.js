'use strict';
const Operations=(()=>{
 let selected=4112,forest;
 const titles={base:'Training average',logistic:'Logistic regression',tree:'Decision tree',forest:'Random forest'};
 const model=()=>forest??=buildForest(lab);
 const records=()=>accounting(state,ledger);
 const csv=(file,rows)=>Company.download(file,rows.map(r=>r.join(',')).join('\r\n'),'text/csv');
 const columns=['day','reference','event','debit','credit','usd'];
 const journalTable=()=>[columns,...records().journal];
 function scores(){
  const engine=model();
  return [['ticket','queue','priority','late','logistic','tree','forest'],...lab.test.map(t=>[t.id,t.queue,t.priority,Number(t.hours>t.target),...['logistic','tree','forest'].map(k=>engine.models[k](t))])];
 }
 function sap(){
  const s=state,{journal,balance,totals:v}=records();
  const i=ledger.findIndex(o=>o.order_id===selected),o=ledger[i],id=o.ticket_id;
  const locked=Sim.locked(s,i),verified=s.verified.includes(id),paid=s.paid.includes(selected);
  const status=paid?'Paid':locked?'Payment blocked':'Ready for payment';
  const received=o.received+(id===123&&!locked?o.billed-o.received:0);
  const billed=o.billed-(id&&id!==123&&!locked?o.unsupported_usd/o.unit_usd:0);
  const gap=balance('GR/IR',selected);
  el('sapTotals').innerHTML=stats([['Payment blocks',ledger.filter((_,j)=>Sim.locked(s,j)).length,'Of six invoices'],['Unmatched',usd(v.variance),'Receipt clearing'],['Payables',usd(v.due),'Supplier balances'],['Cash',usd(v.cash),'Available now']]);
  el('purchaseRef').value=String(selected);
  const stage=(n,title,detail,amt)=>`<div><small>${n}</small><b>${title}</b><span>${detail}</span><strong>${usd(amt)}</strong></div>`;
  let decision=paid?'Payment posted. The invoice has no remaining balance.':locked?Sim.tasks[id][verified?2:1]:s.cash<s.due[i]?'Ship customer orders to collect more cash.':'The invoice matches the approved and received quantities.';
  if(s.closed)decision='The week is closed. You can inspect documents or restart the week.';
  const control=s.closed||paid?'':locked?verified?action('resolve',id,id===123?'Post missing receipt · 2h':'Apply supplier credit · 2h'):
    `<div class="choices">${['Receiving','Purchasing'].map(name=>`<button data-review="${name}">Verify with ${name}</button>`).join('')}</div>`:
    s.cash<s.due[i]?link('sales','Ship orders'):action('pay',selected,'Pay '+usd(s.due[i]));
  el('paperTrail').innerHTML=`<div class="between"><h3>${o.product} · ${usd(o.unit_usd)} per box</h3><strong class="${locked?'warn':'okERP'}">${status}</strong></div>
   <div class="erpFlow">
   ${stage('01 · MM','Purchase order',o.ordered+' approved',o.committed_usd)}
   ${stage('02 · MM','Goods receipt',received+' received',received*o.unit_usd)}
   ${stage('03 · MM / FI','Invoice',billed+' net billed',billed*o.unit_usd)}
   ${stage('04 · FI','Amount due',paid?'Cleared':gap?usd(gap)+' unmatched':'Matched',s.due[i])}
   </div>
   <p>${decision}</p><div class="between">${control}${id?caseLink(id):''}</div><p id="reviewNote" role="status"></p>
   <div class="files"><a href="#orders" data-po="${selected}">Original documents →</a>${id?`<a href="#ml" data-intake="${id}">Check deadline risk →</a>`:''}</div>`;
  const all=el('postingScope').value==='all';
  const rows=journal.filter(r=>all||r[1]===selected);
  el('journalRows').innerHTML=rows.map(([day,ref,event,dr,cr,amount])=>`<tr><td>${day?'Day '+day:'Opening'}</td><td>${ref}</td><td>${event}</td><td>${dr}</td><td>${cr}</td><td>${usd(amount)}</td></tr>`).join('');
  const matches=v.cash===s.cash&&v.due===total(s.due)&&v.inventory===total(ledger,(o)=>o.unit_usd*s.stock[ledger.indexOf(o)])&&v.income===Sim.income(s).profit;
  el('trial').textContent=matches?'Cash, payables, stock value and operating profit reconcile to the weekly ledger.':'Reconciliation failed. Check the company journal before acting.';
  const income=Sim.income(s);
  el('costView').innerHTML=`<div class="pair"><article><small>SD · Sales and distribution</small><h3>${s.sales.length} orders shipped</h3><p>${usd(income.revenue)} collected · ${usd(income.cost)} cost of goods sold. Each shipment posts a goods issue and cash sale.</p>${link('sales','Open sales orders')}</article>
  <article><small>CO · Cost control</small><h3>${usd(v.income)} operating profit</h3><p>${usd(income.gross)} gross profit less ${usd(income.fixed)} accrued costs and ${usd(income.extra)} overtime. Inventory is worth ${usd(v.inventory)}.</p>${link('finance','Review finance')}</article></div>`;
 }
 function ml(){
  const engine=model(),cut=+el('mlCut').value/100,key=el('mlModel').value;
  const result=engine.measure(key,cut);
  el('mlValue').textContent=percent(cut);
  const rate=n=>n===null?'No alerts':percent(n);
  el('mlTotals').innerHTML=stats([['Flagged',result.tp+result.fp,'Of 174 test tickets'],['Precision',rate(result.precision),'Late among flagged'],['Recall',rate(result.recall),'Late cases caught'],['Missed',result.fn,'Late but unflagged']]);
  el('compareML').innerHTML=Object.entries(titles).map(([k,name])=>{
    const r=engine.measure(k,cut);
    return `<tr class="${key===k?'chosen':''}"><th>${name}</th><td>${fmt(r.auc,3)}</td><td>${fmt(r.brier,4)}</td><td>${rate(r.precision)}</td><td>${rate(r.recall)}</td></tr>`;
  }).join('');
  el('decisions').innerHTML=`<h3>${titles[key]} · test outcomes</h3><div class="matrix"><div>Correct alerts<strong>${result.tp}</strong></div><div>False alerts<strong>${result.fp}</strong></div><div>Missed deadlines<strong>${result.fn}</strong></div><div>Correctly left alone<strong>${result.tn}</strong></div></div>`;
  const t=tickets.find(t=>t.id===+el('intake').value),o=ledger.find(o=>o.ticket_id===t.id);
  const risk=engine.models[key](t),{leaf,path}=engine.explain(t);
  el('riskCard').innerHTML=`<small>${t.priority} · ${t.queue} · ${caseStatus(t.id)}</small><h3>${percent(risk)} estimated chance of missing the deadline</h3>
  <p>${risk>=cut?'Flag for review':'Below the review threshold'} at intake. The model uses queue and priority only. It cannot decide whether an invoice is valid.</p>
  <div class="files"><a href="#sap" data-sap="${o.order_id}">Inspect PO ${o.order_id} →</a>${caseLink(t.id)}</div>`;
  el('pathML').innerHTML=`<h3>Decision tree explanation</h3><p>For ticket #${t.id}, the single tree follows this path. The forest averages 51 trees and can give a different result.</p><ol>${path.map(x=>'<li>'+x+'</li>').join('')}</ol><b>${Math.round(leaf.n*leaf.p)} of ${leaf.n} training tickets in this leaf were late (${percent(leaf.p)}).</b>`;
  const curves=Object.keys(titles).map((k,i)=>{
   const pts=Array.from({length:21},(_,j)=>engine.measure(k,j/20));
   const points=pts.map((p,j)=>(32+j*18)+','+(190-155*p.recall)).join(' ');
   return `<polyline fill="none" stroke="${['#66748a','#08766d','#b55112','#5345c1'][i]}" stroke-width="${k===key?4:2}" opacity="${k===key?1:.35}" points="${points}"/>`;
  });
  el('sensitivity').innerHTML=`<h3>How many late tickets do we catch?</h3><svg class="graph" role="img" aria-label="Recall at 5 percentage point intervals. Selected model recall ${rate(result.recall)} at ${percent(cut)}." viewBox="0 0 420 225">
  <path d="M32 35V190H392M32 112H392" stroke="#d8dfec" fill="none"/><text y="24" x="8">100%</text><text x="3" y="190">0%</text>
  ${curves.join('')}<path d="M${32+360*cut} 35V190" stroke="#202944" stroke-dasharray="4 4"/><text y="213" x="32">0%</text><text x="160" y="213">Alert threshold</text><text y="213" x="360">100%</text></svg><p>Bold line · ${titles[key]}. The dashed marker follows the threshold. Lighter lines show the alternatives.</p>`;
 }
 function init(){
  ledger.forEach(o=>el('purchaseRef').add(new Option(o.order_id+' · '+o.supplier,o.order_id)));
  el('purchaseRef').onchange=e=>{selected=+e.target.value;sap()};
  el('postingScope').onchange=sap;
  el('journalFile').onclick=()=>csv('weekly-journal.csv',journalTable());
  el('scoreFile').onclick=()=>csv('test-predictions.csv',scores());
  el('mlModel').onchange=el('intake').onchange=el('mlCut').oninput=ml;
  document.addEventListener('click',e=>{
   const a=e.target.closest('[data-sap],[data-review],[data-intake]');
   if(!a)return;
   if(a.dataset.sap){selected=+a.dataset.sap;el('postingScope').value='order'}
   if(a.dataset.intake)el('intake').value=a.dataset.intake;
   if(a.dataset.review){
    const o=ledger.find(o=>o.order_id===selected);
    if(a.dataset.review!==o.next_review){el('reviewNote').textContent=o.next_review==='Receiving'?'The billed count fits the order. Check the physical receipt.':'The invoice exceeds the approved order. Check the purchasing authorization.';return}
    if(Sim.act(state,'verify',o.ticket_id))refresh();
   }
  });
 }
 return {init,sap,ml,journalTable,scores};
})();
