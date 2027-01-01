"use strict";
// Draw in normalized coordinates so the horizon survives portrait rotation.
export function horizon(g,kind,w,h,t,seed) {
  const {sin,cos,PI}=Math, unit=Math.min(w,h);
  function box(x,y,width,height,color){
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.ceil(width),Math.ceil(height));
  }
  function disc(x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=color;g.fill();
  }
  function wash(...colors){
    const gradient=g.createLinearGradient(0,0,0,h);
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
    box(0,0,w,h,gradient);
  }
  const orbit=kind==="orbit";
  if(orbit)wash("#020818","#101543","#664881","#fea06e");
  else wash("#101538","#3b3972","#db7790","#ffbc84","#17172e");
  for(let i=1;i<Math.min(250,w*.24);i++){
    const x=seed(i)*w,y=seed(i+350)*h*.56;
    box(x,y,i%9?1:2,1,"rgba(255,245,228,"+(.48+.3*sin(t+i))+")");
  }
  if(orbit){
    const cx=w*.48,cy=h*.67+w*1.12,r=w*1.12;
    disc(w*.68,h*.28,unit*.055,"#ffe8bd");
    const earth=g.createRadialGradient(cx,cy,0,cx,cy,r+unit*.04);
    for(const [stop,color] of [[0,"#000414"],[.87,"#07142e"],[.97,"#124a79"],[.978,"#8bf8fd"],[.987,"#7bdbff50"],[1,"#75dfff00"]])
      earth.addColorStop(stop,color);
    disc(cx,cy,r+unit*.04,earth);
    for(let i=0;i<220;i++){
      const x=(seed(i)*w+t*3)%w,y=cy-Math.sqrt(r*r-(x-cx)**2)+unit*(.06+seed(i+100)*.23);
      if(sin(x*.03-y*.05-t*.09)>.12)box(x,y,2,1,"#ffe8a499");
    }
    g.save();g.translate(w*(.52+.21*sin(t*.075)),h*(.435+.035*cos(t*.11)));g.rotate(-.26+.07*sin(t*.12));
    const u=unit/360;g.scale(u,u);
    box(-58,-2,116,4,"#a9a9c1");
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const x=side*(19+12*i)-5;
      box(x,-14,11,28,"#c8d4eb");box(x+1,-13,9,26,"#243977");
      for(let y=-8;y<14;y+=5)box(x+1,y,9,1,"#5165a1");
    }
    box(-10,-13,20,26,"#dbc5aa");box(-10,-13,20,7,"#fff4dc");box(-6,13,12,5,"#8c87a2");
    disc(0,1,5,"#232c50");g.restore();return;
  }
  const rail=h*.825;
  disc(w*.72,h*.49,unit*.082,"#ffdcab");
  for(let layer=0;layer<3;layer++){
    g.beginPath();g.moveTo(0,h);
    for(let x=0;x<=w+3;x+=3){
      const s=x/unit+layer*4;
      g.lineTo(x,h*(.55+layer*.076)+unit*(.055*sin(7*s)+.03*sin(18*s)+.006*cos(74*s)));
    }
    g.lineTo(w,h);g.fillStyle=["#785480","#453b68","#252342"][layer];g.fill();
  }
  box(0,rail,w,h-rail,"#151930");
  for(let i=0;i<74;i++)box(seed(i)*w,rail+seed(i+140)*h*.24,unit*.055,1,"#7e709333");
  const u=Math.max(.8,unit/520);
  for(let x=0;x<w;x+=82*u)box(x,rail,7*u,h,"#0a0d20");
  box(0,rail-4*u,w,8*u,"#090e20");
  const car=90*u,start=((t*46*u+w*.72)%(w+car*5))-car*5;
  for(let j=0;j<5;j++){
    const x=start+j*car;
    box(x,rail-28*u,car-2*u,24*u,"#1a1932");box(x,rail-28*u,car-2*u,3*u,"#f99a74");
    for(let k=0;k<8;k++)box(x+(4+k*10)*u,rail-22*u,7*u,8*u,k===3?"#955976":"#ffdb90");
    box(x,rail-9*u,car-2*u,2*u,"#c85259");
  }
  for(let i=0;i<12;i++){
    const x=seed(i)*w,y=h*(.11+.15*seed(i+66));
    box(x,h-y,3,y,"#080d20");
    for(let n=1;n<6;n++){
      g.beginPath();g.moveTo(x,h-y+y*.09*(n-1));g.lineTo(x-y*.034*n,h-y+y*.16*n);
      g.lineTo(x+y*.034*n,h-y+y*.16*n);g.fillStyle="#080d20";g.fill();
    }
  }
}
