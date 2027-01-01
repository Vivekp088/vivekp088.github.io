'use strict';
const lab=trainLab(tickets);
const labels={base:'Mean baseline',line:'Linear regression',ridge:'Ridge regression',group:'Queue × priority'};
const fmt=(v,k=2)=>v===null?'—':v.toFixed(k);
const percent=v=>v===null?'—':fmt(100*v,1)+'%';
let experiment='time',threshold=25,extra=0,downloadRows=[];
const graph=(name,contents)=>`<svg role="img" aria-label="${name}" viewBox="0 0 430 238" class="graph">${contents}</svg>`;
const grid=(maxX,maxY)=>Array.from({length:5},(_,i)=>`<path d="M42 ${200-i*45}H408 M${42+i*91.5} 20V200" stroke="currentColor" opacity=".14"/><text x="33" text-anchor="end" y="${205-i*45}">${+(maxY*i/4).toFixed(1)}</text><text x="${42+i*91.5}" y="224" text-anchor="middle">${+(maxX*i/4).toFixed(1)}</text>`).join('');
const diag='<path d="M42 200L408 20" stroke="currentColor" stroke-dasharray="5 5" opacity=".65"/>';
const pane=(title,body,note,hero=false)=>`<article class="panel ${hero?'night':''}"><h3>${title}</h3>${body}<p>${note}</p></article>`;
const stats=arr=>'<div class="stats">'+arr.map(([name,v,desc])=>`<div class="stat"><span>${name}</span><b>${v}</b><span>${desc}</span></div>`).join('')+'</div>';
const bars=(pairs,unit='')=>{
  const max=Math.max(...pairs.map(p=>p[1]),.001);
  return pairs.map(([name,n])=>`<div class="meterRow"><span>${name}</span><b>${fmt(n)}${unit}</b><i style="width:${100*n/max}%"></i></div>`).join('');
};
function histogram(values,start,width,number){
  const counts=Array(number).fill(0);
  values.forEach(v=>counts[Math.min(number-1,Math.max(0,Math.floor((v-start)/width)))]++);
  const peak=Math.max(...counts),w=388/number;
  return graph('Distribution. '+counts.join(', ')+' observations per bin',counts.map((n,i)=>{
    const a=start+i*width,h=n/peak*162,x=22+w*i;
    return `<rect x="${x+1}" y="${195-h}" width="${w-2}" height="${h}" rx="3" fill="${a<0?'#10998e':'#6557df'}"><title>${a} to &lt;${a+width} · ${n}</title></rect>
      ${n&&number<19?`<text x="${x+w/2}" text-anchor="middle" y="${188-h}">${n}</text>`:''}
      ${i%Math.ceil(number/9)===0?`<text x="${x}" text-anchor="middle" y="219">${a}</text>`:''}`;
  }).join(''));
}
function timeView(rows){
  const key=el('method').value,predict=lab.models[key];
  const scores=Object.keys(labels).map(k=>lab.score(rows,k)).sort((a,b)=>a.mae-b.mae);
  const s=scores.find(m=>m.key===key),baseline=scores.find(m=>m.key==='base');
  const limit=Math.ceil(Math.max(...rows.map(t=>Math.max(predict(t),t.hours)))/4)*4;
  const cloud=graph('Predicted versus actual resolution hours for '+rows.length+' tickets',grid(limit,limit)+diag+rows.map(t=>{
    const p=predict(t);
    return `<circle cx="${42+366*p/limit}" cy="${200-180*t.hours/limit}" r="4.2" fill="${t.hours>t.target?'#ffbb82':'#74ebe5'}" fill-opacity=".63"><title>#${t.id} · ${fmt(p)}h predicted · ${t.hours}h observed</title></circle>`;
  }).join(''));
  const worst=[...rows].sort((a,b)=>Math.abs(b.hours-predict(b))-Math.abs(a.hours-predict(a))).slice(0,4);
  downloadRows=[['TicketID','Queue','Priority','ActualHours','PredictionHours','ResidualHours','Model'],...rows.map(t=>[t.id,t.queue,t.priority,t.hours,predict(t),t.hours-predict(t),key])];
  const bound=Math.ceil(Math.max(...s.residuals.map(Math.abs))/6+.001)*6;
  return `<p class="briefLab">How long will a ticket take? <b>${lab.train.length}</b> training records · <b>${rows.length}</b> held-out tickets.</p>
  <div class="pair">
  ${pane('Predicted vs. actual',cloud,'Predicted hours across, actual hours up. Orange marks late tickets. Points above the line took longer than predicted. Identical values overlap.',true)}
  ${pane('Model comparison',bars(scores.map(m=>[labels[m.key],m.mae]),'h'),'Mean absolute error in hours. Lower is better. '+labels[scores[0].key]+' ranks first on this selection.')}
  </div>
  ${stats([['Average error',fmt(s.mae)+'h','MAE · absolute'],['Large errors',fmt(s.rmse)+'h','RMSE'],['Fit · R²',fmt(s.r2,3),'1 is perfect'],['Mean residual',fmt(s.bias)+'h','Actual − prediction']])}
  <div class="pair">
  ${pane('Residual distribution',histogram(s.residuals,-bound,bound/6,12),'Hours of error by bin start. Teal indicates overestimates. Purple starts at zero. Each bar counts tickets.')}
  ${pane('Largest errors',worst.map(t=>entry('#'+t.id+' · '+t.queue,fmt(predict(t),1)+'h predicted · '+t.hours+'h actual',fmt(Math.abs(t.hours-predict(t)),1)+'h off')).join(''),'Change the model to see which cases it misses.')}
  </div>
  <p class="insight">${labels[key]} · ${key==='base'?'Every ticket receives the training average.':fmt(Math.abs(baseline.mae-s.mae))+'h '+(s.mae<=baseline.mae?'less':'more')+' average error than the baseline.'} Queue and priority cannot capture the complexity of individual problems.</p>`;
}
function riskView(rows){
  const cut=threshold/100,m=lab.classification(rows,cut);
  const x=42+366*m.fp/(m.fp+m.tn),y=200-180*m.recall;
  const roc=graph('Receiver operating characteristic. Area '+fmt(m.auc,3),grid(100,100)+diag+
    `<polyline points="${m.roc.map(([a,b])=>[42+366*a,200-180*b].join(',')).join(' ')}" fill="none" stroke="#83eada" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="#ffbf86" stroke="white" stroke-width="2"/>`);
  const matrix=[['Late · caught',m.tp],['On time · flagged',m.fp],['Late · missed',m.fn],['On time · cleared',m.tn]];
  downloadRows=[['TicketID','Queue','Priority','ProbabilityLate','Threshold','Alert','ActualLate'],...rows.map(t=>[t.id,t.queue,t.priority,lab.risk(t),cut,+(lab.risk(t)>=cut),+(t.hours>t.target)])];
  const groups=ServiceDesk.groups(rows,'queue').map(g=>[g.name,100*g.misses/g.resolved]);
  return `<p class="briefLab">Logistic regression · Flag tickets with at least ${threshold}% estimated risk of missing their deadline.</p>
  <div class="pair">
  ${pane('ROC curve · AUC '+fmt(m.auc,3),roc,'False alarm rate across, detection rate up (%). Orange shows your cutoff. The dashed line represents random ranking.',true)}
  ${pane('Confusion matrix','<div class="matrix">'+matrix.map(([k,n])=>`<div>${k}<strong>${n}</strong></div>`).join('')+'</div>',(m.tp+m.fp)+' alerts for '+rows.length+' test tickets. '+m.fn+' late tickets would go unflagged.')}
  </div>
  ${stats([['Precision',percent(m.precision),'Late among alerts'],['Recall',percent(m.recall),'Late tickets caught'],['Brier score',fmt(m.brier,3),'Lower is better'],['Baseline Brier',fmt(m.baseline,3),'Constant training rate']])}
  <div class="pair">${pane('Observed miss rate',bars(groups,'%'),'Held-out tickets only. P1 has a 4h target, P2 has 12h and P3 has 24h.')}
  ${pane('Probability calibration',[0,.2,.4,.6,.8].map(low=>{
    const bin=rows.filter(t=>lab.risk(t)>=low&&lab.risk(t)<low+.2);
    return bin.length?entry(percent(bin.reduce((a,t)=>a+lab.risk(t),0)/bin.length)+' predicted',bin.length+' tickets',percent(bin.filter(t=>t.hours>t.target).length/bin.length)+' late'):'';
  }).join(''),'Average probability against observed misses in nonempty 20-point bands. Small groups are noisy.')}</div>`;
}
function simView(open){
  const sim=lab.simulate(open,extra),base=lab.simulate(open,0);
  const events=sim.counts;
  downloadRows=[['SortedRank','LateTickets','ExtraTargetHours','OpenCount'],...events.map((n,i)=>[i+1,n,extra,open.length])];
  const q=ServiceDesk.groups(open,'queue');
  return `<p class="briefLab">How many of the ${open.length} open tickets might miss target? Resample resolution hours from past tickets of the same queue and priority.</p>
  <div class="pair">
  ${pane('Expected late tickets',histogram(events,events[0],1,events.at(-1)-events[0]+1),'Each bar shows how often a given number of tickets ran late across 2,000 possible outcomes.')}
  ${pane('Open workload',bars(q.map(g=>[g.name,g.tickets])),'Resolving a supplier case removes it from the next run. No changes are made to the original CSV.')}
  </div>
  ${stats([['Median misses',sim.median,'2,000 trials'],['Middle 90%',sim.low+'–'+sim.high,'5th–95th percentiles'],['Average misses',fmt(sim.avg,1),'With adjustment'],['Original targets',fmt(base.avg,1),'Average misses']])}
  <p class="insight">Changing deadlines changes the metric without making service faster. Each ticket is treated as newly opened and independent. Age, shared outages and staffing effects are unknown. This is a sensitivity study.</p>`;
}
function model(){
  el('scenario').hidden=experiment!=='risk';
  if(experiment==='risk')explainRisk();
  const time=experiment==='time',sim=experiment==='sim',queue=el('segment').value;
  const match=t=>queue==='all'||t.queue===queue;
  const rows=lab.test.filter(match),open=liveRows().filter(t=>t.hours===null&&match(t));
  for(const b of el('experiments').children)b.setAttribute('aria-pressed',b.dataset.mode===experiment);
  el('fitLabel').hidden=!time;el('tune').hidden=time;
  el('tuning').textContent=sim?'Extend target by '+extra+'h':'Alert cutoff · '+threshold+'%';
  el('adjust').max=sim?12:100;el('adjust').value=sim?extra:threshold;
  el('result').innerHTML=time?timeView(rows):sim?simView(open):riskView(rows);
  const predict=lab.models[el('method').value];
  el('forecast').innerHTML='<article><div class="between"><h3>Supplier cases · this week</h3>'+link('support','Open service desk')+'</div><p>All queues · Estimates at intake. Each correction takes two working hours.</p>'+caseOrders.map(o=>{
    const t=liveRows().find(t=>t.id===o.ticket_id);
    return entry('#'+t.id+' · '+t.queue,fmt(predict(t),1)+'h estimated · '+percent(lab.risk(t))+' late risk · '+caseStatus(t.id),caseLink(t.id,'Investigate'));
  }).join('')+'</article>';
  el('weights').innerHTML='<p>Linear fit · hours = '+fmt(lab.intercept,3)+' + '+fmt(lab.slope,3)+' × target. The group model uses each queue and priority mean.</p><p>Ridge (penalty 2) and logistic regression (penalty 1) use reference levels Identity and P3. Coefficients are hours and log odds respectively. The intercept is unpenalized.</p>'+lab.names.map((n,i)=>entry(n,'Ridge '+fmt(lab.ridge[i],3),'Logit '+fmt(lab.logit[i],3))).join('');
}
el('experiments').onclick=e=>{if(e.target.dataset.mode){experiment=e.target.dataset.mode;model()}};
el('method').onchange=el('segment').onchange=model;
el('adjust').oninput=e=>{if(experiment==='sim')extra=+e.target.value;else threshold=+e.target.value;model()};
el('predCSV').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([downloadRows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
  a.download='asteron-'+experiment+'-'+el('segment').value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};

const queries={
 'Journal audit':`SELECT account, SUM(dr) AS debit, SUM(cr) AS credit, SUM(dr-cr) AS net_debit
FROM (SELECT debit AS account, usd AS dr, 0 AS cr FROM postings
      UNION ALL SELECT credit, 0, usd FROM postings)
GROUP BY account`,
 'Compare models':`SELECT COUNT(*) AS tickets,
 AVG((logistic-late)*(logistic-late)) AS logistic_brier,
 AVG((tree-late)*(tree-late)) AS tree_brier,
 AVG((forest-late)*(forest-late)) AS forest_brier
FROM risk_scores`,
 'Department budget':Company.departmentQuery(3,-1),
 'Regional profit':`SELECT CAST(substr(period,1,4) AS INTEGER)
 + (substr(period,6,2) >= '07') AS fiscal_year, region,
 SUM(profit) AS operating_profit,
 SUM(revenue-cogs-freight-overhead)-SUM(profit) AS difference
 FROM monthly GROUP BY 1,2 ORDER BY 1,3 DESC`,
  'Model accuracy':`SELECT queue, count(*) AS tickets,
       round(avg(abs(actual-linear)),3) AS linear_mae,
       round(avg(abs(actual-ridge)),3) AS ridge_mae,
       round(avg((late-risk)*(late-risk)),4) AS brier
FROM predictions GROUP BY queue ORDER BY ridge_mae DESC`,
  'Invoice audit':`SELECT po, supplier, ticket, billed,
       min(ordered, received) AS supported,
       max(0, billed-min(ordered, received))*unit_usd AS original_gap,
       due AS still_due, case_status
FROM suppliers
ORDER BY original_gap DESC`,
  'Supplier risk':`SELECT t.id, t.priority, t.status, t.hours,
       round(100*t.risk,1) AS intake_risk_pct,
       o.supplier, o.due, o.stock
FROM tickets t JOIN suppliers o ON t.id=o.ticket
ORDER BY t.risk DESC`,
  'Profit by client':`SELECT client, sum(revenue) AS sales,
       sum(revenue-cost) AS gross_profit
FROM shipments GROUP BY client ORDER BY gross_profit DESC`,
  'SLA by queue':`SELECT queue, count(*) AS volume,
       sum(status='Open') AS backlog,
       round(100.0*avg(hours<=target),1) AS on_time_pct
FROM tickets GROUP BY queue`
};
function sqlTables(){
  return {
    postings:Operations.journalTable(),risk_scores:Operations.scores(),
    monthly:Profit.table,departmental:Company.budgets,
    tickets:[['id','queue','priority','status','hours','target','risk'],...liveRows().map(t=>[t.id,t.queue,t.priority,t.status,t.hours,t.target,lab.risk(t)])],
    suppliers:[['po','supplier','product','ticket','stock','due','ordered','received','billed','unit_usd','case_status'],...ledger.map((o,i)=>[o.order_id,o.supplier,o.product,o.ticket_id||null,state.stock[i],state.due[i],o.ordered,o.received,o.billed,o.unit_usd,!o.ticket_id?"Matched":state.resolved.includes(o.ticket_id)?"Resolved":"Open"])],
    predictions:[['id','queue','actual','linear','ridge','late','risk'],...lab.test.map(t=>[t.id,t.queue,t.hours,lab.models.line(t),lab.models.ridge(t),+(t.hours>t.target),lab.risk(t)])],
    shipments:[['id','client','day','revenue','cost'],...state.sales.map(o=>[o.id,o.client,o.shipped,o.amount,o.units*ledger[o.sku].unit_usd])]
  };
}
let job,timer;
function runQuery(){
  job?.terminate();clearTimeout(timer);
  const box=el('sqlResults'),tables=sqlTables();
  el('schema').textContent=Object.entries(tables).map(([name,[cols,...rows]])=>name+' ('+rows.length+') · '+cols.join(', ')).join('\n');
  box.textContent='Running in local SQLite…';
  job=new Worker(new URL('query.js',studioURL));
  function finish(msg){job.terminate();clearTimeout(timer);box.textContent=msg}
  job.onerror=()=>finish('SQLite could not load. Download the SQL audit below.');
  job.onmessage=({data:r})=>{
    if(r.error)return finish(r.error);
    finish(r.values.length>100?'Showing first 100 rows':r.values.length+' rows');
    const table=document.createElement('table');
    for(const [i,row] of [r.columns,...r.values.slice(0,100)].entries()){
      const tr=table.insertRow();
      for(const value of row){
        const cell=document.createElement(i?'td':'th');
        cell.textContent=value??'—';tr.append(cell);
      }
    }
    box.append(table);
  };
  timer=setTimeout(()=>finish('Query stopped after 5 seconds.'),5000);
  job.postMessage({tables,sql:el('sqlEditor').value.trim()});
}
const studioURL=document.currentScript.src;
for(const name of Object.keys(queries).sort((a,b)=>Number(b==='Model accuracy')-Number(a==='Model accuracy')))el('examples').add(new Option(name,name));
el('examples').onchange=()=>{el('auditContext').replaceChildren();el('sqlEditor').value=queries[el('examples').value];runQuery()};
el('sqlEditor').value=queries['Model accuracy'];
el('runSQL').onclick=runQuery;
function financialView(){
  const p=Sim.income(state);
  return `<article><h3>Operating statement · through ${days[state.day-1]}</h3>
   ${entry('Revenue','Shipped orders',usd(p.revenue))}
   ${entry('Cost of goods sold','Units shipped at original unit cost',usd(p.cost))}
   ${entry('Gross profit','Sales less product cost',usd(p.gross))}
   ${entry('Payroll and overhead','Accrued at $480 per day, payable next week',usd(p.fixed))}
   ${entry('Extra shifts','Paid immediately',usd(p.extra))}
   ${entry('Operating profit',p.revenue?percent(p.profit/p.revenue)+' operating margin':'No sales yet',usd(p.profit))}
   <p>Inventory purchases and invoice payments affect cash. Product costs enter profit when units ship.</p></article>`;
}
function dispatchView(){
  const plan=Sim.capacity(state);
  return `<article><small>Dispatch · ${days[state.day-1]}</small><h3>${plan.note}</h3>
    <p>${plan.used} of ${plan.limit} shipments used. An extra shift adds two slots today. Unshipped orders carry over until Friday close.</p>
    ${action('staff',state.day,plan.added?'Extra shift booked':'Book extra shift · $240',state.closed||plan.added||state.cash<240)}
    ${state.day===1&&!state.resolved.includes(109)?caseLink(109,'Restore scanner capacity'):''}</article>`;
}

function explainRisk(){
  const t={priority:el('hypPriority').value,queue:el('hypQueue').value};
  t.target={P1:4,P2:12,P3:24}[t.priority];
  const peers=lab.peers(t),p=lab.risk(t);
  const drivers=lab.names.map((name,i)=>[name,lab.logit[i]]).filter(([name])=>name===t.priority||name===t.queue);
  el('explanation').innerHTML=stats([['Miss risk',percent(p),p>=threshold/100?'Flag for review':'Below cutoff'],['Ridge estimate',fmt(lab.models.ridge(t),1)+'h',t.target+'h target'],['Comparable cases',peers.length,'Training sample'],['Observed late',percent(peers.filter(v=>v>t.target).length/peers.length),'Same queue and priority']])+
    '<p>Logistic model · Start at '+fmt(lab.logit[0])+' log odds for Identity / P3. '+(drivers.length?drivers.map(([name,b])=>name+' contributes '+(b>0?'+':'')+fmt(b)+'.').join(' '):'Both inputs are at the reference level.')+' These are associations in the ticket history, not causal effects.</p>';
}
el('hypPriority').onchange=el('hypQueue').onchange=explainRisk;
function staffing(){
  const daysInfo=['Scanner disruption','Absence cover','Full crew','Early pickup','Extra pickup'];
  const margin=Sim.pending(state).map(o=>o.amount-o.units*ledger[o.sku].unit_usd).sort((a,b)=>b-a);
  const plan=Sim.capacity(state);
  const more=margin.slice(plan.limit-plan.used,plan.limit-plan.used+2);
  return `<article><h3>Dispatch plan · five shifts</h3>
  ${daysInfo.map((n,i)=>{
    const d=i+1,capacity=Sim.capacity({...state,day:d}).limit,used=state.sales.filter(o=>o.shipped===d).length;
    return `<div class="meterRow shift"><span>${days[i]} · ${i===0&&state.resolved.includes(109)?'Scanner restored':n}</span><b>${used} / ${capacity}</b><i style="width:${100*used/capacity}%"></i></div>`;
  }).join('')}
  <p>Orders shipped / available slots. ${state.closed||plan.added?'':more.length?'If stock is available and the highest-margin orders ship first, extra capacity could move '+usd(total(more))+' of gross profit into today for $240. Orders may also ship tomorrow if the week is still open.':'Available slots already cover today’s pending orders.'}</p></article>`;
}
