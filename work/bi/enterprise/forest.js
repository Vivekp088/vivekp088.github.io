'use strict';
// Binary categorical splits on intake fields only. Train/test dates come from trainLab.
function buildForest(lab){
 const fields=['queue','priority'];
 const candidates=fields.flatMap(key=>Array.from(new Set(lab.train.map(t=>t[key]))).sort().map(value=>({key,value})));
 const missed=t=>Number(t.hours>t.target);
 const rate=a=>a.reduce((v,t)=>v+missed(t),0)/a.length;
 const impurity=p=>2*p*(1-p);
 const matches=(t,n)=>t[n.key]===n.value;
 let seed=160;
 const draw=n=>Math.floor(n*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
 function fit(rows,depth,random){
  const p=rate(rows),node={p,n:rows.length};
  if(!depth||p===0||p===1)return node;
  const remaining=candidates.slice();
  let best=0;
  for(let i=0;i<(random?4:candidates.length);i++){
   const c=remaining.splice(random?draw(remaining.length):0,1)[0];
   const yes=rows.filter(t=>matches(t,c)),no=rows.filter(t=>!matches(t,c));
   if(Math.min(yes.length,no.length)<10)continue;
   const gain=impurity(p)-(impurity(rate(yes))*yes.length+impurity(rate(no))*no.length)/rows.length;
   if(gain>best){best=gain;Object.assign(node,c,{yes,no})}
  }
  if(node.key){
   node.yes=fit(node.yes,depth-1,random);
   node.no=fit(node.no,depth-1,random);
  }
  return node;
 }
 function walk(tree,t,path){
  let n=tree;
  while(n.key){
   const yes=matches(t,n);
   if(path)path.push(n.key+' '+(yes?'is ':'is not ')+n.value);
   n=yes?n.yes:n.no;
  }
  return n;
 }
 const tree=fit(lab.train,4,false);
 const trees=Array.from({length:51},()=>fit(lab.train.map(()=>lab.train[draw(lab.train.length)]),5,true));
 const models={base:()=>lab.rate,logistic:lab.risk,tree:t=>walk(tree,t).p,forest:t=>trees.reduce((v,n)=>v+walk(n,t).p,0)/trees.length};
 const scores=Object.fromEntries(Object.entries(models).map(([key,predict])=>[key,lab.test.map(t=>[predict(t),missed(t)])]));
 const ranks={};
 function measure(key,threshold){
  const pairs=scores[key];
  let tp=0,fp=0,fn=0,tn=0,brier=0;
  for(const [p,y] of pairs){
   if(p>=threshold){if(y)tp++;else fp++}else if(y)fn++;else tn++;
   brier+=(p-y)**2;
  }
  const pos=pairs.filter(a=>a[1]),neg=pairs.filter(a=>!a[1]);
  const auc=ranks[key]??=pos.reduce((v,[p])=>v+neg.reduce((s,[q])=>s+(p>q?1:p===q?.5:0),0),0)/(pos.length*neg.length);
  return {tp,fp,fn,tn,brier:brier/pairs.length,auc,precision:tp+fp?tp/(tp+fp):null,recall:tp/(tp+fn)};
 }
 return {models,measure,explain(t){const path=[];return {path,leaf:walk(tree,t,path)}}};
}
if(typeof module!=='undefined')module.exports=buildForest;
