"use strict";
const buttons = document.querySelectorAll(".filters button");
document.querySelector(".filters").hidden = false;
for (const button of buttons) {
  button.addEventListener("click", () => {
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    for (const card of document.querySelectorAll("article")) {
      card.hidden = button !== buttons[0] && card.dataset.group !== button.textContent;
    }
    document.getElementById("count").textContent = document.querySelectorAll("article:not([hidden])").length + " projects shown";
  });
}
const space = document.getElementById("space");
space.addEventListener("input", () => {
  const value = space.valueAsNumber;
  document.getElementById("result").textContent = !Number.isFinite(value) || value < 0 || value > 100
    ? "Enter a percentage between 0 and 100."
    : (value < 15 ? "Review storage." : "Within policy.") + " Rounded display: " + value.toFixed(2) + "%";
});

const sources = document.querySelectorAll(".choose button");
document.querySelector(".choose").hidden = false;
const pathView = document.getElementById("path");
const rules = {Staff:[10,true],Guest:[20,false],Management:[40,true]};
for (const source of sources) {
  source.addEventListener("click", () => {
    const name = source.textContent;
    const [id, allowed] = rules[name];
    for (const item of sources) item.setAttribute("aria-pressed", String(item === source));
    const badge = document.createElement("strong");
    badge.textContent = allowed ? "Allowed" : "Denied";
    pathView.classList.toggle("denied", !allowed);
    pathView.replaceChildren(badge, " · " + name + " VLAN " + id + " → Services VLAN 30");
  });
}
for (const link of document.querySelectorAll(".skills a")) {
  link.addEventListener("click", () => buttons[0].click());
}
function revealProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches("article[hidden]")) {
    buttons[0].click();
    target.scrollIntoView();
  }
}
window.addEventListener("hashchange", revealProject);
