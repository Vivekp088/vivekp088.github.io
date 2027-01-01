const { classify } = await loadOptional("/projects/policy.mjs");
const el = (id) => document.getElementById(id);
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
