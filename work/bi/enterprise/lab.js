'use strict';
const el = id => document.getElementById(id);
const usd = n => n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const tickets = ServiceDesk.parse(globalThis.SERVICE_DESK_CSV);
const sum = key => ledger.reduce((total,o)=>total+o[key],0);
const money = (label,key)=>'<div>'+label+'<b>'+usd(sum(key))+'</b></div>';
el('metrics').innerHTML=money('Ordered','committed_usd')+money('Received','recorded_usd')+
  money('Invoiced','invoice_usd')+money('Needs review','unsupported_usd');

let selectedPO;
function inspect(o) {
  selectedPO=o.order_id;
  for(const b of el('rows').children)b.setAttribute('aria-pressed',b.value==o.order_id);
  const field = (name,k,total)=>'<div><dt>'+name+'</dt><dd>'+usd(o[total])+'<span>'+o[k]+' boxes</span></dd></div>';
  const ticket=liveRows().find(t=>t.id===o.ticket_id);
  const reason={
    Receiving:'Ask receiving to verify the delivery before finance releases the invoice. The billed quantity exceeds the recorded receipt.',
    Purchasing:'Ask purchasing to confirm an approved order amendment or request a corrected invoice. The invoice exceeds the authorized quantity.',
    Matched:'The invoice fits both the authorized and received quantities. It can proceed to routine payment checks.'
  };
  el('detail').innerHTML=`<small>PO ${o.order_id} &nbsp; / &nbsp; ${o.supplier}</small>
    <h3>${o.product} · ${usd(o.unit_usd)} per box</h3>
    <dl>${field('Ordered','ordered','committed_usd')}${field('Received','received','recorded_usd')}${field('Invoiced','billed','invoice_usd')}</dl>
    <p class="tip ${o.unsupported_usd?'':'good'}">${o.unsupported_usd?o.unsupported_usd/o.unit_usd+' boxes need verification. '+usd(o.unsupported_usd)+' exceeds the matched amount.':'All billed boxes match the order and receipt.'}</p>
    ${ticket?'<p><a href="#support" data-case="'+ticket.id+'">Service desk</a> · Related ticket #'+ticket.id+' · '+ticket.queue+' · '+ticket.priority+' · '+ticket.status+'. See the case for current evidence.</p>':''}
    <a class="more" href="#sap" data-sap="${o.order_id}">Track this invoice →</a>
    <h3>${ticket&&state.verified.includes(ticket.id)?'Verified by '+o.next_review:'Who verifies the original documents?'}</h3><div class="choices"></div><p id="feedback" role="status"></p>`;
  if(ticket&&state.verified.includes(ticket.id)){
    el('feedback').innerHTML=caseLink(ticket.id,ticket.hours===null?'Continue ticket #'+ticket.id:'Review resolved ticket #'+ticket.id);
    return;
  }
  for (const [key,title] of Object.entries({Receiving:'Receiving',Purchasing:'Purchasing',Matched:'Finance'})){
    const b=document.createElement('button');
    b.textContent=title;
    b.onclick=()=>{
      for(const option of b.parentNode.children)option.setAttribute('aria-pressed',option===b);
      if(ticket&&key===o.next_review&&Sim.act(state,'verify',ticket.id)){
        refresh();
        el('feedback').textContent='Verified. ';
        const a=document.createElement('a');a.href='#support';a.dataset.case=ticket.id;
        a.textContent='Continue ticket #'+ticket.id+' →';el('feedback').append(a);return;
      }
      el('feedback').textContent=(key===o.next_review?'Correct. ':'Reconsider. ')+reason[o.next_review];
    };
    el('detail').querySelector('.choices').append(b);
  }
}
function orders(){
  const mode=el('scope').value;
  const shown=ledger.filter(o=>mode==='all'||(mode==='held')===Boolean(o.unsupported_usd));
  el('rows').replaceChildren(...shown.map(o=>{
    const b=document.createElement('button');
    b.className='row';b.value=o.order_id;
    b.innerHTML='<div>'+o.supplier+'<span>PO '+o.order_id+'</span></div><strong class="'+(o.unsupported_usd?'warn':'')+'">'+(o.unsupported_usd?usd(o.unsupported_usd):'Matched')+'</strong>';
    b.onclick=()=>inspect(o);
    return b;
  }));
  el('rows').scrollLeft=0;
  inspect(shown.find(o=>o.order_id===selectedPO)||shown[0]);
}
el('scope').onchange=orders;

let page=0;
const filtered=()=>ServiceDesk.filter(liveRows(),{priority:el('priority').value});
function list(){
  const rows=filtered();
  el('tickets').innerHTML=rows.slice(page*8,page*8+8).map(t=>`<div class="ticket"><b>#${t.id} · ${t.queue}</b><span>${t.priority} · ${t.month}</span><span>${t.hours===null?'Open':t.hours+'h / '+t.target+'h target'}</span></div>`).join('');
  el('prev').disabled=page===0;
  el('next').disabled=(page+1)*8>=rows.length;
  el('page').textContent=(page+1)+' / '+Math.ceil(rows.length/8);
}
el('prev').onclick=()=>{page--;list()};
el('next').onclick=()=>{page++;list()};
function support(){
  const rows=filtered(),m=ServiceDesk.metrics(rows);
  el('chart').innerHTML=`<strong>${m.within} of ${m.resolved} resolved tickets met the deadline · ${m.open} open</strong>`+
    ServiceDesk.groups(rows,'queue').sort((a,b)=>a.sla-b.sla).map(q=>`
    <div class="bar"><b>${q.name}</b><span class="track"><i style="width:${q.sla}%"></i></span>
    <b>${q.sla.toFixed(1)}%</b><span>${q.misses} missed of ${q.resolved}</span></div>`).join('');
  page=0;list();
}
el('priority').onchange=support;

