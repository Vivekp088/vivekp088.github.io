"use strict";
const panel = one("#panel"),
  inside = one("#inside"),
  shell = one(".shell"),
  lights = one(".lights").children;
const el = (tag, text = "") => {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
};
const btn = (text, fn) => {
  const b = el("button", text);
  b.onclick = fn;
  return b;
};
const linkTo = (text, url) => {
  const a = el("a", text);
  a.href = url;
  return a;
};
let release = () => {};
function show(title, ...nodes) {
  release();
  release = () => {};
  one("#panelTitle").textContent = title;
  inside.replaceChildren(...nodes);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
one("#closePanel").onclick = () => panel.close();
panel.onclose = () => {
  if (!panel.open) {
    release();
    release = () => {};
    inside.replaceChildren();
  }
};
function restoreShell() {
  shell.classList.remove("closed", "mini");
  one("#reopen").hidden = true;
}
function expand(on) {
  if (!on && shell.classList.contains("os")) window.leaveDesktop();
  restoreShell();
  shell.classList.toggle("expanded", on);
  lights[2].title = on ? "Restore size" : "Expand terminal";
  lights[2].setAttribute("aria-label", lights[2].title);
  document.querySelector("header").inert = on;
  for (let part of document.querySelectorAll("main> :not(.shell),footer")) part.inert = on;
  if (on) input.focus();
}
lights[0].onclick = () => {
  expand(false);
  shell.classList.add("closed");
  one("#reopen").hidden = false;
  one("#reopen").focus();
};
lights[1].onclick = () => {
  const was = shell.classList.contains("mini");
  expand(false);
  shell.classList.toggle("mini", !was);
  if (!was) input.focus();
};
lights[2].onclick = () => expand(!shell.classList.contains("expanded"));
one("#reopen").onclick = () => {
  restoreShell();
  input.focus();
};
window.addEventListener("hashchange", () => {
  if (location.hash === "#terminal-os") return;
  if (shell.classList.contains("expanded")) {
    expand(false);
    route();
  }
});
document.addEventListener("keydown", (e) => {
  if (!document.querySelector("dialog[open]") && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    menu();
  }
  if (e.key === "Escape" && !document.querySelector("dialog[open]") && shell.classList.contains("expanded")) expand(false);
});
let current,
  serial = 0;
const sessions = [];
function switchTo(s) {
  if (current) {
    current.lines = historyLines;
    current.rows = [...output.children];
    current.draft = input.value;
    current.cursor = cursor;
  }
  current = s;
  historyLines = s.lines;
  cursor = s.cursor;
  output.replaceChildren(...s.rows);
  input.value = s.draft;
  guide.hidden = true;
  output.scrollTop = output.scrollHeight;
  const tabs = one("#tabs");
  tabs.replaceChildren();
  for (const t of sessions) {
    const b = btn("~" + t.id, () => {
      switchTo(t);
      input.focus();
    });
    b.setAttribute("aria-pressed", t === s);
    b.title = "Terminal " + t.id;
    tabs.append(b);
  }
  if (sessions.length > 1) {
    const close = btn("×", () => {
      sessions.splice(sessions.indexOf(current), 1);
      switchTo(sessions.at(-1));
      input.focus();
    });
    close.setAttribute("aria-label", "Close active tab");
    tabs.append(close);
  }
  one("#addTab").hidden = sessions.length >= 4;
}
function addTab() {
  const s = { id: ++serial, lines: [], rows: [], cursor: 0, draft: "" };
  sessions.push(s);
  switchTo(s);
}
addTab();
one("#addTab").onclick = () => {
  addTab();
  input.focus();
};
function preference(key, value) {
  try {
    if (value !== undefined) localStorage.setItem("vp." + key, String(value));
    return localStorage.getItem("vp." + key);
  } catch {
    return null;
  }
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let animate = preference("motion") !== "false",
  remember = preference("remember") === "true";
consolePane.classList.toggle("crt", preference("crt") === "true");
if (remember) setPalette(preference("palette"));
new MutationObserver(() => {
  if (remember) preference("palette", palette.value);
}).observe(consolePane, { attributes: true, attributeFilter: ["data-palette"] });
function toggleCRT() {
  const on = consolePane.classList.toggle("crt");
  preference("crt", on);
  return "Scan lines " + (on ? "on" : "off");
}
function display() {
  const options = el("div");
  options.className = "prefs3";
  for (const [name, checked, fn] of [
    [
      "Animate pixel art",
      animate,
      (v) => {
        animate = v;
        syncScenes();
        document.body.classList.toggle("flow", v);
        preference("motion", v);
      },
    ],
    ["Terminal scan lines", consolePane.classList.contains("crt"), toggleCRT],
    [
      "Remember terminal color",
      remember,
      (v) => {
        remember = v;
        preference("remember", v);
        preference("palette", palette.value);
      },
    ],
  ]) {
    const label = el("label"),
      box = el("input");
    box.type = "checkbox";
    box.checked = checked;
    box.onchange = () => fn(box.checked);
    label.append(box, " " + name);
    options.append(label);
  }
  show(
    "Display preferences",
    options,
    el(
      "p",
      "Saved in this browser. System reduced motion takes priority. Each new tab keeps its own command history until you close the page.",
    ),
  );
}
one("#settings").onclick = display;
const visible = new Set();
let sceneTimer, sceneFrame;
function scenesActive() {
  return visible.size && !document.hidden && animate && !reduced.matches && !panel.open;
}
function syncScenes() {
  clearTimeout(sceneTimer);
  cancelAnimationFrame(sceneFrame);
  if (scenesActive()) sceneFrame = requestAnimationFrame(animateScene);
}
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  syncScenes();
});
document.querySelectorAll(".hero canvas,.cover canvas").forEach((c) => observer.observe(c));
document.addEventListener("visibilitychange", syncScenes);
reduced.addEventListener("change", syncScenes);
new MutationObserver(syncScenes).observe(panel, { attributes: true, attributeFilter: ["open"] });
function animateScene() {
  if (!scenesActive()) return;
  for (const canvas of visible) {
    const card = canvas.closest("article");
    const kind = card?.id || document.body.dataset.theme || "home";
    if (["race", "network", "soc", "monitor", "home", "inventory", "desk", "assurance"].includes(kind))
      draw(canvas, kind, card?.dataset.color || document.body.style.getPropertyValue("--accent"));
  }
  // These small illustrations only need a few frames per second.
  sceneTimer = setTimeout(syncScenes, innerWidth > 2200 ? 220 : 140);
}
function menu() {
  const filter = el("input"),
    list = el("div");
  filter.placeholder = "Search projects, sections or utilities";
  filter.setAttribute("aria-label", "Search commands");
  list.className = "menu";
  const choices = [
    ...["work", "labs", "journal", "skills", "about", "contact", "after-hours"].map((x) => [
      x,
      "Go to section",
    ]),
    ...commands.filter(([c]) => c !== "menu"),
    ...cards.map((c) => ["open " + c.id, c.querySelector("h3").textContent]),
  ];
  filter.oninput = () => {
    list.replaceChildren();
    for (const [c, desc] of choices.filter((r) =>
      r.join(" ").toLowerCase().includes(filter.value.toLowerCase()),
    )) {
      let b = btn(c, () => {
        panel.close();
        restoreShell();
        run(c);
        if (
          !panel.open &&
          [
            "neofetch",
            "history",
            "uuid",
            "date",
            "pwd",
            "crt",
            "ls",
            "coffee",
            "sha256",
            "theme",
            "cat",
            "subnet",
            "find",
          ].includes(c.split(" ")[0])
        )
          input.focus();
      });
      b.append(el("small", desc));
      list.append(b);
    }
    if (!list.children.length) list.append(el("p", "No matches. Try labs or Python."));
  };
  filter.onkeydown = (e) => {
    if (e.key === "Enter") list.querySelector("button")?.click();
  };
  filter.oninput();
  show("Quick access", filter, list);
  filter.focus();
}
one("#launch").onclick = one("#utilities").onclick = menu;
function utility(cmd, initial) {
  const info = el("p"),
    a = el("textarea"),
    b = el("textarea"),
    result = el("pre"),
    actions = el("div");
  result.setAttribute("role", "status");
  actions.className = "chips";
  a.setAttribute("aria-label", "Input");
  b.setAttribute("aria-label", "Second text");
  a.value = initial;
  const specs = {
    json: [
      "JSON formatter",
      "Paste JSON to check its syntax and indent nested values.",
      '{"status":"ready"}',
    ],
    base64: [
      "Base64 converter",
      "Convert UTF-8 text locally. Encoding does not protect confidential data.",
      "Hello",
    ],
    timestamp: [
      "Unix time",
      "Enter Unix seconds or an ISO date with a timezone.",
      String(Math.floor(Date.now() / 1000)),
    ],
    diff: ["Line comparison", "Compare two versions at the same line numbers.", "Before"],
    qr: [
      "QR code",
      "Enter up to 600 characters. The image is generated on this device.",
      location.origin,
    ],
    hash: ["File integrity", "Choose a file up to 32 MiB. Its bytes stay in this browser."],
    ip: ["Public address", "Check sends a request to api.ipify.org, which sees your public IP."],
    dns: [
      "Public DNS",
      "Look up the IPv4 record of a public name via Google Public DNS. Google receives the name and your IP.",
      "example.com",
    ],
    weather: [
      "Local weather",
      "Open-Meteo receives the city and your IP when you choose Check.",
      "New York",
    ],
  };
  const [name, note, hint] = specs[cmd];
  info.textContent = note;
  a.placeholder = hint || "";
  b.placeholder = "After";
  const file = el("input");
  file.type = "file";
  file.setAttribute("aria-label", "Local file");
  const fields = cmd === "hash" ? [file] : cmd === "ip" ? [] : cmd === "diff" ? [a, b] : [a];
  const doIt = async (decode = false) => {
    const v = a.value;
    result.textContent = "Working…";
    try {
      if (!v.trim() && !["hash", "ip"].includes(cmd)) throw Error("Enter a value first.");
      let answer;
      if (cmd === "json") answer = JSON.stringify(JSON.parse(v), null, 2);
      if (cmd === "base64")
        answer = decode
          ? new TextDecoder("utf-8", { fatal: true }).decode(
              Uint8Array.from(atob(v), (x) => x.charCodeAt(0)),
            )
          : btoa(Array.from(new TextEncoder().encode(v), (x) => String.fromCharCode(x)).join(""));
      if (cmd === "timestamp") {
        const d = new Date(/^-?\d+$/.test(v.trim()) ? Number(v) * 1000 : v);
        answer =
          d.toISOString() +
          "\n" +
          d.toLocaleString() +
          "\n" +
          Math.floor(d.getTime() / 1000) +
          " seconds";
      }
      if (cmd === "diff") {
        const x = v.split("\n"),
          y = b.value.split("\n");
        answer =
          Array.from({ length: Math.max(x.length, y.length) }, (_, i) =>
            x[i] === y[i] ? "" : i + 1 + " − " + (x[i] ?? "∅") + "\n  + " + (y[i] ?? "∅"),
          )
            .filter(Boolean)
            .join("\n") || "Identical lines";
      }
      if (cmd === "hash") {
        const f = file.files[0];
        if (!f || f.size > 33554432) throw Error("Select a file up to 32 MiB.");
        answer =
          "SHA-256\n" +
          Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await f.arrayBuffer())), (x) =>
            x.toString(16).padStart(2, "0"),
          ).join("");
      }
      if (cmd === "qr") {
        if (v.length > 600) throw Error("Please shorten this to 600 characters.");
        if (!window.qrcode)
          await new Promise((ok, fail) => {
            const script = el("script");
            script.src = "vendor/qrcode.js";
            script.onload = ok;
            script.onerror = fail;
            document.head.append(script);
          });
        qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
        const code = qrcode(0, "M");
        code.addData(v);
        code.make();
        const img = el("img");
        img.alt = "Generated QR code";
        img.src = code.createDataURL(5, 20);
        const save = linkTo("Download GIF ↓", img.src);
        save.download = "code.gif";
        result.replaceChildren(img, save);
        return;
      }
      async function read(url) {
        const r = await fetch(url, {
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok) throw Error("Provider unavailable. Try again later.");
        return r.json();
      }
      if (cmd === "ip") answer = (await read("https://api.ipify.org?format=json")).ip;
      if (cmd === "dns") {
        if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v.trim())) throw Error("Enter a public hostname.");
        answer =
          (
            await read("https://dns.google/resolve?type=A&name=" + encodeURIComponent(v.trim()))
          ).Answer?.map((x) => x.data).join("\n") || "No records returned.";
      }
      if (cmd === "weather") {
        const city = (
          await read(
            "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
              encodeURIComponent(v.trim()),
          )
        ).results?.[0];
        if (!city) throw Error("No city found.");
        const w = (
          await read(
            "https://api.open-meteo.com/v1/forecast?latitude=" +
              city.latitude +
              "&longitude=" +
              city.longitude +
              "&current=temperature_2m,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph",
          )
        ).current;
        answer =
          city.name +
          ", " +
          city.country +
          " · " +
          w.temperature_2m +
          " °F · wind " +
          w.wind_speed_10m +
          " mph\n" +
          w.time +
          " UTC · Open-Meteo";
      }
      result.textContent = answer;
    } catch (e) {
      result.textContent =
        e instanceof TypeError
          ? "Could not read that input or reach the service."
          : e.message || "Unavailable. Try again.";
    }
  };
  actions.append(
    btn(
      cmd === "base64"
        ? "Encode"
        : cmd === "qr"
          ? "Generate"
          : cmd === "diff"
            ? "Compare"
            : cmd === "json"
              ? "Format"
              : "Check",
      () => doIt(),
    ),
  );
  if (cmd === "base64") actions.append(btn("Decode", () => doIt(true)));
  show(name, info, ...fields, actions, result);
  fields[0]?.focus();
}
let bestLaunch=Infinity;
function lightsOut(){
  let timer,start=0,count=0;
  const row=el("div"),msg=el("p","Wait for all five lights to go out, then tap Launch or press Space.");
  row.className="startLights";
  msg.setAttribute("role","status");
  for(let i=0;i<5;i++)row.append(el("i"));
  const button=btn("Start sequence",()=>{
    if(count===0){
      start=0;
      button.textContent="Launch";
      msg.textContent="Hold…";
      function tick(){
        if(count<5){
          row.children[count++].className="lit";
          timer=setTimeout(tick,count===5?700+Math.random()*2200:580);
        }else{
          row.querySelectorAll("i").forEach(n=>n.className="");
          msg.textContent="Go!";
          start=performance.now();
        }
      }
      tick();return;
    }
    clearTimeout(timer);
    const result=Math.round(performance.now()-start);
    if(start)bestLaunch=Math.min(bestLaunch,result);
    msg.textContent=start?result+" ms · Session best "+bestLaunch+" ms":"Jump start. Wait until the lights go dark.";
    count=0;
    row.querySelectorAll("i").forEach(n=>n.className="");
    button.textContent="Try again";
  });
  show("Lights out / Reaction test",row,msg,button);
  button.focus();
  release=()=>clearTimeout(timer);
}
function extension(cmd, text) {
  if(cmd==="lights"){lightsOut();return "Reaction test opened."}
  if(cmd==="atlas"){location.href="f1-race-intelligence/#atlas";return "Opening the season globe."}
  if(cmd==="scene"){
    const key=text.toLowerCase().split(/\s+/)[1];
    const name=key==="f1"?"paddock":key;
    if(!Object.hasOwn(worldNames,name)){chooseWorld();return "Select a scene."}
    setWorld(name);return worldNames[name]+" · Type classic to reset."
  }
  if(cmd==="launch"){
    const key=text.toLowerCase().split(/\s+/)[1];
    const card=getCard(key==="f1"?"race":key);
    const link=card?.querySelector(".launchLab");
    if(link){location.href=link.href;return "Opening "+card.querySelector("h3").textContent}
    return "Try launch followed by "+panels.filter(c=>c.querySelector(".launchLab")).map(c=>c.id).join(" · ")
  }
  if (
    [
      "work",
      "open",
      "cd",
      "contact",
      "mail",
      "home",
      "about",
      "skills",
      "labs",
      "journal",
      "after-hours",
      "random",
      ...cards.map((c) => c.id),
    ].includes(cmd) &&
    shell.classList.contains("expanded")
  )
    expand(false);
  if (["json", "hash", "timestamp", "base64", "diff", "qr", "weather", "ip", "dns"].includes(cmd)) {
    utility(cmd, text.slice(cmd.length).trim());
    return "Opened " + cmd;
  }
  if (cmd === "crt") return toggleCRT();
  if (cmd === "menu") {
    menu();
    return "";
  }
  if (cmd === "settings") {
    display();
    return "";
  }
  if (cmd === "profile" || cmd === "resume") {
    location.href = cmd === "profile" ? "profile/" : "Vivek-Patel.pdf";
    return "Opening " + cmd;
  }
  if (cmd === "uuid") return crypto.randomUUID();
  if (cmd === "neofetch")
    return (
      "▟██▙   vivek@patel\n▌••▐   Rutgers\n ▀▀\nOS     VivekOS · Browser workspace\nFocus  IT operations / security / analytics\nBuild  " +
      cards.length +
      " case study groups · 12 projects\nStack  Python / PowerShell / SQL / JavaScript / D3 / Three.js"
    );
  if (cmd === "apps") {
    location.href = "apps/";
    return "Opening applications.";
  }
  if (cmd === "scenes") {
    chooseWorld();
    return "Choose a scene.";
  }
  const world =
    { cozy: "coffee", snow: "winter", asciiquarium: "aquarium", radar: "hacker", default: "classic" }[
      cmd
    ] || cmd;
  if (Object.hasOwn(worldNames, world)) {
    setWorld(world);
    return worldNames[world] + " · Type classic to reset.";
  }
  if (cmd === "games" || cmd === "arcade") {
    chooseGame();
    return "Choose a game.";
  }
  if (["racegame", "pong", "tennis", "pingpong", "golf", "grandprix", "formula"].includes(cmd)) {
    launchGame(cmd);
    return "Esc closes the game.";
  }
  if (text.toLowerCase() === "sudo hire vivek") {
    if (shell.classList.contains("expanded")) expand(false);
    go("contact");
    one("#topic").value = "Professional opportunity";
    one("#sender").focus();
    return "No sudo needed. Let’s talk.";
  }
  return null;
}
document.body.classList.toggle("flow", animate);
if (!location.hash && new URLSearchParams(location.search).get("view") !== "terminal" && animate && !reduced.matches) {
  const boot = el("div"),
    message = el("span", ">_ Loading workspace…");
  boot.className = "boot";
  const skip = btn("Skip", () => boot.remove());
  boot.append(message, skip);
  one(".title").append(boot);
  setTimeout(() => {
    message.textContent = "✓ 12 projects · 3 in development";
  }, 340);
  setTimeout(() => boot.remove(), 900);
  document.addEventListener("keydown", () => boot.remove(), { once: true });
}
