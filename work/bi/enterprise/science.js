'use strict';
// Small dense models with an unpenalized intercept. No network or random fitting.
function trainLab(source){
  const closed=source.filter(t=>t.status==='Resolved');
  const train=closed.filter(t=>t.month<'2026-05'), test=closed.filter(t=>t.month>='2026-05');
  const mean=a=>a.reduce((v,x)=>v+x,0)/a.length;
  const sq=x=>x*x, dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const late=t=>Number(t.hours>t.target);
  const names=['Intercept','P1','P2','Applications','Connectivity','Devices'];
  const features=t=>[1,...names.slice(1).map(k=>Number(t.queue===k||t.priority===k))];
  const X=train.map(features);
  function solve(A,b){
    const m=A.map((row,i)=>[...row,b[i]]);
    for(let i=0;i<m.length;i++){
      const pivot=m[i][i];
      m[i]=m[i].map(v=>v/pivot);
      for(let j=0;j<m.length;j++)if(j!==i){
        const f=m[j][i];m[j]=m[j].map((v,k)=>v-f*m[i][k]);
      }
    }
    return m.map(row=>row.at(-1));
  }
  const sigmoid=x=>1/(1+Math.exp(-x));
  function fit(binary,penalty){
    let beta=names.map(()=>0);
    for(let k=0;k<(binary?12:1);k++){
      const p=X.map(x=>binary?sigmoid(dot(x,beta)):0);
      const h=names.map((_,i)=>names.map((_,j)=>X.reduce((v,x,r)=>v+x[i]*x[j]*(binary?p[r]*(1-p[r]):1),0)+(i===j&&i?penalty:0)));
      const grad=names.map((_,i)=>X.reduce((v,x,r)=>v+x[i]*((binary?late(train[r]):train[r].hours)-p[r]),0)-(i?penalty*beta[i]:0));
      const delta=solve(h,grad);
      beta=beta.map((v,i)=>v+delta[i]);
    }
    return beta;
  }
  const ridge=fit(false,2),logit=fit(true,1);
  const risk=t=>sigmoid(dot(features(t),logit));
  const x=mean(train.map(t=>t.target)),y=mean(train.map(t=>t.hours));
  const slope=mean(train.map(t=>(t.target-x)*(t.hours-y)))/mean(train.map(t=>sq(t.target-x)));
  const rate=mean(train.map(late));
  const groups=new Map();
  for(const t of train){
    const key=t.queue+t.priority;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(t.hours);
  }
  const peers=t=>groups.get(t.queue+t.priority);
  const models={base:()=>y,line:t=>y+slope*(t.target-x),group:t=>mean(peers(t)??[y]),ridge:t=>dot(features(t),ridge)};
  function score(rows,key){
    const residuals=rows.map(t=>t.hours-models[key](t)),mse=mean(residuals.map(sq));
    const avg=mean(rows.map(t=>t.hours)),variance=mean(rows.map(t=>sq(t.hours-avg)));
    return {key,mae:mean(residuals.map(Math.abs)),rmse:Math.sqrt(mse),r2:variance?1-mse/variance:null,bias:mean(residuals),residuals};
  }
  function classification(rows,cut){
    const points=rows.map(t=>[risk(t),late(t)]);
    const pos=points.filter(p=>p[1]),neg=points.filter(p=>!p[1]);
    const count=(arr,c)=>arr.filter(([v])=>v>=c).length;
    const tp=count(pos,cut),fp=count(neg,cut),tn=neg.length-fp,fn=pos.length-tp;
    const auc=pos.length&&neg.length?mean(pos.map(([v])=>mean(neg.map(([w])=>v===w?.5:Number(v>w))))):null;
    const roc=[Infinity,...new Set(points.map(p=>p[0]).sort((a,b)=>b-a))].map(c=>[count(neg,c)/(neg.length||1),count(pos,c)/(pos.length||1)]);
    return {tp,fp,tn,fn,roc,auc,precision:tp+fp?tp/(tp+fp):null,recall:pos.length?tp/pos.length:null,
      brier:mean(points.map(([p,v])=>sq(p-v))),baseline:mean(points.map(([,v])=>sq(rate-v)))};
  }
  function simulate(open,buffer){
    let seed=173;
    const draw=a=>a[Math.floor(((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)*a.length)];
    const counts=Array.from({length:2000},()=>open.reduce((v,t)=>v+Number(draw(peers(t))>t.target+buffer),0)).sort((a,b)=>a-b);
    return {low:counts[99],high:counts[1899],median:counts[999],avg:mean(counts),counts};
  }
  return {train,test,models,score,risk,classification,simulate,logit,ridge,names,peers,rate,slope,intercept:y-slope*x};
}
if(typeof module!=='undefined')module.exports=trainLab;
