'use strict';
let state=Sim.create();
const liveRows=()=>Sim.snapshot(state,tickets);
const caseOrders=ledger.filter(o=>o.ticket_id).sort((a,b)=>a.priority.localeCompare(b.priority));
const caseLink=(id,label='Ticket #'+id)=>`<a class="more" href="#support" data-case="${id}">${label} →</a>`;
let selectedCase=caseOrders[0].ticket_id;
const days=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const total=(a,f=x=>x)=>a.reduce((v,x)=>v+f(x),0);
const action=(type,id,label,disabled=false)=>`<button class="do" data-act="${type}" data-id="${id}" ${disabled?'disabled':''}>${label}</button>`;
const link=(key,text)=>`<a class="more" href="#${key}">${text} →</a>`;
const entry=(title,desc,right)=>`<div class="entry"><div><b>${title}</b><span>${desc}</span></div>${right}</div>`;
const openTasks=()=>ledger.filter((o,i)=>Sim.locked(state,i));
const heading=(title,subtitle)=>`<h2>${title}</h2><p>${subtitle}</p>`;
const activity=(n)=>state.log.slice(-n).reverse().map(e=>entry(e.note,days[e.day-1],e.delta?'<b>'+usd(e.delta)+'</b>':'')).join('')||'<p>No transactions yet. Ship a sales order to record your first payment.</p>';
function cashChart(){
  // Five illustrative opening balances provide context before Monday.
  const values=[71000,68000,75500,74000,82000];
  const labels=['Mon','Tue','Wed','Thu','Fri'];
  let balance=82000;
  for(let day=1;day<=state.day;day++){
    balance+=total(state.log.filter(e=>e.day===day),e=>e.delta);
    values.push(balance);labels.push(days[day-1].slice(0,3));
  }
  const min=Math.floor(Math.min(...values)/10000)*10000-10000;
  const step=Math.ceil((Math.max(...values)-min+1000)/20000)*5000;
  const x=i=>63+i*498/(values.length-1),y=v=>207-(v-min)*43/step;
  const points=values.map((v,i)=>x(i)+','+y(v)).join(' ');
  const grid=Array.from({length:5},(_,i)=>`<path d="M63 ${207-i*43}H570" stroke="#dfe5ed" stroke-dasharray="4 4"/><text x="2" y="${212-i*43}">$${(min+i*step)/1000}k</text>`).join('');
  return `<svg class="cash" role="img" aria-label="Cash balances in dollars, from last Monday to today: ${values.join(', ')}" viewBox="0 0 590 250">
    <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#5b53e8" stop-opacity=".25"/><stop offset="1" stop-color="#5b53e8" stop-opacity=".01"/></linearGradient></defs>
    ${grid}<polygon points="63,207 ${points} 561,207" fill="url(#shade)"/>
    <polyline points="${points}" fill="none" stroke="#6054d8" stroke-width="4" stroke-linejoin="round"/>
    ${values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#6054d8" stroke="white" stroke-width="2"><title>${labels[i]} · ${usd(v)}</title></circle><text x="${x(i)}" text-anchor="middle" y="239">${i===values.length-1?'Today':labels[i]}</text>`).join('')}
  </svg>`;
}
function refresh(){
  const s=state,work=Sim.pending(s),tasks=openTasks();
  const outstanding=total(s.due),revenue=total(s.sales,o=>o.amount);
  const next=caseOrders.find(o=>tasks.includes(o));
  const decision={
    160:['Should we pay for 52 sensors?','Purchasing approved 50. Check the extra '+usd(800)+' before releasing payment.'],
    109:s.day===1?['Can we ship the third order?','The scanner is offline. Confirm the delivery to restore one dispatch slot.']:['Did we receive all 970 boxes?','Check the signed receipt before paying for 70 disputed boxes.'],
    123:['Where are the missing boxes?','The supplier billed 320. The warehouse recorded 290. Find the missing receipt.']
  };
  const priority=next?['support',...decision[next.ticket_id]]:
    work.length?['sales',Sim.capacity(s).limit===Sim.capacity(s).used?'Check dispatch capacity':'Ship open orders',Sim.capacity(s).limit===Sim.capacity(s).used?'Book another shift if available or carry orders forward.':'Collect customer payments.']:
    outstanding?['finance','Settle supplier invoices','Review the matched balances.']:null;
  const card=(key,name,value,note)=>`<a class="stat" href="#${key}"><span>${name} <i>→</i></span><b>${value}</b><span>${note}</span></a>`;
  const done=s.closed;
  el('home').innerHTML=`<div class="heading"><div><small>${done?'Week complete':days[s.day-1]+' · Day '+s.day+' of 5'}</small>
    <h1>${done?'Weekly report':'Weekly operations'}</h1></div>
    ${done?link('finance','Export ledger'):action('close',0,s.day===5?'Close week':'End day →')}</div>
    ${done?'':'<p class="mission">Track shipments, supplier invoices and cash through Friday’s close.</p>'}
    <div class="stats">
    ${card('finance','Cash available',usd(s.cash),'Started with $82,000')}
    ${card('sales','Sales collected',usd(revenue),s.sales.length+' of '+s.day*3+' orders shipped')}
    ${card('finance','Supplier balances',usd(outstanding),6-s.paid.length+' unpaid invoices')}
    ${card('support','Open cases',tasks.length,'Linked to purchase orders')}</div>
    <div class="split"><article><div class="between"><h3>Cash balance</h3>${link('finance','Finance')}</div>
    <span class="muted">Last week and this week · USD</span>${cashChart()}</article>
    <article class="focus"><small>${done?'Friday close':next?'Case #'+next.ticket_id+' · '+caseStatus(next.ticket_id):'Next priority'}</small>
    <h3>${done?(work.length||outstanding?'Work left open':'All settled'):priority?priority[1]:'All caught up'}</h3>
    <p>${done?work.length+' unshipped orders. '+usd(outstanding)+' still owed. Cash changed by '+usd(s.cash-82000)+' this week.':priority?priority[2]:'End the day to move forward.'}</p>
    ${!done&&next?caseLink(next.ticket_id,'Investigate ticket'):!done&&priority?link(priority[0],'Open '+({support:'service desk',sales:'sales orders',finance:'finance'})[priority[0]]):link('finance','Review ledger')}
    <div class="progress">Invoices settled <b>${s.paid.length} / 6</b></div><progress value="${s.paid.length}" max="6" aria-label="Invoices settled"></progress></article></div>
    <article class="profitCall"><small>Four years of sales</small><h2>Which region gained profit share?</h2><a class="more" href="#profit">Open profit explorer →</a>${Profit.preview()}</article>
    <article class="methodGuide">
      <h3>Operational checks</h3>
      <div class="paths">
      <a href="#sql" data-query="Invoice audit"><small>SQL · Procurement</small><b>Which charges need proof?</b>Match invoices against orders and receipts. <strong>Inspect the SQL →</strong></a>
      <a href="#reports"><small>Business intelligence</small><b>Are we meeting deadlines?</b>Compare the opening snapshot with your results. <strong>Explore the report →</strong></a>
      <a href="#model"><small>Data science</small><b>How reliable is a forecast?</b>Test four models against 174 completed tickets. <strong>Compare models →</strong></a>
      </div></article>
    <article><div class="between"><h3>Orders to ship · ${Sim.capacity(s).limit-Sim.capacity(s).used} slots left</h3>${link('sales','View orders')}</div>
    ${work.slice(0,3).map(o=>entry(o.client,ledger[o.sku].product+' · '+o.units+' boxes','<b>'+usd(o.amount)+'</b>')).join('')||'<p>All current orders have shipped.</p>'}</article>`;
  const full=Sim.capacity(s).used>=Sim.capacity(s).limit;
  el('sales').innerHTML=heading('Sales orders','Ship from available stock. Payment is recorded at shipment.')+link('stock','Replenish short stock')+dispatchView()+
    '<article><h3>Awaiting shipment</h3>'+ (work.map(o=>entry(o.client+' · SO '+o.id,days[o.day-1]+' · '+ledger[o.sku].product+' · '+o.units+' boxes · '+usd(o.amount),action('ship',o.id,full?'Shift full':s.stock[o.sku]<o.units?'Short stock':'Ship order',done||full||s.stock[o.sku]<o.units))).join('')||'No orders waiting.')+'</article><article><h3>Shipped this week</h3>'+ (s.sales.map(o=>entry(o.client+' · SO '+o.id,days[o.shipped-1]+' · '+o.units+' boxes',usd(o.amount))).join('')||'No sales yet.')+'</article>';
  el('sales').insertAdjacentHTML('beforeend',staffing());
  el('stock').innerHTML=heading('Inventory','Buy only the shortage at the original price. Restocks arrive immediately and debit cash.')+
    '<article>'+ledger.map((o,i)=>{
      const need=total(work.filter(w=>w.sku===i),w=>w.units);
      const cost=(need-s.stock[i])*o.unit_usd;
      return entry(o.product,o.supplier+' · '+need+' requested · '+s.stock[i]+' in stock',
        cost>0?action('restock',o.order_id,'Buy '+(need-s.stock[i])+' · '+usd(cost),done||cost>s.cash):'<b>Covered</b>');
    }).join('')+link('sales','Ship orders')+'</article>';
  el('finance').innerHTML=heading('Finance',usd(s.cash)+' available · '+usd(outstanding)+' outstanding. Payments affect this ledger only. No funds move.')+
    '<article><div class="between"><h3>Accounts payable</h3>'+link('orders','Original documents')+'</div>'+ledger.map((o,i)=>entry(o.supplier+' · PO '+o.order_id,usd(s.due[i])+' due',
    Sim.locked(s,i)?caseLink(o.ticket_id):action('pay',o.order_id,!s.due[i]?'Paid':s.cash<s.due[i]?'Low cash':'Pay invoice',done||!s.due[i]||s.cash<s.due[i]))).join('')+
    '</article><article><div class="between"><h3>Activity ledger</h3>'+action('export',0,'Export CSV')+'</div>'+activity(100)+'</article>';
  el('finance').insertAdjacentHTML('beforeend',financialView());
  el('finance').insertAdjacentHTML('beforeend','<a class="more" href="#sql" data-query="Profit by client">Check gross profit by customer in SQL →</a>');
  orders();support();renderDesk();
  if(location.hash==='#sap')Operations.sap();
  const m=ServiceDesk.metrics(liveRows());
  const within=liveRows().filter(t=>s.resolved.includes(t.id)&&t.hours<=t.target).length;
  if(done){
    const ontime=s.sales.filter(o=>o.shipped===o.day).length;
    el('home').insertAdjacentHTML('afterbegin',`<article class="handoff"><small>Friday · Management review</small>
      <h3>${usd(Sim.income(s).profit)} operating profit</h3>
      <p>${ontime} of 15 orders shipped on the requested day. ${within} of 3 supplier tickets met target. ${s.overtime.length} extra shifts cost ${usd(s.overtime.length*240)}.</p>
      <p>${ontime<15?'Review Tuesday and Thursday capacity before accepting another rush order.':'Every order shipped on time.'} ${within<3?'Prioritize the four-hour invoice ticket on Monday.':'All supplier deadlines met.'}</p>
      <button data-replay>Restart week</button> ${link('finance','Review statement')}</article>`);
  }
  el('home').insertAdjacentHTML('beforeend',`<article class="handoff"><div class="between"><h3>Supplier cases</h3>${link('reports','Service reports')}</div>
    <p>${s.resolved.length} of 3 resolved · ${within} on time · ${usd(total(tasks,o=>o.unsupported_usd))} in question</p>
    ${caseOrders.map(o=>entry('#'+o.ticket_id+' · '+Sim.tasks[o.ticket_id][0],o.priority+' · PO '+o.order_id+' · '+caseStatus(o.ticket_id),caseLink(o.ticket_id,'Review'))).join('')}
    <p>Company-wide · ${m.open} open · ${m.within} of ${m.resolved} completed on time</p></article>`);
}
let riskCase=null;
const menu=el('menu'), routes=el('routes');
function menuState(open){
  menu.setAttribute('aria-expanded',String(open));
  routes.classList.toggle('expanded',open);
  menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>menuState(!routes.classList.contains('expanded'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&routes.classList.contains('expanded')){menuState(false);menu.focus()}
});
document.addEventListener('click',e=>{
  if(!e.target.closest('aside'))menuState(false);
  const route=e.target.closest('aside a');
  if(route&&route.hash===location.hash){
    e.preventDefault();menuState(false);el('content').focus({preventScroll:true});window.scrollTo(0,0);
  }
});
document.querySelector('.skip').onclick=e=>{
  e.preventDefault();menuState(false);el('content').focus({preventScroll:true});window.scrollTo(0,0);
};
function navigate(event){
  menuState(false);
  const id=location.hash.slice(1);
  if(id==='profit')Profit.render();
  if(id==='reports')mountReport();
  if(id==='sql'){
    el('auditContext').innerHTML=el('examples').value==='Invoice audit'?'<p class="insight">Three-way matching compares billed units with the smaller of ordered and received units. The original gap stays visible after a correction so you can trace the change. A gap needs investigation and does not automatically mean an overcharge.</p>':'';
    runQuery();
  }
  if(id==='support')renderDesk();
  const active=Array.from(document.querySelectorAll('main>section')).find(n=>n.id===id)||el('company');
  for(const section of document.querySelectorAll('main>section'))section.hidden=section!==active;
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+active.id){a.setAttribute('aria-current','page');if(menu.offsetWidth===0)a.scrollIntoView({block:'nearest',inline:'nearest'})}
    else a.removeAttribute('aria-current');
  }
  if(active.id==='sap')Operations.sap();
  else el('paperTrail').replaceChildren();
  if(active.id==='ml')Operations.ml();
  if(active.id==='company')Company.draw();
  if(active.id==='book')Workbook.open();else Workbook.stop('Stopped.');
  if(active.id==='model'){
    const t=tickets.find(row=>row.id===riskCase);
    el('caseContext').innerHTML=t?`<div class="insight"><b>Ticket #${t.id} · ${t.queue} · ${t.priority}</b><br>The intake model estimated ${(100*lab.risk(t)).toFixed(1)}% risk of missing the ${t.target}h target. The alert threshold determines who gets flagged. Your timing determines the outcome. ${caseLink(t.id,'Return to case')}</div>`:'';
    model();
  }
  const title=active.querySelector('h1,h2');
  document.title=title.innerText+' · Asteron Supply';
  const current=routes.querySelector('[aria-current]');
  el('area').textContent=current?.textContent.trim()||'Help';
  if(event){title.tabIndex=-1;title.focus({preventScroll:true})}
  el('status').textContent='';
  window.scrollTo(0,0);
  if(id==='orders')el('rows').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-replay]'))el('reset').click();
  const anchor=e.target.closest('a');
  if(anchor?.hash==='#sql'){
    const requested=anchor.dataset.query;
    if(requested){el('examples').value=requested;el('sqlEditor').value=queries[requested]}
  }
  if(anchor?.hash==='#model'){
    const fromCase=tickets.find(row=>row.id===Number(anchor.dataset.risk));
    if(fromCase){
      riskCase=fromCase.id;
      experiment='risk';el('segment').value='all';
      el('hypPriority').value=fromCase.priority;el('hypQueue').value=fromCase.queue;
    }else{
      riskCase=null;
      if(anchor.closest('.paths')){experiment='time';el('segment').value='all'}
    }
  }
  const target=e.target.closest('[data-case],[data-po]');
  if(target){
    if(target.dataset.case){selectedCase=Number(target.dataset.case);renderDesk()}
    else {selectedPO=Number(target.dataset.po);el('scope').value='all';orders()}
  }
  const b=e.target.closest('[data-act]');
  if(!b)return;
  const type=b.dataset.act;
  if(type==='export'){
    const rows=state.log.map(l=>[l.day,'"'+l.note.replaceAll('"','""')+'"',l.delta,l.balance].join(','));
    const url=URL.createObjectURL(new Blob([['Day,Action,ChangeUSD,BalanceUSD','1,Opening balance,0,82000',...rows].join('\r\n')],{type:'text/csv'}));
    const a=document.createElement('a');a.download='asteron-ledger.csv';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  if(Sim.act(state,type,Number(b.dataset.id))){
    refresh();el('status').textContent=state.log.at(-1).note+' · Cash '+usd(state.cash);
    el('status').tabIndex=-1;el('status').focus();
  }
});
el('openGuide').onclick=()=>{location.hash='guide';window.scrollTo(0,0)};
el('reset').onclick=()=>{el('confirm').returnValue='';el('confirm').showModal()};
el('confirm').onclose=()=>{if(el('confirm').returnValue==='yes'){state=Sim.create();riskCase=null;selectedCase=160;selectedPO=null;el('scope').value='all';el('priority').value='all';refresh();location.hash='home';navigate()}};
window.addEventListener('hashchange',navigate);
Operations.init();Company.init();Profit.init();refresh();navigate();

