"use strict";
const one = (s) => document.querySelector(s);
const cards = [...document.querySelectorAll("article")];
const picker = one("#picker");
const getCard = (id) => cards.find((card) => card.id === id);
const aliases = {
  f1: "race",
  lab: "network",
  networking: "network",
  powershell: "tools",
  uptime: "reliability",
  security: "soc",
  projects: "work",
  home: "top",
  phishing: "rutgers",
};
function draw(canvas, kind, color) {
  if (typeof paint === "function") paint(canvas, kind, color);
}
function route(jump = true) {
  const raw = location.hash.slice(1);
  const id = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  const requested = getCard(id);
  const card = requested || getCard(picker.value) || cards[0];
  for (const item of cards) {
    item.hidden = item !== card;
    const link = one('.list a[href="#' + item.id + '"]');
    if (item === card) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  picker.value = card.id;
  const active = requested || (id === "work" && document.body.dataset.theme);
  const color = active ? card.dataset.color : "#ffac72";
  const theme = active ? card.id : "home";
  document.body.dataset.theme = active ? theme : "";
  document.body.style.setProperty("--accent", color);
  one(".title span").textContent = "vivek@portfolio   ~ / " + theme;
  draw(one("#scene"), theme, color);
  draw(card.querySelector("canvas"), card.id, card.dataset.color);
  if (!jump || !raw) return;
  let target = raw === "lab" ? one("#lab") : requested ? one("#work") : document.getElementById(id);
  if (target) target.scrollIntoView({ block: "start" });
}
picker.hidden = false;
picker.addEventListener("change", () => go(picker.value));
function go(id) {
  if (location.hash === "#" + id) route();
  else location.hash = id;
}
window.addEventListener("hashchange", () => route());
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (getCard(link.hash.slice(1)) || link.hash === location.hash) {
    e.preventDefault();
    go(link.hash.slice(1));
    if (link.classList.contains("next") || link.closest(".skills"))
      getCard(link.hash.slice(1))?.focus({ preventScroll: true });
  }
});
route(false);
window.addEventListener("load", () => route());
const input = one("#command"),
  output = one("#output");
const historyLines = [];
let cursor = 0;
function write(message) {
  const line = document.createElement("div");
  line.textContent = message;
  output.append(line);
  while (output.children.length > 14) output.firstChild.remove();
  output.scrollTop = output.scrollHeight;
}
function run(value) {
  const text = value.trim();
  input.value = "";
  if (!text) return;
  historyLines.push(text);
  if (historyLines.length > 30) historyLines.shift();
  cursor = historyLines.length;
  const words = text.toLowerCase().split(/\s+/);
  const cmd = words[0];
  if (cmd === "clear") {
    output.replaceChildren();
    return;
  }
  write("$ " + text);
  if (["hello", "hi", "whoami"].includes(cmd)) {
    write("Hello! I’m Vivek. Try “open f1” for race data or “open network” for the VLAN lab.");
  } else if (cmd === "help") {
    write(
      "hello · ls · open <project> · skills · about · home · clear\nUse ↑ and ↓ for history. This local demo only navigates the portfolio.",
    );
  } else if (cmd === "ls") {
    write("Open a project with open <name>\n" + cards.map((c) => c.id).join(" · "));
  } else {
    const key = (["open", "cd"].includes(cmd) ? words.slice(1).join(" ") : words.join(" "))
      .replace(/^\.\//, "")
      .replace(/\/$/, "");
    const id =
      key === "~" || key === ".." ? "top" : Object.hasOwn(aliases, key) ? aliases[key] : key;
    const card =
      getCard(id) || cards.find((c) => c.querySelector("h3").textContent.toLowerCase() === key);
    if (card || ["skills", "work", "about", "top"].includes(id)) {
      const dest = key === "lab" ? "lab" : card ? card.id : id;
      write("Opening ~/" + dest);
      input.blur();
      go(dest);
    } else write("Unknown command. Try help or ls.");
  }
  if (document.activeElement === input) input.scrollIntoView({ block: "nearest" });
}
one("form").hidden = false;
one(".hints").hidden = false;
one("form").onsubmit = (e) => {
  e.preventDefault();
  run(input.value);
};
for (const hint of document.querySelectorAll(".hints button"))
  hint.onclick = () => {
    input.focus({ preventScroll: true });
    run(hint.textContent);
  };
input.onkeydown = (e) => {
  if (e.key === "Escape") {
    input.blur();
    return;
  }
  if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
  e.preventDefault();
  cursor = Math.max(0, Math.min(historyLines.length, cursor + (e.key === "ArrowUp" ? -1 : 1)));
  input.value = historyLines[cursor] || "";
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.target.closest("input,select,textarea,[contenteditable]")
  ) {
    e.preventDefault();
    input.focus();
    input.scrollIntoView({ block: "center" });
  }
});
const space = document.getElementById("space");
space.addEventListener("input", () => {
  const value = space.valueAsNumber;
  document.getElementById("result").textContent =
    !Number.isFinite(value) || value < 0 || value > 100
      ? "Enter a percentage between 0 and 100."
      : (value < 15 ? "Review storage." : "Within policy.") +
        " Rounded display: " +
        value.toFixed(2) +
        "%";
});

const sources = document.querySelectorAll(".choose button");
document.querySelector(".choose").hidden = false;
const pathView = document.getElementById("path");
const rules = { Staff: [10, true], Guest: [20, false], Management: [40, true] };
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
