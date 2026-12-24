const entries = [...document.querySelectorAll("article")],
  picker = document.querySelector("#switcher");
const buttons = entries.map((e, i) => {
  const b = document.createElement("button");
  b.dataset.index = "0" + (i + 1);
  b.textContent = e.querySelector("h2").textContent;
  b.style.setProperty("--a", e.style.getPropertyValue("--a"));
  b.onclick = () => {
    location.hash = e.querySelector("canvas").dataset.kind;
  };
  picker.append(b);
  return b;
});
function show() {
  const i = Math.max(
    0,
    entries.findIndex(
      (x) => x.querySelector("canvas").dataset.kind === location.hash.slice(1),
    ),
  );
  entries.forEach((e, k) => {
    e.hidden = k !== i;
    buttons[k].setAttribute("aria-pressed", i === k);
  });
  const active = entries[i],
    c = active.querySelector("canvas");
  paint(c, c.dataset.kind, active.style.getPropertyValue("--a").trim());
}
window.addEventListener("hashchange", show);
picker.addEventListener("keydown", (e) => {
  const index = buttons.indexOf(e.target);
  if (
    !["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key) ||
    index === -1
  )
    return;
  e.preventDefault();
  const b =
    buttons[
      (index + (["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : buttons.length - 1)) % buttons.length
    ];
  b.focus();
  b.click();
});
show();

// Keep the default shift usable without scripting. Paths do not change project hashes.
const paths = document.querySelector("#paths");
const panel = document.querySelector(".enterprise");
const title = panel.querySelector("h2");
const intro = panel.querySelector("p");
const level = panel.querySelector("small");
const launch = panel.querySelector(".start");
const journeys = [
  ["Learn", "Beginner · About 5 min", "Read a sign-in alert",
    "No setup required. Follow the sample log and identify the event that needs investigation.",
    "/work/soc/", "Read the log →"],
  ["Practice", level.textContent, title.textContent, intro.textContent,
    launch.getAttribute("href"), launch.textContent],
  ["Advanced", "Advanced · About 20 min", "Investigate an outage",
    "Use two browser labs. Replay a failure in Latency Watch, export the incident and preview it in Shift Desk. A staff record is needed to assign a ticket.",
    "/apps/monitor/", "Open Latency Watch →"],
  ["Evidence", "Intermediate · About 10 min", "Test an access control",
    "Use the company records. Switch to Auditor, test a control and save a snapshot of the result.",
    "/shift/company.html#audit", "Review a control →"],
];
for (const [name, hint, heading, copy, target, action] of journeys) {
  const button = document.createElement("button");
  button.textContent = name;
  button.setAttribute("aria-pressed", String(name === "Practice"));
  button.onclick = () => {
    for (const other of paths.children) {
      other.setAttribute("aria-pressed", String(other === button));
    }
    level.textContent = hint;
    title.textContent = heading;
    intro.textContent = copy;
    launch.href = target;
    launch.textContent = action;
  };
  paths.append(button);
}
paths.hidden = false;

// The discipline index also works when the current selection hasn't changed.
document.querySelector("#disciplines").addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const item = entries.find(e => e.querySelector("canvas").dataset.kind === link.hash.slice(1));
  if (!item) return;
  event.preventDefault();
  location.hash = link.hash;
  show();
  item.querySelector("h2 a").focus({ preventScroll: true });
  item.scrollIntoView({ block: "start" });
});