function caseStatus(id){
  const t=tickets.find(t=>t.id===id), h=state.finished[id],left=t.target-Sim.elapsed(state);
  if(h!=null)return 'Resolved in '+h+'h · '+(h<=t.target?'On time':'Late');
  return (state.closed?'Unresolved · ':'')+(left<0?-left+'h overdue':left+'h left');
}
function renderDesk(){
  const s=state,id=selectedCase,o=caseOrders.find(o=>o.ticket_id===id);
  const t=tickets.find(t=>t.id===id),i=ledger.indexOf(o);
  const [title,step,outcome]=Sim.tasks[id],verified=s.verified.includes(id),fixed=s.resolved.includes(id);
  const impact=id===123?'30 boxes missing from inventory':usd(o.unsupported_usd)+' potential overcharge';
  const messages={
    109:'The scanner dropped out before we closed the delivery. The invoice lists 970 boxes. Our receiving log has 900.',
    123:'The warehouse connection went down during unloading. We logged 290 boxes but the supplier billed 320.',
    160:'Our import shows 52 sensors against a purchase order for 50. Can you confirm what we actually owe?'
  };
  const doc='<a class="more" href="#orders" data-po="'+o.order_id+'">Review PO '+o.order_id+' →</a>';
  el('desk').innerHTML=`<div class="heading"><div><small>${days[s.day-1]} · ${s.closed?'Week closed':(8-s.shift)+' working hours left'}</small><h2>Service desk</h2></div>${link('reports','Service reports')}</div>
    <div class="cases"><div class="inbox"><b>Supplier inbox · ${openTasks().length} open</b>
    ${caseOrders.map(r=>`<button aria-pressed="${r===o}" data-case="${r.ticket_id}"><span class="level ${r.priority}">${r.priority}</span> #${r.ticket_id} · ${r.queue}<strong>${Sim.tasks[r.ticket_id][0]}</strong><span>${caseStatus(r.ticket_id)}</span></button>`).join('')}</div>
    <article class="case"><small>Case #${id} · ${t.target}h target</small><h3>${title}</h3>
      <div class="impact">${o.supplier} · ${fixed?'Reconciled':impact}</div>
      <p><b>${id===160?'Accounts payable':'Warehouse team'}</b><br>${messages[id]}</p>
      ${verified?'<p><b>'+o.next_review+' confirmed</b><br>'+outcome+'</p>':'<p><b>Next step</b><br>'+step+' Open the order and choose the right team to verify it.</p>'}
      <div class="between">${doc}${fixed?link('finance',s.paid.includes(o.order_id)?'View payment':'Pay '+usd(s.due[i])):s.closed?'Week closed':verified?action('resolve',id,'Apply fix · 2h'):'Awaiting verification'}</div>
      ${fixed?'<p class="impact">'+caseStatus(id)+' · '+(id===123?'30 boxes added':'Invoice reduced by '+usd(o.unsupported_usd))+'</p>':''}
      <details class="evidence"><summary>How do we know?</summary>
      <p><b>Invoice matching</b><br>${o.billed} billed − ${Math.min(o.ordered,o.received)} supported = ${o.billed-Math.min(o.ordered,o.received)} boxes to verify. At ${usd(o.unit_usd)} each, that puts ${usd(o.unsupported_usd)} in question.</p>
      <a href="#sql" data-query="Invoice audit">Check the invoice calculation →</a>
      <p><b>Deadline risk</b><br>The model uses the queue and priority at intake. It estimates ${percent(lab.risk(t))} late risk. The model cannot verify an invoice or authorize payment.</p>
      <a href="#ml" data-intake="${id}">Compare models →</a>
      <a href="#model" data-risk="${id}">Test the risk estimate →</a>
      </details>
    </article></div>
    <p>All three cases start Monday morning. A fix takes two hours. Ending a day advances to the next eight-hour shift. ${link('model','Compare estimates')}</p>`;
}
async function mountReport(){
  const host=el('report'),m=ServiceDesk.metrics(liveRows());
  el('reportIntro').textContent='This week · '+m.open+' open · '+m.resolved+' resolved. Compare against the opening snapshot without changing your week.';
  if(host.loadWeek){host.loadWeek();return}
  if(host.busy)return;
  host.busy=true;
  const root=host.shadowRoot||host.attachShadow({mode:'open'});
  root.textContent='Loading service reports…';
  try{
    const response=await fetch('../index.html');
    if(!response.ok)throw Error('Report unavailable');
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    const layout=doc.querySelector('.report-layout');
    const title=doc.querySelector('.report-title');
    if(!layout||!title)throw Error('Missing report');
    const panel=document.createElement('div');
    panel.className='reportbook embedded';
    panel.append(title,layout);
    const styles=['style','field','ocean'].map(name=>{
      const sheet=document.createElement('link');
      sheet.rel='stylesheet';sheet.href='../'+name+'.css';return sheet;
    });
    const theme=document.createElement('link');
    theme.rel='stylesheet';theme.href=new URL('reports.css',studioURL);
    root.replaceChildren(...styles,theme,panel);
    host.loadWeek=mountDeskReport(root,
      linked=>liveRows().filter(t=>!linked||caseOrders.some(o=>o.ticket_id===t.id)),
      id=>{selectedCase=id;location.hash='support'});

  }catch{
    root.textContent='Service report unavailable. Reopen this tab to retry or view queue totals in Service desk.';
  }finally{host.busy=false}
}
