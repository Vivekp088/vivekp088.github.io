"use strict";
const one = (s) => document.querySelector(s);
const cards = [...document.querySelectorAll("article")];
const picker = one("#picker");
const getCard = (id) => cards.find((card) => card.id === id);
const aliases = {
  f1: "race",
  gophish: "rutgers",
  cookies: "consent",
  wordpress: "consent",
  snmp: "monitor",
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
  const selected = one(".list [aria-current]");
  const list = one(".list");
  if (
    selected.offsetTop < list.scrollTop ||
    selected.offsetTop + selected.offsetHeight > list.scrollTop + list.clientHeight
  )
    list.scrollTop = selected.offsetTop - list.clientHeight / 2;
  if (!jump || !raw) return;
  if (raw === "connection") one("#connection").open = true;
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
const palette = one("#palette");
const palettes = ["auto", "green", "amber", "ice"];
function setPalette(name) {
  if (!palettes.includes(name)) return false;
  document.body.dataset.palette = name;
  palette.value = name;
  try {
    localStorage.setItem("vp.palette", name);
  } catch {}
  return true;
}
try {
  setPalette(localStorage.getItem("vp.palette") || "auto");
} catch {
  setPalette("auto");
}
palette.onchange = () => setPalette(palette.value);

function subnet(input) {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(input);
  if (!match || match.slice(1, 5).some((x) => +x > 255 || String(+x) !== x) || +match[5] > 32)
    return "Use an IPv4 address and prefix, e.g. subnet 10.20.0.97/28";
  const prefix = +match[5],
    size = 2 ** (32 - prefix);
  const address = match.slice(1, 5).reduce((acc, v) => acc * 256 + Number(v), 0);
  const start = Math.floor(address / size) * size;
  const ip = (v) => [24, 16, 8, 0].map((n) => (v >>> n) & 255).join(".");
  return (
    "Network " +
    ip(start) +
    "/" +
    prefix +
    " · Mask " +
    ip(2 ** 32 - size) +
    "\nRange " +
    ip(start) +
    " – " +
    ip(start + size - 1) +
    " · " +
    size.toLocaleString() +
    " addresses"
  );
}
function search(term) {
  if (!term) return "Try find python, find sql or find powershell";
  return (
    cards
      .filter((c) => c.textContent.toLowerCase().includes(term))
      .map((c) => "open " + c.id + "  /  " + c.querySelector("h3").textContent.trim())
      .join("\n") || "No matches. Use ls for all projects."
  );
}
function extra(words) {
  const [cmd, arg] = words;
  switch (cmd) {
    case "green":
    case "matrix":
    case "hacker":
    case "theme":
    case "color": {
      const name = ["theme", "color"].includes(cmd) ? arg : "green";
      return setPalette(name)
        ? "Theme set to " + name + ". Use theme auto to restore project colors."
        : "Choose theme green, theme amber, theme ice or theme auto.";
    }
    case "find":
      return search(words.slice(1).join(" "));
    case "subnet":
      return subnet(arg || "");
    case "date":
      return new Date().toLocaleString();
    case "pwd":
      return "~/" + (location.hash.slice(1) || "home");
    case "contact":
      return "LinkedIn · linkedin.com/in/vivekp08/\nGitHub · github.com/Vivekp088";
    case "random": {
      const pool = cards.filter((c) => c.hidden);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      input.blur();
      go(pick.id);
      return "Opening ~/" + pick.id;
    }
    case "speed":
    case "wifi":
    case "speedtest":
    case "ping":
      input.blur();
      one("#connection").open = true;
      one("#startTest").focus({ preventScroll: true });
      one("#connection").scrollIntoView({ block: "center" });
      return "Choose Start test to measure this connection.";
    default:
      return null;
  }
}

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
  const answer = extra(words);
  if (answer !== null) write(answer);
  else if (["hello", "hi", "whoami"].includes(cmd)) {
    write("Hello! I’m Vivek. Try “open f1” for race data or “open network” for the VLAN lab.");
  } else if (cmd === "help") {
    write(
      "Explore   ls · open f1 · find python · random · skills · about · contact\nTools     speed · subnet 10.20.0.97/28 · date · pwd\nDisplay   theme green / amber / ice / auto · clear\nKeys      / focus · ↑ ↓ history · Ctrl+L clear · Esc leave",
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
    run(hint.textContent);
  };
input.onkeydown = (e) => {
  if (e.key === "l" && e.ctrlKey) {
    e.preventDefault();
    output.replaceChildren();
    return;
  }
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
