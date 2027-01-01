"use strict";

// Both experiments use illustrative inputs only. No requests or user data.
export function openExperiment(command) {
  const root = el("div");
  root.className = "experiment";
  const status = el("p");
  status.setAttribute("role", "status");
  const graphic = el("div");
  graphic.className = "instrument";
  const controls = el("div");
  controls.className = "controls";
  if (command === "packet") {
    const checks = [
      ["Link", "Cable disconnected", "Reconnect cable", "Ethernet connected"],
      ["Gateway", "No default route", "Restore route", "Gateway reachable"],
      ["DNS", "Resolver timed out", "Restore DNS", "Name resolved"],
      ["HTTPS", "Web service stopped", "Start service", "HTTP 200"]
    ];
    let fault = 2;
    let fixed = false;
    const nodes = checks.map(([label]) => el("span", label));
    graphic.append(...nodes);
    const retry = btn("Trace again", () => {
      fault = (fault + 1) % checks.length;
      fixed = false;
      render();
      controls.firstChild.focus();
    });
    const fixes = checks.map(([, , action], i) => btn(action, () => {
      if (i !== fault) {
        status.textContent = "No change. " + checks[fault][1] + ". Check the first failed step.";
        return;
      }
      fixed = true;
      render();
      retry.focus();
    }));
    function render() {
      nodes.forEach((node, i) => {
        const state = fixed || i < fault ? "Pass" : i === fault ? "Fail" : "Pending";
        node.dataset.state = state;
        node.replaceChildren(el("small", state), el("b", checks[i][0]),
          el("span", state === "Pending" ? "Waiting" : checks[i][state === "Pass" ? 3 : 1]));
      });
      status.textContent = fixed ? "Connection restored. All four checks passed, and the portal returned HTTP 200." :
        "Which change would get the portal back online?";
      controls.replaceChildren(...(fixed ? [retry] : fixes));
    }
    root.append(el("small", "Network lab / Simulation"), el("h4", "The staff portal won’t load."),
      graphic, status, controls, linkTo("Explore the network lab ↗", "/work/network/"));
    render();
    show("Trace a packet", root);
    return;
  }

  const label = el("label", "Laps remaining");
  const slider = el("input");
  const count = el("output");
  slider.type = "range";
  slider.min = 1;
  slider.max = 25;
  slider.value = 12;
  slider.id = "laps-left";
  label.htmlFor = slider.id;
  const tracks = ["Stay out", "Pit now"].map(name => {
    const row = el("div");
    const bar = el("i");
    const value = el("b");
    row.append(el("span", name), bar, value);
    graphic.append(row);
    return { bar, value };
  });
  function update() {
    const laps = Number(slider.value);
    count.textContent = String(laps);
    const costs = strategyCost(laps);
    tracks.forEach(({bar, value}, i) => {
      bar.style.width = (100 * costs[i] / Math.max(...costs)) + "%";
      value.textContent = "+" + costs[i].toFixed(2) + " s";
    });
    const delta = costs[0] - costs[1];
    status.textContent = Math.abs(delta) < 0.005 ? "Both strategies take the same time." :
      (delta > 0 ? "Pitting now" : "Staying out") + " saves " + Math.abs(delta).toFixed(2) + " seconds.";
  }
  slider.oninput = update;
  controls.append(label, count, slider);
  root.append(el("small", "Pit wall / Simulated stint"), el("h4", "Is a fresh set worth a 20-second stop?"),
    controls, graphic, status, el("p", "Extra time against a constant fresh-tire pace. Worn tires start 0.8 s slower and lose 0.12 s per lap. New tires lose 0.04 s per lap. Traffic and warm-up are excluded."),
    linkTo("Open F1 Race Intelligence ↗", "https://vivekp088.github.io/f1-race-intelligence/"));
  update();
  show("Pit strategy", root);
}

function strategyCost(laps) {
  const ageSum = laps * (laps - 1) / 2;
  return [0.8 * laps + 0.12 * ageSum, 20 + 0.04 * ageSum];
}
