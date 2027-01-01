'use strict';
const Company=(()=>{
 const d=historyData;
 const drivers={
  Finance:[9,'finance','Cash available'],HR:[6,'sales','Extra shifts'],
  IT:[8,'support','Unresolved supplier cases'],Logistics:[14,'sales','Dispatch slots left'],
  Operations:[12,'home','Days completed'],Purchasing:[7,'orders','Unpaid invoices'],
  Quality:[5,'orders','Supplier checks completed'],Sales:[12,'sales','Sales collected'],
  Support:[10,'reports','Open support tickets'],Warehouse:[17,'stock','Boxes in stock']
 };
 const names=d.staff.map(r=>r[0]);
 const sum=(a,k)=>a.reduce((v,r)=>v+r[k],0);
 const fmt=v=>v.toLocaleString('en-US'), dollars=v=>usd(Math.round(v)),pc=v=>(100*v).toFixed(1)+'%';
 const short=v=>'$'+(v/1e6).toFixed(2)+'M';
 function group(m,h){
  const rows=d.rows.filter(r=>r[0]===m&&(h<0||r[1]===h));
  return [3,4,5,6,7,8,9].map(k=>sum(rows,k));
 }
 const budgets=[['period','region','department','allocated','budget']];
 for(let m=0;m<48;m++)for(let h=0;h<4;h++){
  const overhead=group(m,h)[5];
  let cumulative=0,prev=0;
  names.forEach((name,i)=>{
   cumulative+=drivers[name][0];
   const end=Math.round(overhead*cumulative/100);
   const amount=end-prev;prev=end;
   budgets.push([d.months[m],d.hubs[h],name,amount,Math.round(75000*drivers[name][0]/100)]);
  });
 }
 const trend=(train,i)=>{
  const n=train.length,center=(n-1)/2,mean=train.reduce((a,b)=>a+b,0)/n;
  const slope=train.reduce((a,b,j)=>a+(j-center)*(b-mean),0)/(n*(n*n-1)/12);
  return mean+slope*(i-center);
 };
 function evaluate(series){
  const train=series.slice(0,-12),test=series.slice(-12);
  return [train.slice(-12),test.map((_,i)=>trend(train,train.length+i))].map(pred=>({
   pred,mae:pred.reduce((a,b,i)=>a+Math.abs(b-test[i]),0)/12
  }));
 }
 function snapshot(y,h){
  const months=Array.from({length:48},(_,m)=>group(m,h));
  const series=months.slice(12*y,12*y+12);
  const year=series[0].map((_,i)=>sum(series,i));
  const lines=budgets.slice(1).filter(r=>Math.floor(d.months.indexOf(r[0])/12)===y&&(h<0||r[1]===d.hubs[h]));
  const departments=names.map((name,i)=>{
   const rows=lines.filter(r=>r[2]===name);
   return [name,sum(rows,3),sum(rows,4),d.staff[i][1]];
  }).sort((a,b)=>b[1]-a[1]);
  return {year,series,departments,months,lines,label:'FY'+(23+y)+' · '+(d.hubs[h]||'All regions')};
 }
 function plan(a,price,volume,freight){
  const revenue=a[2]*(1+price/100)*(1+volume/100);
  const cost=(a[3]+a[4]*(1+freight/100))*(1+volume/100);
  return Math.round(revenue-cost-a[5]);
 }
 function download(name,s,type='text/plain'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([s],{type}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 }
 let data,dept='Warehouse',brief='';
 function week(){
  const cap=Sim.capacity(state);
  return [dollars(state.cash),state.overtime.length,3-state.resolved.length,state.closed?0:cap.limit-cap.used,
   state.closed?5:state.day-1,6-state.paid.length,state.verified.length,dollars(Sim.income(state).revenue),
   ServiceDesk.metrics(liveRows()).open,fmt(state.stock.reduce((x,y)=>x+y))];
 }
 function detail(){
  const [name,cost,budget,n]=data.departments.find(a=>a[0]===dept);
  const [weight,route,metric]=drivers[name];
  el('teamInfo').innerHTML=`<small>${name} · ${n} employees company-wide</small><h3>${dollars(Math.abs(cost-budget))} ${cost>budget?'over':'under'} budget</h3>
   <p>${dollars(cost)} allocated from ${weight}% of overhead against a ${dollars(budget)} plan. This is a planning assumption, not a measured team expense.</p>
   <div class="weekKpi"><small>This week · All regions</small><b>${week()[names.indexOf(name)]}</b>${metric}</div>
   <a class="more" href="#${route}">Open ${el('routes').querySelector('a[href="#'+route+'"]').textContent} →</a>`;
  for(const b of el('teamBars').children)b.setAttribute('aria-pressed',b.dataset.team===dept);
 }
 function scenario(){
  const inputs=[...el('planning').querySelectorAll('input')];
  const changes=inputs.map(e=>{e.nextElementSibling.textContent=e.value+'%';return +e.value});
  const a=data.year,profit=plan(a,...changes),delta=profit-a[6];
  el('estimate').innerHTML=`<small>Projected operating profit</small><b>${dollars(profit)}</b>${delta>0?'+':''}${dollars(delta)} vs. recorded profit`;
  brief=`Asteron Supply — ${data.label} · Planning review
Revenue ${dollars(a[2])} | Operating profit ${dollars(a[6])} | Margin ${pc(a[6]/a[2])}
Largest allocation: ${data.departments[0][0]} at ${dollars(data.departments[0][1])}.
Total overhead ${dollars(a[5])} against ${dollars(sum(data.departments,2))} planned.
Scenario: price ${changes[0]}%, volume ${changes[1]}%, freight rate ${changes[2]}%.
Projected operating profit ${dollars(profit)}. Change ${dollars(delta)}.
${delta>0?'Pilot this mix with one product family and measure realized demand.':'Retain baseline pricing while evaluating shipping costs and demand.'}
Assumes fixed overhead, constant unit cost and independent price and volume. No causal inference.
Department amounts use fixed allocation weights. Budget is $75,000 per hub-month.`;
 }
 function forecast(models,actual){
  const series=[actual,...models.map(m=>m.pred)];
  const high=Math.ceil(Math.max(...series.flat())/100000)*100000;
  const x=i=>65+i*51,y=v=>207-179*v/high;
  const labels=['Actual','Prior year','Linear trend'];
  const colors=['#4035b6','#007566','#b64c14'];
  const months=['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];
  const mad=models[0].pred.reduce((n,p,i)=>n+(Math.abs(p-actual[i])<Math.abs(models[1].pred[i]-actual[i])),0);
  return `<div class="plotLegend">${labels.map((n,i)=>`<b style="color:${colors[i]}">${['●','◆','▪'][i]} ${n}</b>`).join('')}</div>
  <div class="plotScroll" tabindex="0" aria-label="FY26 profit comparison in dollars"><svg viewBox="0 0 655 240" role="img" aria-label="Actual profit and two forecasts. Monthly amounts available in table below.">
  ${[0,.25,.5,.75,1].map(q=>`<path d="M62 ${y(high*q)}H638" stroke="#dce3ef"/><text x="56" y="${y(high*q)+4}" text-anchor="end">$${high*q/1000}k</text>`).join('')}
  ${months.map((m,i)=>`<text x="${x(i)}" y="230" text-anchor="middle">${m}</text>`).join('')}
  ${series.map((values,j)=>`<polyline fill="none" stroke="${colors[j]}" stroke-width="2.5" stroke-dasharray="${['none','6 4','3 4'][j]}" points="${values.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>
  ${values.map((v,i)=>`<g transform="translate(${x(i)} ${y(v)})" fill="${colors[j]}"><title>${months[i]} · ${labels[j]} · ${dollars(v)}</title>${j===0?'<circle r="4"/>':'<rect x="-3" y="-3" width="6" height="6" transform="rotate('+(j===1?45:0)+')"/>'}</g>`).join('')}`).join('')}</svg></div>
  <p>The prior-year estimate was closer in ${mad} of 12 months. One year of testing cannot establish that this will hold next year.</p>
  <details><summary>Compare all 12 months</summary><div class="plotScroll" tabindex="0"><table><thead><tr><th>Month</th>${labels.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody>${months.map((m,i)=>`<tr><th>${m}</th>${series.map(s=>'<td>'+dollars(s[i])+'</td>').join('')}</tr>`).join('')}</tbody></table></div></details>`;
 }
 function matrix(y,h){
  const cells=d.lines.map((name,j)=>[name,...[0,1,2,3].map(q=>{
   const rows=d.rows.filter(r=>Math.floor(r[0]/3)===4*y+q&&(h<0||r[1]===h)&&r[2]===j);
   return sum(rows,9)/sum(rows,5);
  })]);
  const values=cells.flatMap(row=>row.slice(1)),lo=Math.min(...values),hi=Math.max(...values);
  el('marginGrid').innerHTML=`<thead><tr><th>Family</th>${['Jul–Sep','Oct–Dec','Jan–Mar','Apr–Jun'].map(q=>'<th>'+q+'</th>').join('')}</tr></thead><tbody>
  ${cells.map(([name,...row])=>`<tr><th>${name}</th>${row.map(v=>`<td style="background:rgba(36,174,154,${.03+.38*(v-lo)/(hi-lo||1)})">${pc(v)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  const i=values.indexOf(lo),j=values.indexOf(hi);
  el('rangeNote').textContent=`Lowest margin · ${cells[Math.floor(i/4)][0]}, Q${1+i%4} (${pc(lo)}). Highest · ${cells[Math.floor(j/4)][0]}, Q${1+j%4} (${pc(hi)}).`;
 }

 function draw(){
  const y=+el('fy').value,h=+el('hub').value;
  data=snapshot(y,h);
  const {year:a,series,departments,months}=data;
  const prev=y?snapshot(y-1,h).year:null;
  const diff=prev?pc((a[6]-prev[6])/prev[6])+' vs. prior year':'First year on file';
  el('businessKpi').innerHTML=stats([['Revenue',short(a[2]),fmt(a[0])+' orders'],['Operating profit',short(a[6]),diff],['Operating margin',pc(a[6]/a[2]),'After overhead'],['Overhead',short(a[5]),pc(a[5]/sum(departments,2))+' of budget']]);
  const metric=+el('seriesMetric').value;
  const high=Math.max(...series.map(r=>r[metric]));
  el('monthBars').innerHTML=series.map((r,i)=>`<button data-m="${i}" aria-label="${d.months[12*y+i]} · ${dollars(r[metric])}" title="${dollars(r[metric])}"><i style="height:${pc(r[metric]/high)}"></i><span>${['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'][i]}</span></button>`).join('');
  inspectMonth(series.findIndex(r=>r[metric]===high));
  const vals=[a[2],-a[3],-a[4],-a[5],a[6]];
  let run=0;
  el('bridge').innerHTML=vals.map((v,i)=>{
   if(i===4)run=0;
   const start=run;run+=v;
   return `<div><span>${['Revenue','Goods','Freight','Overhead','Profit'][i]}</span><div><i style="left:${pc(Math.min(start,run)/a[2])};width:${pc(Math.abs(v)/a[2])}"></i></div><b>${dollars(v)}</b></div>`;
  }).join('');
  el('teamBars').innerHTML=departments.map(([name,amount])=>`<button data-team="${name}"><span>${name}</span><i style="width:${pc(amount/departments[0][1])}"></i><b>${dollars(amount)}</b></button>`).join('');
  detail();scenario();matrix(y,h);
  queries['Department budget']=departmentQuery(y,h);
  const models=evaluate(months.map(r=>r[6]));
  const best=models[0].mae<=models[1].mae?0:1;
  el('validation').innerHTML=`<small>Profit forecast · ${d.hubs[h]||'All regions'} · Fixed FY26 test</small><h3>${best?'Linear trend':'Same month last year'} had the lower average error</h3>
   <p>Trained on July 2022 through June 2025. Compared with the next 12 months, held out from training. Lower mean absolute error is better.</p>
   ${models.map(({mae},i)=>`<div class="meterRow">${i?'Linear trend':'Same month last year'}<b>${dollars(mae)} / month</b><i style="width:${pc(mae/Math.max(...models.map(m=>m.mae)))}"></i></div>`).join('')}
   ${forecast(models,months.slice(-12).map(r=>r[6]))}
   <a class="more" href="#model">Compare ticket models →</a>`;
 }
 function inspectMonth(i){
  const r=data.series[i];
  [...el('monthBars').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  el('monthDetail').textContent=d.months[+el('fy').value*12+i]+' · '+dollars(r[2])+' revenue · '+dollars(r[6])+' profit';
 }
 function departmentQuery(y,h){
  return `SELECT department, SUM(allocated) AS overhead,
 SUM(budget) AS plan, SUM(allocated-budget) AS variance
 FROM departmental
 WHERE period BETWEEN '${d.months[12*y]}' AND '${d.months[12*y+11]}'${h<0?'':" AND region = '"+d.hubs[h]+"'"}
 GROUP BY department ORDER BY overhead DESC`;
 }
 function init(){
  el('fy').onchange=el('hub').onchange=el('seriesMetric').onchange=draw;
  el('teamBars').onclick=e=>{const b=e.target.closest('button');if(b){dept=b.dataset.team;detail()}};
  el('monthBars').onclick=e=>{const b=e.target.closest('button');if(b)inspectMonth(+b.dataset.m)};
  el('planning').oninput=scenario;
  el('baseline').onclick=()=>{el('planning').querySelectorAll('input').forEach(e=>e.value=0);scenario()};
  el('brief').onclick=()=>download('management-review.txt',brief);
  el('budgetCSV').onclick=()=>download('department-costs.csv',[budgets[0],...data.lines].map(r=>r.join(',')).join('\r\n'),'text/csv');
 }
 return {departmentQuery,budgets,plan,snapshot,evaluate,draw,init,download};
})();
