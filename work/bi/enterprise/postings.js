'use strict';
// Teaching journal. A purchase order is a commitment, not a posting.
function accounting(s,ledger){
 const journal=[];
 const add=(day,doc,event,debit,credit,amount)=>journal.push([day,doc,event,debit,credit,amount]);
 const clearing='GR/IR',ap='Supplier payable';
 for(const o of ledger){
  add(0,o.order_id,'Goods receipt','Inventory',clearing,o.recorded_usd);
  add(0,o.order_id,'Invoice',clearing,ap,o.invoice_usd);
 }
 for(const l of s.log){
  const {day,id,type,delta}=l;
  if(type==='resolve'){
   const o=ledger.find(o=>o.ticket_id===id);
   if(id===123)add(day,o.order_id,'Receipt correction','Inventory',clearing,o.unsupported_usd);
   else add(day,o.order_id,'Supplier credit',ap,clearing,o.unsupported_usd);
  }
  if(type==='pay')add(day,id,'Payment',ap,'Cash',-delta);
  if(type==='restock')add(day,id,'Cash restock','Inventory','Cash',-delta);
  if(type==='ship'){
   const sale=s.sales.find(o=>o.id===id);
   add(day,id,'Goods issue','Cost of sales','Inventory',sale.units*ledger[sale.sku].unit_usd);
   add(day,id,'Cash sale','Cash','Sales',delta);
  }
  if(type==='staff')add(day,day,'Extra shift','Payroll','Cash',-delta);
 }
 for(let day=1;day<=s.day;day++)add(day,day,'Daily accrual','Payroll','Accrued expenses',480);
 const balance=(account,doc)=>journal.reduce((v,[,ref,,dr,cr,x])=>v+(!doc||doc===ref?x*((dr===account)-(cr===account)):0),0);
 const totals={
  cash:82000+balance('Cash'),inventory:balance('Inventory'),due:0-balance(ap),
  variance:balance(clearing),income:-balance('Sales')-balance('Cost of sales')-balance('Payroll')
 };
 return {journal,balance,totals};
}
if(typeof module!=='undefined')module.exports=accounting;
