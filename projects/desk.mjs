import { measure } from "./connection.mjs";
import { classify } from "./policy.mjs";
const el = (id) => document.getElementById(id);
let controller;
const start = el("startTest"),
  status = el("progressText");
start.onclick = async () => {
  if (controller) {
    controller.abort();
    return;
  }
  controller = new AbortController();
  const timeout = setTimeout(() => controller.abort("timeout"), 45000);
  for (const name of ["down", "up", "latency", "variation"]) el(name).textContent = "—";
  start.textContent = "Cancel";
  status.textContent = "Sampling round trips…";
  const progress = el("testProgress");
  progress.hidden = false;
  progress.value = 0;
  try {
    await measure({
      signal: controller.signal,
      report: (key, value) => {
        el(key).textContent = value.toFixed(1);
        progress.value++;
        if (key === "variation") status.textContent = "Measuring download…";
        if (key === "down") status.textContent = "Measuring upload…";
      },
    });
    status.textContent = "Complete. Try another room or switch connections to compare.";
  } catch {
    status.textContent = controller.signal.aborted
      ? controller.signal.reason === "timeout"
        ? "Timed out. Try again on a stable connection."
        : "Cancelled. Only completed measurements are shown."
      : "Test incomplete. The connection or test provider may be unavailable. Try the external test below.";
  } finally {
    clearTimeout(timeout);
    start.textContent = "Run again";
    progress.hidden = true;
    controller = null;
  }
};
const inventory = [
  { name: "Session", category: "essential" },
  { name: "Page views", category: "analytics" },
  { name: "Campaign", category: "marketing" },
  { name: "Unclassified", category: "unknown" },
];
function decide() {
  const list = el("decisions");
  list.replaceChildren(
    ...classify(inventory, {
      analytics: el("analytics").checked,
      marketing: el("marketing").checked,
    }).map((item) => {
      const row = document.createElement("li");
      const badge = document.createElement("b");
      badge.textContent = item.result;
      row.append(item.name, badge);
      return row;
    }),
  );
}
el("analytics").onchange = el("marketing").onchange = decide;
decide();
const values = [38, 148, 42, 119, 132, 143, 98, 74];
function replay() {
  const limit = Number(el("threshold").value);
  el("limit").textContent = limit + " ms";
  let high = 0,
    low = 0,
    active = false;
  const events = [];
  el("trace").replaceChildren(
    ...values.map((v, i) => {
      high = v > limit ? high + 1 : 0;
      low = v <= limit ? low + 1 : 0;
      if (high >= 3 && !active) {
        active = true;
        events.push("Opened at minute " + i);
      }
      if (low >= 2 && active) {
        active = false;
        events.push("Resolved at minute " + i);
      }
      const col = document.createElement("div");
      col.style.setProperty("--height", v / 1.8 + "%");
      col.className = v > limit ? "high" : "";
      col.textContent = v;
      col.setAttribute("aria-label", "Minute " + i + ", " + v + " milliseconds");
      return col;
    }),
  );
  el("trace").style.setProperty("--limit", limit / 1.8 + "%");
  el("events").textContent = events.join(" · ") || "No sustained incident";
}
el("threshold").oninput = replay;
replay();
el("trust").onclick = () =>
  (el("feedback").textContent =
    "A display name can be misleading. Pause before opening the file and check with the person through a channel you already trust.");
el("verify").onclick = () =>
  (el("feedback").textContent =
    "Good call. Use a known contact method. If the person did not send it, report the message through your organization’s usual channel.");
