"use strict";
const find = selector => document.querySelector(selector);
const menu = find("#utilities");
const printButton = find("#print");
printButton.hidden = false;
printButton.onclick = () => {
  menu.open = false;
  window.print();
};
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", event => {
  if (menu.open && event.key === "Escape") {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
const earlier = find(".earlier");
let wasOpen;
window.addEventListener("beforeprint", () => {
  wasOpen = earlier.open;
  earlier.open = true;
});
window.addEventListener("afterprint", () => { earlier.open = wasOpen; });

const label = find("#roleLabel");
const intro = find("#roleIntro");
const views = new Map([
  ["all", [label.textContent, intro.textContent]],
  ["it-support", ["IT support · Endpoint operations", "When a sign-in fails, I start by checking whether the same account works on another device."]],
  ["security", ["Cybersecurity · IT operations", "I handle access requests at work. In my lab, I use Windows logs to trace what launched PowerShell."]],
  ["networking", ["Networking · Infrastructure", "On installation jobs, I configure routers and switches, test Wi-Fi and walk customers through the setup."]],
  ["analytics", ["Data analytics · Business operations", "I track orders in Odoo. In a sample service desk report, I found that including open tickets changed the on-time rate by seven percentage points."]],
  ["automation", ["Automation · IT operations", "I use PowerShell to check free space and Python to compare restored files with their originals."]]
]);
const buttons = document.querySelectorAll("[data-role]");
function select(key, updateURL) {
  if (!views.has(key)) key = "all";
  [label.textContent, intro.textContent] = views.get(key);
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.role === key));
  for (const panel of document.querySelectorAll("[data-view]")) panel.hidden = panel.dataset.view !== key;
  if (updateURL) {
    const url = new URL(location.href);
    if (key === "all") url.searchParams.delete("role");
    else url.searchParams.set("role", key);
    url.hash = "skills";
    history.replaceState(null, "", url);
    find("#selection").textContent = label.textContent + " selected.";
  }
}
for (const button of buttons) button.onclick = () => select(button.dataset.role, true);
find(".filters").hidden = false;
function restore() {
  select(new URLSearchParams(location.search).get("role"), false);
}
restore();
window.addEventListener("popstate", restore);
