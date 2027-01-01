'use strict';
const Profit=(()=>{
 const d=historyData, colors=['#5445cd','#008376','#c05016','#b0316a','#2564ad','#657017'];
 const money=v=>'$'+v.toLocaleString('en-US'), pct=x=>(100*x).toFixed(1)+'%';
 const table=[['period','region','family','orders','units','revenue','cogs','freight','overhead','profit'],
  ...d.rows.map(([m,h,f,...v])=>[d.months[m],d.hubs[h],d.lines[f],...v])];
 let selected=-1;
 function periods(key,k,width){
  const start=width===3?24:0,names=key===1?d.hubs:d.lines;
  return Array.from({length:(48-start)/width},(_,i)=>{
   const m=start+i*width,label='FY'+(23+Math.floor(m/12))+(width===3?' Q'+(1+i%4):'');
   const rows=d.rows.filter(r=>r[0]>=m&&r[0]<m+width);
   const sum=rows.reduce((s,r)=>s+r[k],0);
   const bars=names.map((name,j)=>{
    const group=rows.filter(r=>r[key]===j);
    const v=group.reduce((s,r)=>s+r[k],0);
    return {name,j,v,share:v/sum,group};
   }).sort((a,b)=>b.v-a.v);
   return {sum,label,bars};
  });
 }
 function render(){
  const key=+el('by').value,k=+el('measure').value,width=+el('grain').value;
  const cols=periods(key,k,width),names=key===1?d.hubs:d.lines;
  const share=el('scaleMode').value==='share',max=Math.max(...cols.map(c=>c.sum));
  const value=v=>k===4?v.toLocaleString('en-US'):money(v);
  const compact=v=>(k===4?'':'$')+(v/1e6).toFixed(2)+'M';
  el('chartName').textContent=(share?'Share of ':'Total ')+el('measure').selectedOptions[0].text.toLowerCase()+' by '+el('by').selectedOptions[0].text.toLowerCase();
  const chosen=selected<0?cols.at(-1).bars[0].j:selected;
  const rank=c=>c.bars.findIndex(b=>b.j===chosen)+1;
  const first=cols[0],last=cols.at(-1);
  el('leaders').textContent=`${names[chosen]} moved from ${pct(first.bars[rank(first)-1].share)} (#${rank(first)}) in ${first.label} to ${pct(last.bars[rank(last)-1].share)} (#${rank(last)}) in ${last.label}.`;
  const dim=j=>selected!==-1&&j!==selected;
  [...el('bands').children].forEach((b,i)=>b.setAttribute('aria-pressed',i-1===selected));
  let curves='',bars='',prev=[];
  const narrow=matchMedia("(max-width: 620px)").matches;
  const step=narrow?96:cols.length===4?202:146,w=narrow?68:86,W=(cols.length-1)*step+w+16;
  const text=(x,y,s,fill='#293453')=>`<text x="${x+w/2}" y="${y}" text-anchor="middle" font-size="${narrow?14:13}" font-weight="600" fill="${fill}">${s}</text>`;
  cols.forEach(({label,sum,bars:list},i)=>{
   const x=8+i*step,h=320*(share?1:sum/max);
   let y=373-h;
   bars+=text(x,17,label)+text(x,36,compact(sum),'#62718a');
   list.forEach(({j,name,v,share:s},r)=>{
    const z=y+h*s,a=x-step+w,b=(x+a)/2,c=colors[j];
    if(i){
     const [t,u]=prev[j];
     curves+=`<path fill="${c}" opacity="${dim(j) ? .045 : selected===j ? .52 : .25}" d="M${a} ${t} C${b} ${t} ${b} ${y} ${x} ${y} V${z} C${b} ${z} ${b} ${u} ${a} ${u}Z"/>`;
    }
    prev[j]=[y,z];
    bars+=`<g data-band="${j}" opacity="${dim(j) ? .32 : 1}"><title>${label} · #${r+1} ${name} · ${value(v)} · ${pct(s)}</title><rect x="${x}" y="${y+1}" rx="4" width="${w}" height="${z-y-2}" fill="${c}"/>${text(x,(y+z)/2+4,share?pct(s):compact(v),'white')}</g>`;
    y=z;
   });
  });
  el('ribbons').innerHTML=`<svg role="img" aria-label="Ranked distribution by period. Exact values follow the chart." viewBox="0 0 ${W} 380" style="min-width:${W*(narrow ? .83 : .8)}px">${curves+bars}</svg>`;
  el('exact').innerHTML=`<thead><tr><th>Period</th>${names.map(n=>'<th>'+n+'</th>').join('')}<th>Total</th></tr></thead><tbody>${cols.map(c=>`<tr><th>${c.label}</th>${names.map((n,j)=>'<td>'+value(c.bars.find(b=>b.j===j).v)+'</td>').join('')}<td>${value(c.sum)}</td></tr>`).join('')}</tbody>`;
  const group=last.bars.find(b=>b.j===chosen).group;
  const [rev,cost,ship,oh,profit]=[5,6,7,8,9].map(i=>group.reduce((s,r)=>s+r[i],0));
  el('cut').innerHTML=`<small>${last.label} · ${names[chosen]}</small><h2>Where each sales dollar goes</h2>
   <p>${money(rev)} in sales yielded ${money(profit)} in operating profit.</p>
   ${[cost,ship,oh,profit].map((v,i)=>`<div class="allocation"><span>${['Goods','Freight','Overhead','Profit'][i]}</span><i style="width:${pct(v/rev)};background:${colors[[4,2,0,1][i]]}"></i><b>${pct(v/rev)}</b><span>${money(v)}</span></div>`).join('')}`;
 }
 function legend(){
  const names=+el('by').value===1?d.hubs:d.lines;
  el('bands').innerHTML=['All',...names].map((n,i)=>`<button data-band="${i-1}">${i?`<i style="background:${colors[i-1]}"></i>`:''}${n}</button>`).join('');
 }
 function init(){
  legend();
  matchMedia('(max-width: 620px)').addEventListener('change',()=>{if(!el('profit').hidden)render()});
  const chart=el('ribbons');
  const updateHint=()=>document.querySelector('.scrollHint').hidden=chart.scrollWidth<=chart.clientWidth+1;
  new ResizeObserver(updateHint).observe(chart);
  el('grain').addEventListener('change',()=>requestAnimationFrame(updateHint));
  el('by').onchange=()=>{selected=-1;legend();render()};
  for(const id of ['measure','scaleMode','grain'])el(id).onchange=render;
  el('profit').onclick=e=>{
   const node=e.target.closest('[data-band]');
   if(node){selected=selected===+node.dataset.band?-1:+node.dataset.band;render()}
  };
  el('exportHistory').onclick=()=>{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([table.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
   a.download='monthly.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  el('checksHistory').innerHTML=Object.entries(d.checks).map(([n,v])=>`<p>${n} · <b>${v?'Passed':'Failed'}</b></p>`).join('');
  el('incidentHistory').innerHTML=d.incidents.map(([h,n,late,hours])=>`<p><b>${d.hubs[h]}</b> · ${n} tickets · ${pct(late/n)} late · ${(hours/n).toFixed(1)} hours on average</p>`).join('');
 }
 function preview(){
  const columns=periods(1,9,12);
  const last=[];
  let paths='',blocks='';
  columns.forEach(({bars},i)=>{
   let y=0;
   for(const {share,j} of bars){
    const x=i*78,b=y+share*80;
    if(i){
     const [t,u]=last[j];
     paths+='<path fill="'+colors[j]+'" opacity=".28" d="M'+(x-58)+' '+t+'c29 0 29 '+(y-t)+' 58 '+(y-t)+'V'+b+'c-29 0 -29 '+(u-b)+' -58 '+(u-b)+'Z"/>';
    }
    blocks+='<rect fill="'+colors[j]+'" x="'+x+'" y="'+y+'" width="20" height="'+(b-y-1)+'" rx="2"/>';
    last[j]=[y,b];y=b;
   }
  });
  return '<svg aria-hidden="true" viewBox="0 0 254 80">'+paths+blocks+'</svg>';
 }
 return {table,periods,init,render,preview};
})();
