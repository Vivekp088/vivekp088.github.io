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
  ["it-support", ["IT support · Endpoint operations", "I help colleagues troubleshoot Windows devices, Microsoft 365 sign-ins and network connections. I also set up equipment and walk clients through their installations."]],
  ["security", ["Cybersecurity · IT operations", "I support users and manage access requests at work. In my security labs, I use Windows event records to explore when an alert needs a closer look."]],
  ["networking", ["Networking · Infrastructure", "I work on network and security installations as part of a two-person team. I configure equipment, test connections and explain the setup to clients."]],
  ["analytics", ["Data analytics · Business operations", "I track orders and shipments in Odoo. My analytics projects explore how choices about which records to include can change a business decision."]],
  ["automation", ["Automation · IT operations", "I support Windows and Microsoft 365 users. I build PowerShell and Python tools to make routine checks easier to repeat and compare."]]
]);
const buttons = document.querySelectorAll("[data-role]");
function select(key, updateURL) {
  if (!views.has(key)) key = "all";
  [label.textContent, intro.textContent] = views.get(key);
  const download = find(".cta");
  download.href = key === "all" ? "/Vivek-Patel.pdf" : "/v3/" + key + ".pdf";
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.role === key));
  for (const panel of document.querySelectorAll("[data-view]")) panel.hidden = panel.dataset.view !== key;
  if (updateURL) {
    const url = new URL(location.href);
    if (key === "all") url.searchParams.delete("role");
    else url.searchParams.set("role", key);
    url.hash = "skills";
    history.replaceState(null, "", url);
    find("#selection").textContent = label.textContent + " profile and Resume selected.";
  }
}
for (const button of buttons) button.onclick = () => select(button.dataset.role, true);
find(".filters").hidden = find(".hint").hidden = false;
function restore() {
  select(new URLSearchParams(location.search).get("role"), false);
}
restore();
window.addEventListener("popstate", restore);
