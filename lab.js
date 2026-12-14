"use strict";
const buttons = document.querySelectorAll(".filters button");
document.querySelector(".filters").hidden = false;
for (const button of buttons) {
  button.addEventListener("click", () => {
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    for (const card of document.querySelectorAll("article")) {
      card.hidden = button !== buttons[0] && card.dataset.group !== button.textContent;
    }
  });
}
const space = document.getElementById("space");
space.addEventListener("input", () => {
  const value = space.valueAsNumber;
  document.getElementById("result").textContent = !Number.isFinite(value) || value < 0 || value > 100
    ? "Enter a percentage between 0 and 100."
    : (value < 15 ? "Review storage." : "Within policy.") + " Rounded display: " + value.toFixed(2) + "%";
});

// An original mathematical surface, not measured project data.
const ctx = document.getElementById("terrain").getContext("2d");
for (let x=0;x<1080;x+=32) for (let y=0;y<910;y+=32) {
  ctx.fillStyle="rgba(192,241,210,.19)";
  ctx.fillRect(x,y,2,2);
}
for (let row=0;row<68;row++) {
  ctx.beginPath();
  for (let x=-5;x<=1090;x+=3) {
    const t=row/68;
    const ridge=(center,width)=>Math.exp(-Math.pow((x-center)/width,2));
    const y=485+row*4-305*ridge(710-330*t,175+95*t)-108*ridge(130+400*t,120)
      +42*Math.sin(x/90+t*4)+60*Math.sin(t*5+x/155);
    ctx.lineTo(x,y);
  }
  ctx.lineWidth=row%8===0?2.7:1.6;
  ctx.strokeStyle="hsl("+(82+row*1.4)+" 74% "+(78-row*.44)+"%)";
  ctx.stroke();
}
