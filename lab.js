"use strict";
const one = (s) => document.querySelector(s);
const panels = [...document.querySelectorAll("#cases article")];
const cards = panels.filter(c=>c.id===c.dataset.group);
const picker = one("#picker");
const getCard = (id) => panels.find((card) => card.id === id);
const aliases = {
  f1: "race",
  validation: "samples",
  laboratory: "samples",
  onboarding: "onboarding",
  onboard: "onboarding",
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
  const targetPanel = requested || document.getElementById(id);
  const disclosure = targetPanel?.closest("details.moreWork");
  if (disclosure) disclosure.open = true;
  const card = requested || getCard(picker.value) || cards[0];
  for (const item of panels) item.hidden = item !== card;
  for (const link of document.querySelectorAll(".list a")) {
    if (link.hash === "#" + card.dataset.group) link.setAttribute("aria-current","true");
    else link.removeAttribute("aria-current");
  }
  picker.value = card.dataset.group;
  if (requested) window.loadPortfolioExercises?.();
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
  if (raw === "after-hours") one("#after-hours").open = true;
  if (raw === "guide") one("#guide").hidden = false;
  if (raw === "connection") return location.replace("/network/");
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
// The desktop covers this canvas. Draw when the standard view becomes visible.
if (!document.documentElement.hasAttribute("data-starting")) route(false);
window.addEventListener("load", () => {
  if (!document.querySelector(".shell.os")) route();
});
const input = one("#command"),
  output = one("#output");
const palette = one("#palette");
const palettes = ["auto", "green", "amber", "ice"];
const consolePane = one("#consolePane");
function setPalette(name) {
  if (!palettes.includes(name)) return false;
  consolePane.dataset.palette = name;
  palette.value = name;
  return true;
}
setPalette("auto");
palette.onchange = () => setPalette(palette.value);

const commands = [
  ["builds","Check which projects passed their tests"],
  ["feedback","Open feedback form"],
  ["appearance light","Choose light, dark or system appearance"],
  ["netlab","Fix a website that won’t load in a practice network"],
  ["ipconfig /all","View the practice computer’s network settings"],
  ["ping portal.test","Check whether the practice website responds"],
  ["tracert pit.test","Follow the path to a practice website"],
  ["nslookup portal.test","Find the address of a practice website"],
  ["ifconfig","View the practice network connection"],
  ["netstat","Show lab connections"],
  ["arp -a","List nearby devices in the practice network"],
  ["calendar","F1 calendar and local race times"],
  ["widgets","World clocks, weather and markets"],
  ["practice","Try six hands-on challenges"],
  ["os", "Open Terminal OS"],
  ["os projects", "Browse the project launcher"],
  ["os tools", "Find utilities and experiments"],
  ["exit", "Leave Terminal OS"],
  ["packet", "Trace a simulated connection and find the fault"],
  ["pitwall", "Compare two race strategies lap by lap"],
  ["skills security", "Find tools and examples by discipline"],
  ["build","Behind the current project"],["enterprise","Open the simulated company"],["audit","Test an access control"],
  ["tour","Pick a route through my work"],["shift","Take over a warehouse shift"],["career","My work and training"],["projects --security","Explore by role"],["race next","See when the next race starts"],["race replay","Join race control"],["photo safari","Open the field journal"],["theme ferrari","Visit the paddock"],["git log","Recent builds"],["status","Browser status"],["uptime","Time at the terminal"],["achievements","Places you’ve visited"],["changelog","What I shipped"],
  ["menu", "Search commands and sections"],
  ["neofetch", "Show my system card"],
  ["profile", "Professional view"],
  ["resume", "Open public resume"],
  ["labs", "Try an exercise"],
  ["journal", "Read field notes"],
  ["apps", "Launch the application directory"],
  ["scenes", "Change the terminal background"],
  ["scene f1", "Watch the sunset race"],
  ["summit", "Visit the mountain observatory"],
  ["lights", "Test your reaction time when the lights go out"],
  ["atlas", "Fly between circuits on the F1 globe"],
  ["launch", "List apps you can launch directly"],
  ["matrix", "Green digital rain"],
  ["aquarium", "An ASCII reef"],
  ["winter", "Snow in the mountains"],
  ["hacker", "Simulated radar and instruments"],
  ["aurora", "Northern lights"],
  ["classic", "Restore the original background"],
  ["games", "Browse the arcade"],
  ["pong", "Table tennis against the computer"],
  ["golf", "Play three putting greens"],
  ["grandprix", "Three-lap open-wheel race"],
  ["crt", "Toggle console scan lines"],
  ["settings", "Motion and display preferences"],
  ["uuid", "Generate a random identifier"],
  ["hash", "Verify a file locally"],
  ["json", "Format JSON"],
  ["base64", "Encode or decode text"],
  ["diff", "Compare text by line"],
  ["qr", "Make a QR image locally"],
  ["timestamp", "Convert Unix seconds"],
  ["weather", "Look up current weather"],
  ["ip", "Check your public IP"],
  ["dns example.com", "Look up public address records"],
  ["coffee", "Rainy café at dusk"],
  ["racegame", "Play Night shift"],
  ["after-hours", "Beyond the terminal"],
  ["ls", "List the eight project groups"],
  ["cd samples", "Open a project by name"],
  ["cat onboarding", "Read a project in the terminal"],
  ["find python", "Search the project text"],
  ["random", "Explore a different project"],
  ["contact", "Open the contact form"],
  ["skills", "Browse the skills index"],
  ["about", "Read my background"],
  ["speed", "Measure speed, jitter and Cloudflare edge location"],
  ["subnet 10.20.0.97/28", "Calculate an IPv4 range locally"],
  ["sha256 hello", "Compute a SHA-256 text digest"],
  ["date", "Print local time"],
  ["pwd", "Print the current section"],
  ["history", "Show commands from this tab"],
  ["theme green", "Green console only"],
  ["theme auto", "Restore the default console"],
  ["clear", "Clear the output"],
  ["home", "Return to the top"],
];
const guide = one("#guide");
const commandGroups = {
  "Networking": "netlab ipconfig ping tracert nslookup ifconfig netstat arp packet subnet speed dns ip",
  "Troubleshooting": "practice case progress enterprise audit shift labs",
  "Projects": "builds os build projects git changelog apps launch ls cd cat find random",
  "Profile": "photo feedback skills tour career profile resume journal contact about",
  "Race strategy": "calendar pitwall race lights atlas grandprix racegame timer",
  "Utilities": "uuid hash json base64 diff qr timestamp sha256 weather widgets",
  "Appearance": "appearance theme scenes scene summit matrix aquarium winter hacker aurora classic coffee crt settings dusk",
  "Games": "games pong golf after-hours",
  "Terminal": "exit menu neofetch status uptime achievements date pwd history clear home sysmon mission"
};
const commandPicker=one("#commandCategory"),queryField=one("#commandQuery");
for(const title of ["All categories",...Object.keys(commandGroups)])
  commandPicker.add(new Option(title,title));
const commandCatalog=[...commands,["ipconfig /flushdns","Clear the simulated DNS cache"],["ipconfig /renew","Renew the simulated lease"],["ipconfig /displaydns","Read cached lab addresses"],["case security","Investigate a simulated alert"],["case dns","Diagnose a name lookup"],["progress","Review quick cases"],["timer","Start the lap timer"],["sysmon","Review browser performance"],["mission","Switch windows"]];
function matchCommands(){
  const words=queryField.value.toLowerCase().trim().split(/\s+/);
  const examples=one("#examples");
  examples.replaceChildren();
  for(const [group,keys] of Object.entries(commandGroups)){
    if(commandPicker.selectedIndex && commandPicker.value!==group)continue;
    const matches=commandCatalog.filter(([name,info])=>keys.split(" ").includes(name.split(" ")[0])&&words.every(word=>(group+" "+name+" "+info).toLowerCase().includes(word)));
    if(!matches.length)continue;
    examples.append(el("h3",group));
    for(const [name,info] of matches){
      const row=btn("",()=>{guide.hidden=true;input.focus({preventScroll:true});run(name)});
      row.append(el("span",info),el("b",name));examples.append(row);
    }
  }
  one("#noCommands").hidden=!!examples.childElementCount;
  examples.scrollTop=0;
}
commandPicker.onchange=queryField.oninput=matchCommands;
function commandDirectory(){
  queryField.value="";commandPicker.selectedIndex=0;
  matchCommands();guide.hidden=false;queryField.focus({preventScroll:true});
}
one("#termHelp").onclick=()=>guide.hidden?commandDirectory():one("#dismiss").click();
queryField.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();one("#examples button")?.click()}};
one("#dismiss").onclick = () => {
  guide.hidden = true;
  input.focus();
};
function resolveCard(key) {
  return getCard(Object.hasOwn(aliases, key) ? aliases[key] : key);
}
async function digest(value) {
  try {
    const data = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    write(Array.from(new Uint8Array(data), (b) => b.toString(16).padStart(2, "0")).join(""));
  } catch {
    write("This browser requires a secure context to hash text.");
  }
}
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
function extra(words, valueText) {
  const [cmd, arg] = words;
  switch (cmd) {
    case "green":

    case "hacker":
    case "theme":
    case "color": {
      const name = ["theme", "color"].includes(cmd) ? arg : "green";
      return setPalette(name)
        ? "Theme set to " + name + ". Use theme auto to restore the console."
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
    case "mail":
      input.blur();
      go("contact");
      one("#sender").focus({ preventScroll: true });
      return "Opening the contact form. Your email app handles delivery.";
    case "cat": {
      const card = resolveCard((arg || "").replace(/^\.\//, "").replace(/\/$/, ""));
      return card
        ? card.querySelector("h3").textContent +
            "\n" +
            [...card.querySelectorAll(".notes > div > p")]
              .map((p) => p.textContent.replace(/\s+/g, " ").trim())
              .join("\n")
        : "Choose a project from ls. Example: cat monitor";
    }
    case "history":
      return historyLines.map((line, i) => String(i + 1).padStart(2, " ") + "  " + line).join("\n");
    case "sha256":
      if (!arg) return "Use sha256 followed by a short piece of public text.";
      digest(valueText);
      return "Calculating locally…";
    case "random": {
      const pool = cards.filter((c) => c.hidden);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      input.blur();
      go(pick.id);
      return "Opening ~/" + pick.id;
    }
    case "telemetry":
    case "speed":
    case "wifi":
    case "speedtest":
    case "ping":
      input.blur();
      location.assign("/network/");
      return "Opening Network Diagnostics.";
    default:
      return null;
  }
}

let historyLines = [];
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
  if(output.querySelector(".firstTasks"))output.replaceChildren();
  guide.hidden = true;
  const labelText = /^(sha256|qr|json|base64|diff|hash|weather|dns)\s/i.test(text)
    ? text.split(/\s/)[0]
    : text;
  historyLines.push(labelText);
  if (historyLines.length > 30) historyLines.shift();
  cursor = historyLines.length;
  const words = text.toLowerCase().split(/\s+/);
  const cmd = words[0];
  if (cmd === "clear") {
    output.replaceChildren();
    return;
  }
  if(shell.classList.contains("osConsole")&&["help","guide","?"].includes(cmd)){commandDirectory();return}
  write("$ " + labelText);
  if (window.networkShell?.(cmd,words.slice(1))) return;
  if (window.desktopCommand?.(cmd, words.slice(1))) return;
  if (cmd === "packet" || cmd === "pitwall") {
    openExperiment(cmd);
    return;
  }
  if (cmd === "skills" && words.length > 1) {
    const match = [...document.querySelectorAll("#nodes button")].find(button =>
      button.textContent.toLowerCase().startsWith(words.slice(1).join(" ")));
    if (!match) return write("Try skills it, security, networking, data or automation.");
    match.click();
    input.blur();
    if (shell.classList.contains("expanded")) expand(false);
    go("skills");
    match.focus({ preventScroll: true });
    return;
  }
  const answer = window.floorCommand?.(text.toLowerCase()) ?? extension(cmd, text) ?? extra(words, text.replace(/^\S+\s+/, ""));
  if (answer !== null) write(answer);
  else if (["hello", "hi", "whoami"].includes(cmd)) {
    write("Vivek Patel · IT operations, security and networking. Try “packet” to troubleshoot a connection or “pitwall” to compare race strategies.");
  } else if (cmd === "help" || cmd === "?") {
    commandDirectory();
    write("Select any example below to run it. Tab completes commands.");
    guide.scrollIntoView({ block: "nearest" });
    return;
  } else if (cmd === "ls") {
    write("Open a project with open <name>\n" + cards.map((c) => c.id).join(" · "));
  } else {
    const key = (["open", "cd"].includes(cmd) ? words.slice(1).join(" ") : words.join(" "))
      .replace(/^\.\//, "")
      .replace(/\/$/, "");
    const id = key === "~" || key === ".." ? "top" : Object.hasOwn(aliases, key) ? aliases[key] : key;
    const card =
      getCard(id) || cards.find((c) => c.querySelector("h3").textContent.toLowerCase() === key);
    if (card || ["labs", "journal", "after-hours", "skills", "work", "about", "top"].includes(id)) {
      const dest = key === "lab" ? "lab" : card ? card.id : id;
      write("Opening ~/" + dest);
      input.blur();
      go(dest);
    } else write("Unknown command. Try help or ls.");
  }
  if (document.activeElement === input) input.scrollIntoView({ block: "nearest" });
}
one("#prompt").hidden = false;
one(".hints").hidden = false;
one("#prompt").onsubmit = (e) => {
  e.preventDefault();
  run(input.value);
};
for (const hint of document.querySelectorAll(".hints button"))
  hint.onclick = () => {
    run(hint.dataset.run || hint.textContent);
  };
input.onkeydown = (e) => {
  if (e.key === "l" && e.ctrlKey) {
    guide.hidden = true;
    e.preventDefault();
    output.replaceChildren();
    return;
  }
  if (e.key === "Tab" && !e.shiftKey && input.value.trim()) {
    const prefix = input.value.toLowerCase();
    const options = [
      ...new Set([
        ...commands.map(([x]) => x.split(" ")[0]),
        "open",
        "help",
        ...["it", "security", "networking", "data", "automation"].map(s => "skills " + s),
        "scene f1",
        "launch f1",
        ...panels.filter(c=>c.querySelector(".launchLab")).map(c=>"launch "+c.id),
        "theme amber",
        "theme green",
        "theme ice",
        "theme auto",
        ...cards.flatMap((c) => ["open ", "cd ", "cat "].map((k) => k + c.id)),
      ]),
    ].filter((c) => c.startsWith(prefix) && c !== prefix);
    if (options.length === 1) {
      e.preventDefault();
      input.value = options[0];
    } else if (options.length > 1) write(options.join(" · "));
  }
  if (e.key === "Escape") {
    guide.hidden = true;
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
    restoreShell();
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

const contactForm = one("#messageForm");
// Keep the destination independent of mutable DOM text.
const address = "vp376826@gmail.com";
function mailFields() {
  const name = one("#sender").value.trim();
  const reply = one("#reply").value.trim();
  const topic = one("#topic").value;
  const message = one("#message").value.trim();
  return { subject: "Portfolio | " + topic, body: message + "\r\n\r\n" + name + "\r\n" + reply };
}
contactForm.oninput = () => {
  one("#draftStatus").textContent = "";
  one("#fallback").hidden = true;
  for (const field of [one("#sender"), one("#message")])
    field.setCustomValidity(field.value.trim() ? "" : "Please enter text.");
};
contactForm.onsubmit = (e) => {
  e.preventDefault();
  const { subject, body } = mailFields();
  one("#draftStatus").textContent =
    "Finish in your email app by pressing Send. If it didn’t open, copy the draft below.";
  location.href =
    "mailto:" +
    address +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(body);
};
one("#copyMessage").onclick = async () => {
  if (!contactForm.reportValidity()) return;
  const { subject, body } = mailFields();
  const text = "To: " + address + "\nSubject: " + subject + "\n\n" + body;
  try {
    await navigator.clipboard.writeText(text);
    one("#draftStatus").textContent = "Draft copied. Paste it into your email app to send.";
  } catch {
    const box = one("#fallback");
    box.hidden = false;
    box.value = text;
    box.select();
    one("#draftStatus").textContent = "Copy the selected draft into your email app.";
  }
};
contactForm.hidden = false;
const checks = ["Approval", "Account", "Device", "MFA", "Access", "Orientation"];
const practice = one("#readiness");
function updatePractice() {
  const left = [...practice.querySelectorAll("input:not(:checked)")].map((el) => el.value);
  one("#blockers").textContent = left.length
    ? "Pending · " + left.join(", ")
    : "All six checks passed. Ready for handoff.";
}
for (const name of checks) {
  const item = document.createElement("label"),
    box = document.createElement("input");
  box.type = "checkbox";
  box.checked = name !== "Device";
  box.value = name;
  item.append(box, " " + name);
  practice.append(item);
}
practice.onchange = updatePractice;
updatePractice();
