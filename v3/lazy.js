"use strict";
const gamesList = {
  racegame: ["Night shift", "The original three-lane racer"],
  pong: ["Table tennis", "First to seven against the CPU"],
  golf: ["Pocket greens", "Three holes with banks and sand"],
  grandprix: ["Apex circuit", "Three laps against two rivals"],
};
function chooseGame() {
  const grid = el("div");
  grid.className = "worldGrid";
  Object.entries(gamesList).forEach(([key, [title, detail]], i) => {
    const b = btn(title, () => launchGame(key));
    b.style.setProperty("--chip", tones[i + 2]);
    b.append(el("small", detail));
    grid.append(b);
  });
  show("After-hours arcade", grid);
}
one("#games").onclick = one("#racer").onclick = chooseGame;

const disciplines = [
  ["IT support", "Windows · Microsoft 365 · Active Directory", "desk", "onboarding", "tools"],
  ["Security", "Sysmon · Wazuh · Access reviews", "soc", "access", "rutgers"],
  ["Networking", "VLANs · Routing · Monitoring", "network", "monitor", "assurance"],
  ["Data", "Python · SQL · Power BI", "inventory", "race", "bi"],
  ["Automation", "PowerShell · Terraform · SQLite", "assurance", "samples", "tools"],
];
for (const [name, stack, ...ids] of disciplines) {
  const b = btn(name, () => {
    for (const n of one("#nodes").querySelectorAll("button"))
      n.setAttribute("aria-pressed", n === b);
    const proof = one("#proof");
    proof.replaceChildren(el("h3", name), el("small", stack));
    for (const id of ids) {
      const card = getCard(id);
      const a = linkTo(card.querySelector("h3").textContent + " ↗", "#" + id);
      a.append(el("small", card.querySelector("h4").textContent));
      proof.append(a);
    }
  });
  one("#nodes").append(b);
  if (name === "IT support") b.click();
}
function mapNodes() {
  const holder = one("#nodes"),
    items = [...holder.children],
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  const wires = [];
  [
    [17, 23],
    [75, 13],
    [83, 56],
    [53, 87],
    [17, 72],
  ].forEach(([x, y], i) => {
    const item = items[i],
      line = document.createElementNS(svg.namespaceURI, "line");
    item.style.setProperty("--nx", x + "%");
    item.style.setProperty("--ny", y + "%");
    for (const [k, v] of Object.entries({ x1: 47, y1: 48, x2: x, y2: y }))
      line.setAttribute(k, v + "%");
    svg.append(line);
    wires.push(line);
    item.addEventListener("click", () =>
      wires.forEach((w, k) => w.classList.toggle("lit", k === i)),
    );
  });
  const hub = document.createElementNS(svg.namespaceURI, "circle");
  hub.setAttribute("cx", "47%");
  hub.setAttribute("cy", "48%");
  hub.setAttribute("r", "7");
  svg.append(hub);
  holder.prepend(svg);
  wires[0].classList.add("lit");
}
mapNodes();

// Compact desktop snapshot of calendar/season.js. Only the calendar app
// needs venues, qualifying, sprint times and time zones.
window.season27 = [
  ["Bahrain", "2027-03-12", "2027-03-14", "2027-03-14T15:00:00Z"],
  ["Saudi Arabia", "2027-03-19", "2027-03-21", "2027-03-21T18:00:00Z"],
  ["Australia", "2027-04-02", "2027-04-04", "2027-04-04T05:00:00Z"],
  ["Japan", "2027-04-09", "2027-04-11", "2027-04-11T06:00:00Z"],
  ["China", "2027-04-16", "2027-04-18", "2027-04-18T07:00:00Z"],
  ["Miami", "2027-04-30", "2027-05-02", "2027-05-02T20:00:00Z"],
  ["Canada", "2027-05-21", "2027-05-23", "2027-05-23T19:00:00Z"],
  ["Monaco", "2027-06-04", "2027-06-06", "2027-06-06T13:00:00Z"],
  ["Portugal", "2027-06-18", "2027-06-20", "2027-06-20T14:00:00Z"],
  ["Great Britain", "2027-07-02", "2027-07-04", "2027-07-04T14:00:00Z"],
  ["Austria", "2027-07-09", "2027-07-11", "2027-07-11T13:00:00Z"],
  ["Belgium", "2027-07-23", "2027-07-25", "2027-07-25T13:00:00Z"],
  ["Hungary", "2027-07-30", "2027-08-01", "2027-08-01T13:00:00Z"],
  ["Italy", "2027-09-03", "2027-09-05", "2027-09-05T13:00:00Z"],
  ["Spain", "2027-09-10", "2027-09-12", "2027-09-12T13:00:00Z"],
  ["Azerbaijan", "2027-09-24", "2027-09-26", "2027-09-26T11:00:00Z"],
  ["Türkiye", "2027-10-01", "2027-10-03", "2027-10-03T12:00:00Z"],
  ["Singapore", "2027-10-08", "2027-10-10", "2027-10-10T12:00:00Z"],
  ["United States", "2027-10-22", "2027-10-24", "2027-10-24T20:00:00Z"],
  ["Mexico", "2027-10-29", "2027-10-31", "2027-10-31T20:00:00Z"],
  ["Brazil", "2027-11-05", "2027-11-07", "2027-11-07T17:00:00Z"],
  ["Las Vegas", "2027-11-18", "2027-11-20", "2027-11-21T04:00:00Z"],
  ["Qatar", "2027-12-03", "2027-12-05", "2027-12-05T16:00:00Z"],
  ["Abu Dhabi", "2027-12-10", "2027-12-12", "2027-12-12T13:00:00Z"],
].map(([name, start_date, end_date, race_start_utc], index) =>
  ({round: index + 1, name, start_date, end_date, race_start_utc}));
