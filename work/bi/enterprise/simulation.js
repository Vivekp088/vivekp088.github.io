// A five-day training ledger. A posted transaction never mutates the source data.
const Sim = (() => {
  const clients = ['Oak Street Clinic','Juniper Health','Northstar Labs','Summit Medical','Vista Care','Harbor Diagnostics'];
  const tasks = {
    109:['Receiving scanner offline','Match the dock log to the signed delivery slip.','The slip confirms 900 boxes. The supplier credits the other 70.'],
    123:['Warehouse sync interrupted','Replay the pending receipt and verify it against the packing list.','The packing list confirms 30 more boxes, now in stock.'],
    160:['Invoice import duplicated units','Verify the approved quantity with purchasing.','The supplier removes two duplicate sensors from the bill.']
  };
  function create() {
    return {day:1, cash:82000, closed:false, log:[], shipments:[], paid:[], resolved:[], finished:{}, verified:[], shift:0, overtime:[],
      stock:ledger.map(o=>o.received), due:ledger.map(o=>o.invoice_usd), sales:[]};
  }
  function demand(day){
    return [0,1,2].map((n)=>{
      const sku=((day-1)*3+n)%6;
      const units=Math.floor(ledger[sku].received * [.34,.41,.31,.56,.67][day-1]);
      return {sku,day,units,id:7000+day*10+n,client:clients[(day+n-1)%6],
        amount:units*Math.ceil(ledger[sku].unit_usd*1.28)};
    });
  }
  function pending(s){
    return Array.from({length:s.day},(_,i)=>demand(i+1)).flat().filter(o=>!s.shipments.includes(o.id));
  }
  const locked=(s,i)=>ledger[i].ticket_id&&!s.resolved.includes(ledger[i].ticket_id);
  // Only the three purchase-linked rows are playable. The CSV remains immutable.
  const elapsed=s=>s.closed?40:(s.day-1)*8+s.shift;
  function snapshot(s,source){
    return source.map(t=>Object.hasOwn(s.finished,t.id)?
      {...t,status:'Resolved',hours:s.finished[t.id]}:t);
  }
  function capacity(s){
    const scanner=s.day===1&&!s.resolved.includes(109);
    const limit=[0,scanner?2:3,2,4,2,4][s.day];
    const note=['',scanner?'Scanner outage · fix #109 to recover one slot':'Scanner online','One dispatcher out sick','Full warehouse crew','Carrier pickup moved earlier','Extra Friday pickup'][s.day];
    const added=s.overtime.includes(s.day);
    return {limit:limit+(added?2:0),used:s.sales.filter(o=>o.shipped===s.day).length,note,added};
  }
  function income(s){
    const revenue=s.sales.reduce((v,o)=>v+o.amount,0);
    const cost=s.sales.reduce((v,o)=>v+o.units*ledger[o.sku].unit_usd,0);
    const fixed=480*s.day,extra=240*s.overtime.length;
    return {revenue,cost,gross:revenue-cost,fixed,extra,profit:revenue-cost-fixed-extra};
  }
  function act(s,type,id){
    if(s.closed) return false;
    let note,delta=0;
    if(type==='staff'){
      if(id!==s.day||capacity(s).added||s.cash<240)return false;
      s.overtime.push(s.day);delta=-240;note='Booked an extra dispatch shift';
    }else if(type==='ship'){
      if(capacity(s).used>=capacity(s).limit)return false;
      const o=pending(s).find(t=>t.id===id);
      if(!o||o.units>s.stock[o.sku])return false;
      s.stock[o.sku]-=o.units;s.shipments.push(id);
      delta=o.amount;s.sales.push({...o,shipped:s.day});
      note='Shipped SO '+id+' · '+o.client;
    }else if(type==='restock'){
      const i=ledger.findIndex(r=>r.order_id===id);
      if(i<0)return false;
      const short=pending(s).filter(t=>t.sku===i).reduce((v,t)=>v+t.units,0)-s.stock[i];
      if(short<=0||short*ledger[i].unit_usd>s.cash)return false;
      delta=-short*ledger[i].unit_usd;
      s.stock[i]+=short;note='Bought '+short+' boxes of '+ledger[i].product;
    }else if(type==='verify'){
      const order=ledger.find(o=>o.ticket_id===id);
      if(!id||!order||s.verified.includes(id)||s.resolved.includes(id))return false;
      s.verified.push(id);
      note=order.next_review+' verified PO '+order.order_id+' for #'+id;
    }else if(type==='resolve'){
      const i=ledger.findIndex(r=>r.ticket_id===id);
      if(i<0||!locked(s,i)||!s.verified.includes(id))return false;
      s.shift+=2;
      s.finished[id]=elapsed(s);
      s.resolved.push(id);
      if(id===123)s.stock[i]+=ledger[i].billed-ledger[i].received;
      else s.due[i]-=ledger[i].unsupported_usd;
      note='Resolved #'+id+' · '+tasks[id][2];
    }else if(type==='pay'){
      const i=ledger.findIndex(r=>r.order_id===id);
      if(i<0||locked(s,i)||s.paid.includes(id)||s.due[i]>s.cash)return false;
      delta=-s.due[i];s.due[i]=0;s.paid.push(id);note='Paid PO '+id+' · '+ledger[i].supplier;
    }else if(type==='close'){
      if(s.day===5){s.closed=true;note='Friday closed'}
      else {s.shift=0;note='Started day '+(++s.day)}
    }else return false;
    s.cash+=delta;
    s.log.push({type,id,day:s.day,note,delta,balance:s.cash});
    return true;
  }
  return {capacity,income,elapsed,snapshot,create,act,demand,pending,locked,tasks};
})();