window.raceClock = function (now=Date.now()){
  const race=season27.find(r=>Date.parse(r.race_start_utc)>now);
  if(!race)return {label:"2027 season complete",timer:"Race archive"};
  const s=Math.ceil((Date.parse(race.race_start_utc)-now)/1000);
  const pad=n=>String(n).padStart(2,"0");
  return {race,label:race.name+" GP",timer:Math.floor(s/86400)+"d "+pad(Math.floor(s/3600)%24)+":"+pad(Math.floor(s/60)%60)+":"+pad(s%60)};
};

// Reuse in-flight work and loaded modules. A failed URL may remain in the
// browser's module map, so only failures get a fresh URL on the next request.
const optionalModules = new Map();
function loadOptional(path) {
  const previous = optionalModules.get(path);
  if (previous?.promise) return previous.promise;
  const attempt = previous ? previous.attempt + 1 : 0;
  const url = attempt ? path + "?retry=" + attempt : path;
  const entry = { attempt };
  entry.promise = import(url).then(module => {
    entry.module = module;
    return module;
  }, error => {
    entry.promise = null;
    throw error;
  });
  optionalModules.set(path, entry);
  return entry.promise;
}

function openOptional(path, title, start) {
  const ready = optionalModules.get(path)?.module;
  if (ready) return start(ready);
  const status = el("p", "Loading…");
  status.setAttribute("role", "status");
  show(title, status);
  // A close or another panel takes precedence over a slow response.
  const current = () => panel.open && status.parentNode === inside;
  loadOptional(path).then(module => {
    if (current()) start(module);
  }, () => {
    if (!current()) return;
    status.textContent = "Could not load " + title + ".";
    inside.append(btn("Retry", () => openOptional(path, title, start)));
  });
}
function launchGame(cmd) {
  openOptional("/games.js", "Arcade", module => module.launchGame(cmd));
}
function openExperiment(cmd) {
  openOptional("/v3/console.js", cmd === "packet" ? "Trace a packet" : "Pit strategy",
    module => module.openExperiment(cmd));
}

const tapeButton = one("#showTape");
tapeButton.onclick = function showTicker() {
  if (tapeButton.disabled) return;
  tapeButton.disabled = true;
  loadOptional("/v3/ticker.js").then(module => {
    tapeButton.disabled = false;
    tapeButton.onclick = module.toggleTicker;
    module.toggleTicker();
  }, () => {
    tapeButton.disabled = false;
    show("Market ticker unavailable", btn("Retry", () => {
      panel.close();
      showTicker();
    }));
  });
};

function loadInline(path, host, label) {
  if (optionalModules.has(path)) return;
  const notice = el("p", "Loading " + label + "…");
  notice.setAttribute("role", "status");
  host.prepend(notice);
  function attempt() {
    loadOptional(path).then(() => notice.remove(), () => {
      notice.textContent = "Could not load " + label + ". ";
      notice.append(btn("Retry", () => {
        notice.textContent = "Loading " + label + "…";
        attempt();
      }));
    });
  }
  attempt();
}
const labDetails = one("#labs").closest("details");
function loadLabs() {
  if (labDetails.open) loadInline("/play.js", one("#labs"), "exercises");
}
labDetails.addEventListener("toggle", loadLabs);
loadLabs();

// A direct section link (e.g. contact) need not initialize unrelated projects.
// When switching from the desktop, populate both legacy demo groups as before.
window.loadPortfolioExercises = function () {
  const card = one("#cases article:not([hidden])");
  const all = !location.hash || location.hash === "#terminal-os";
  if (all || ["access", "reliability"].includes(card?.id))
    loadInline("/projects/demo.mjs", one("#work"), "project demos");
  if (all || ["rutgers", "monitor", "consent"].includes(card?.id))
    loadInline("/projects/desk.mjs", one("#work"), "practice controls");
};
